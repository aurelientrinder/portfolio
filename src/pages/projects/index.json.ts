import type { APIRoute } from 'astro';
import { getAllProjects } from '../../lib/projects';

export const GET: APIRoute = () => {
  const projects = getAllProjects();
  return new Response(JSON.stringify({ projects }, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8'
    }
  });
};
