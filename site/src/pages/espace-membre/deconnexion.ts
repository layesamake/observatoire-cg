export const prerender = false;
import type { APIRoute } from 'astro';
import { deconnecter } from '../../lib/membre';

export const POST: APIRoute = ({ cookies, redirect }) => {
  deconnecter(cookies);
  return redirect('/espace-membre/', 303);
};
