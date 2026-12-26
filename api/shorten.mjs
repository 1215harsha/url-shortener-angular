import { put, get } from '@vercel/blob';
import { randomBytes } from 'node:crypto';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    const id = req.query.id;
    if (typeof id!=='string'|| !/^[a-z0-9-]{4,32}$/.test(id)) return res.status(400).end();
    const record = await get('links/' + id, {access:'private'});
    if (!record) return res.status(404).send('Link not found');
    const raw = await new Response(record.stream).text();
    const {destination, expires} = raw.startsWith('{') ? JSON.parse(raw) : {destination:raw};
    if (expires && expires<=Date.now()) return res.status(410).send('This link has expired.');
    return res.redirect(302, destination);
  }
  if (req.method !== 'POST') return res.status(405).end();
  const value = req.body?.longUrl;
  if (typeof value !== 'string' || value.length > 2048 || !URL.canParse(value))
    return res.status(400).send('Invalid URL');
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password)
    return res.status(400).send('Invalid URL');
  const alias = req.body.alias || '';
  const days = req.body.days || 0;
  if (typeof alias!=='string'||(alias&&!/^[a-z0-9-]{4,32}$/.test(alias))||![0,1,7,30].includes(days))
    return res.status(400).end();
  const id = alias || randomBytes(6).toString('hex');
  const expires = days ? Date.now()+days*86400000 : null;
  try {
    await put('links/'+id,JSON.stringify({destination:url.href,expires}),
      {access:'private',addRandomSuffix:false,allowOverwrite:false});
  } catch(error) {
    if (await get('links/'+id,{access:'private',useCache:false})) return res.status(409).end();
    throw error;
  }
  return res.json({shortUrl:'https://short-1215.vercel.app/'+id,destination:url.href,expires});
}
