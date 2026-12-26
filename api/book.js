const BASE = [[11,"Alice's Adventures in Wonderland",'Lewis Carroll'],[1342,'Pride and Prejudice','Jane Austen'],
[84,'Frankenstein','Mary Shelley'],[1661,'The Adventures of Sherlock Holmes','Arthur Conan Doyle'],
[55,'The Wonderful Wizard of Oz','L. Frank Baum'],[74,'The Adventures of Tom Sawyer','Mark Twain'],
[16,'Peter Pan','J. M. Barrie'],[46,'A Christmas Carol','Charles Dickens']];
const book = (id, title, name) => ({ id, title, authors: [{ name }] });
const txt = s => s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,'&');
const get = url => fetch(url, { headers: { 'User-Agent': 'LectorIngles/1.0' }, signal: AbortSignal.timeout(8000) });

export default async function handler(req, res) {
  const { id, q = '' } = req.query;
  if (id) {
    if (!/^\d+$/.test(id)) return res.status(400).send('id inválido');
    try {
      const r = await get(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`);
      if (!r.ok) return res.status(r.status).send('error');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(200).send((await r.text()).slice(0, 3000000));
    } catch { return res.status(502).send('error'); }
  }
  try {
    const r = await get('https://www.gutenberg.org/ebooks/search.opds/?query=' + encodeURIComponent((q + ' l.en').trim()));
    if (!r.ok) throw 0;
    const results = [];
    for (const e of (await r.text()).split('<entry>').slice(1)) {
      const n = e.match(/<id>[^<]*\/ebooks\/(\d+)\.opds<\/id>/), t = e.match(/<title>([^<]*)<\/title>/);
      const a = e.match(/<content type="text">([^<]*)<\/content>/);
      if (n && t) results.push(book(+n[1], txt(t[1]), a ? txt(a[1]) : ''));
    }
    if (!results.length && !q) throw 0;
    res.status(200).json({ results });
  } catch {
    const s = String(q).toLowerCase();
    res.status(200).json({ results: BASE.filter(b => (b[1] + ' ' + b[2]).toLowerCase().includes(s)).map(b => book(...b)) });
  }
}
