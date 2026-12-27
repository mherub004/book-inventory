export async function onRequestPatch({ env, params, request }) {
  const id = Number(params.id);
  const body = await request.json();

  const current = await env.DB.prepare("SELECT * FROM books WHERE id = ?").bind(id).first();
  if (!current) return Response.json({ error: "Not found" }, { status: 404 });

  const owned = body.owned !== undefined ? (body.owned ? 1 : 0) : current.owned;
  const read_status = body.read_status ?? current.read_status;
  const notes = body.notes ?? current.notes;

  await env.DB.prepare(
    "UPDATE books SET owned = ?, read_status = ?, notes = ? WHERE id = ?"
  ).bind(owned, read_status, notes, id).run();

  return Response.json({ ok: true });
}

export async function onRequestDelete({ env, params }) {
  const id = Number(params.id);
  await env.DB.prepare("DELETE FROM books WHERE id = ?").bind(id).run();
  return Response.json({ ok: true });
}
