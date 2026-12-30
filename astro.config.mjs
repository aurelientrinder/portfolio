import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';

const WRITING_DIR = path.resolve(process.cwd(), 'src/data/writing');
const UPLOADS_DIR = path.resolve(process.cwd(), 'public/writing');

function sanitizeSlug(raw) {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function sanitizeHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<(iframe|object|embed|form|input|textarea|select|button)[\s\S]*?>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(iframe|object|embed|input)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}

function readJsonBody(req, maxBytes = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function loadAllLocalPosts() {
  if (!fs.existsSync(WRITING_DIR)) return [];
  const files = fs.readdirSync(WRITING_DIR).filter((f) => f.endsWith('.json'));
  const posts = [];
  for (const file of files) {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(WRITING_DIR, file), 'utf8'));
      posts.push(parsed);
    } catch {
      // ignore invalid file
    }
  }
  return posts.sort((a, b) => {
    const dc = String(b.date || '').localeCompare(String(a.date || ''));
    return dc !== 0 ? dc : String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
  });
}

/**
 * Local dev-only middleware so /write saves, updates, deletes, and uploads
 * directly into the repository during `npm run dev` with instant preview.
 */
function localWriterPlugin() {
  return {
    name: 'portfolio-local-writer',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/__writer/')) {
          return next();
        }

        const url = new URL(req.url, 'http://localhost');

        try {
          if (url.pathname === '/__writer/status' && req.method === 'GET') {
            return sendJson(res, 200, { ok: true, mode: 'local' });
          }

          if (url.pathname === '/__writer/posts' && req.method === 'GET') {
            return sendJson(res, 200, { posts: loadAllLocalPosts() });
          }

          if (url.pathname === '/__writer/posts' && req.method === 'POST') {
            const body = await readJsonBody(req);
            const title = String(body.title || '').trim() || 'Untitled';
            const slug = sanitizeSlug(body.slug || title);
            if (!slug) {
              return sendJson(res, 400, { error: 'A valid title or slug is required.' });
            }

            const date = /^\d{4}-\d{2}-\d{2}$/.test(String(body.date || ''))
              ? String(body.date)
              : new Date().toISOString().slice(0, 10);

            const post = {
              slug,
              title,
              date,
              summary: String(body.summary || '').trim(),
              status: body.status === 'draft' ? 'draft' : 'published',
              content: sanitizeHtml(body.content || ''),
              updatedAt: new Date().toISOString()
            };

            fs.mkdirSync(WRITING_DIR, { recursive: true });

            const prevSlug = sanitizeSlug(body.previousSlug || '');
            if (prevSlug && prevSlug !== slug) {
              const oldFile = path.join(WRITING_DIR, `${prevSlug}.json`);
              if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
            }

            const filePath = path.join(WRITING_DIR, `${slug}.json`);
            fs.writeFileSync(filePath, `${JSON.stringify(post, null, 2)}\n`, 'utf8');
            return sendJson(res, 200, { ok: true, post, posts: loadAllLocalPosts() });
          }

          if (url.pathname === '/__writer/posts' && req.method === 'DELETE') {
            const slug = sanitizeSlug(url.searchParams.get('slug') || '');
            if (!slug) return sendJson(res, 400, { error: 'Missing slug.' });
            const filePath = path.join(WRITING_DIR, `${slug}.json`);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            return sendJson(res, 200, { ok: true, posts: loadAllLocalPosts() });
          }

          if (url.pathname === '/__writer/upload' && req.method === 'POST') {
            const body = await readJsonBody(req);
            const dataUrl = String(body.dataUrl || '');
            const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
            if (!match) {
              return sendJson(res, 400, { error: 'Unsupported image format. Use PNG, JPEG, WebP, or GIF.' });
            }
            const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
            const base = sanitizeSlug(String(body.filename || 'image').replace(/\.[^.]+$/, '')) || 'image';
            const filename = `${Date.now()}-${base}.${ext}`;
            fs.mkdirSync(UPLOADS_DIR, { recursive: true });
            const buffer = Buffer.from(match[2], 'base64');
            fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
            return sendJson(res, 200, { ok: true, url: `/writing/${filename}` });
          }

          return sendJson(res, 404, { error: 'Unknown writer endpoint.' });
        } catch (err) {
          return sendJson(res, 500, { error: err instanceof Error ? err.message : 'Writer error.' });
        }
      });
    }
  };
}

export default defineConfig({
  site: 'https://aurelientrinder.com',
  vite: {
    plugins: [localWriterPlugin()]
  }
});
