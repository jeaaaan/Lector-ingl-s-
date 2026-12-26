export default async function handler(req, res) {
  const { id, q = '' } = req.query;
  if (id && !/^\d+$/.test(id)) return res.status(400).send('id inválido');
  const url = id ? `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`
    : `https://gutendex.com/books/?languages=en&search=${encodeURIComponent(q)}`;
  try {
    const r = await fetch(url);
    if (!r.ok) return res.status(r.status).send('error');
    const text = await r.text();
    res.setHeader('Content-Type', id ? 'text/plain; charset=utf-8' : 'application/json');
    res.setHeader('Cache-Control', 's-maxage=86400');
    res.status(200).send(id ? text.slice(0, 3000000) : text);
  } catch { res.status(502).send('error'); }
}
