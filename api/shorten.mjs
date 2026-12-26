import { put, get } from '@vercel/blob';
import { randomBytes } from 'node:crypto';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    const id = req.query.id;
    if (!/^[a-f0-9]{12}$/.test(id)) return res.status(400).end();
    const record = await get('links/' + id, {access:'private'});
    if (!record) return res.status(404).send('Link not found');
    const destination = await new Response(record.stream).text();
    return res.redirect(302, destination);
  }
  if (req.method !== 'POST') return res.status(405).end();
  const value = req.body?.longUrl;
  if (typeof value !== 'string' || value.length > 2048 || !URL.canParse(value))
    return res.status(400).send('Invalid URL');
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password)
    return res.status(400).send('Invalid URL');
  const id = randomBytes(6).toString('hex');
  await put('links/' + id, url.href, {access:'private',addRandomSuffix:false});
  return res.json({shortUrl:'https://short-1215.vercel.app/' + id});
}
