import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';

const FR_ELISION_PFX_FLAGS = new Set([
  "L'",
  "D'",
  "Q'",
  'Q*',
  'Qj',
  'Si',
  "n'",
  "q'",
  "d'",
  "j'",
  "c'",
  "l'",
  "m'",
  "t'",
  "s'"
]);

const DICT_FILES: Record<string, { pkg: string; filename: string; stripFrElisions?: boolean }> = {
  'en.aff': { pkg: 'dictionary-en', filename: 'index.aff' },
  'en.dic': { pkg: 'dictionary-en', filename: 'index.dic' },
  'fr.aff': { pkg: 'dictionary-fr', filename: 'index.aff', stripFrElisions: true },
  'fr.dic': { pkg: 'dictionary-fr', filename: 'index.dic' }
};

export const getStaticPaths: GetStaticPaths = () =>
  Object.keys(DICT_FILES).map((file) => ({ params: { file } }));

export const GET: APIRoute = ({ params }) => {
  const key = params.file || '';
  const entry = DICT_FILES[key];
  if (!entry) {
    return new Response('Not found', { status: 404 });
  }

  const filePath = path.resolve(process.cwd(), 'node_modules', entry.pkg, entry.filename);
  let body = fs.readFileSync(filePath, 'utf8');

  // Strip French apostrophe elision PFX blocks so nspell initializes 10x faster
  // (~450k inflected forms instead of 3M); the client tokenizer handles elisions directly.
  if (entry.stripFrElisions) {
    body = body
      .split('\n')
      .filter((line) => {
        const match = line.match(/^PFX\s+(\S+)\s/);
        return !(match && FR_ELISION_PFX_FLAGS.has(match[1]));
      })
      .join('\n');
  }

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable'
    }
  });
};
