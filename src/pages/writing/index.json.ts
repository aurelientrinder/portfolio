import type { APIRoute } from 'astro';
import { getAllPosts } from '../../lib/writing';

export const GET: APIRoute = () => {
  const posts = getAllPosts({ includeDrafts: true });
  return new Response(JSON.stringify({ posts }, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8'
    }
  });
};
