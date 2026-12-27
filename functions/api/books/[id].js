export async function onRequestPatch({ env, params, request }) {
  const id = Number(params.id);
  const body = await request.json();

  const current = await env.DB.prepare("SELECT * FROM books WHERE id = ?").bind(id).first();
  if (!current) return Response.json({ error: "Not found" }, { status: 404 });

  const LIMITS = { title_en: 255, title_bn: 255, author_en: 255, author_bn: 255, notes: 1000 };
  for (const [k, max] of Object.entries(LIMITS)) {
    if (body[k] !== undefined && String(body[k]).trim().length > max) {
      return Response.json({ error: `${k} too long (max ${max} chars)` }, { status: 400 });
    }
  }

  const owned = body.owned !== undefined ? (body.owned ? 1 : 0) : current.owned;
  const read_status = body.read_status ?? current.read_status;
  const notes = body.notes ?? current.notes;
  const title_en = body.title_en !== undefined ? String(body.title_en).trim() : current.title_en;
  const title_bn = body.title_bn !== undefined ? String(body.title_bn).trim() : current.title_bn;
  const author_en = body.author_en !== undefined ? String(body.author_en).trim() : current.author_en;
  const author_bn = body.author_bn !== undefined ? String(body.author_bn).trim() : current.author_bn;

  await env.DB.prepare(
    `UPDATE books SET title_en = ?, title_bn = ?, author_en = ?, author_bn = ?,
     owned = ?, read_status = ?, notes = ? WHERE id = ?`
  ).bind(title_en, title_bn, author_en, author_bn, owned, read_status, notes, id).run();

  return Response.json({ ok: true });
}

export async function onRequestDelete({ env, params }) {
  const id = Number(params.id);
  await env.DB.prepare("DELETE FROM books WHERE id = ?").bind(id).run();
  return Response.json({ ok: true });
}
