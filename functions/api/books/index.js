export async function onRequestGet({ env, request }) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();

  let rows;
  if (q) {
    const like = `%${q}%`;
    rows = await env.DB.prepare(
      `SELECT * FROM books
       WHERE lower(title_en) LIKE ? OR lower(title_bn) LIKE ?
          OR lower(author_en) LIKE ? OR lower(author_bn) LIKE ?
       ORDER BY id DESC`
    ).bind(like, like, like, like).all();
  } else {
    rows = await env.DB.prepare("SELECT * FROM books ORDER BY id DESC").all();
  }

  return Response.json(rows.results);
}

export async function onRequestPost({ env, request }) {
  const body = await request.json();
  const title_en = (body.title_en || "").trim();
  const title_bn = (body.title_bn || "").trim();
  const author_en = (body.author_en || "").trim();
  const author_bn = (body.author_bn || "").trim();

  // A book needs a title and an author in at least one of the two languages.
  if ((!title_en && !title_bn) || (!author_en && !author_bn)) {
    return Response.json(
      { error: "title and author required (English or Bengali)" },
      { status: 400 }
    );
  }

  const LIMITS = { title_en: 255, title_bn: 255, author_en: 255, author_bn: 255, notes: 1000 };
  for (const [k, max] of Object.entries(LIMITS)) {
    if (body[k] !== undefined && String(body[k]).trim().length > max) {
      return Response.json({ error: `${k} too long (max ${max} chars)` }, { status: 400 });
    }
  }

  const res = await env.DB.prepare(
    `INSERT INTO books (title_en, title_bn, author_en, author_bn, language, owned, read_status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    title_en,
    title_bn,
    author_en,
    author_bn,
    body.language || "both",
    body.owned ? 1 : 0,
    body.read_status || "unread",
    (body.notes || "").trim()
  ).run();

  return Response.json({ id: res.meta.last_row_id }, { status: 201 });
}
