const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60", "access-control-allow-origin": "*" }
});
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") return json({ ok: true, service: "mashahirnameh", database: Boolean(env.DB) });
    if (url.pathname.startsWith("/api/")) {
      if (!env.DB) return json({ error: "Database is not configured yet." }, 503);
      try {
        if (url.pathname === "/api/topics") {
          const { results } = await env.DB.prepare("SELECT id,title,slug,description FROM topics ORDER BY title").all();
          return json(results);
        }
        if (url.pathname === "/api/people") {
          const q = (url.searchParams.get("q") || "").trim().slice(0, 100);
          const topic = (url.searchParams.get("topic") || "").trim().slice(0, 80);
          const sql = `SELECT p.id,p.name_fa,p.name_en,p.slug,p.era,p.birth_year,p.death_year,p.region,p.summary,p.image_url,p.featured,t.title AS topic
            FROM people p LEFT JOIN topics t ON t.id=p.topic_id
            WHERE (? = '' OR p.name_fa LIKE '%' || ? || '%' OR p.name_en LIKE '%' || ? || '%' OR p.summary LIKE '%' || ? || '%')
            AND (? = '' OR p.topic_id = ?)
            ORDER BY p.featured DESC, p.name_fa ASC LIMIT 100`;
          const { results } = await env.DB.prepare(sql).bind(q,q,q,q,topic,topic).all();
          return json(results);
        }
        const match = url.pathname.match(/^\/api\/people\/([a-z0-9-]+)$/);
        if (match) {
          const person = await env.DB.prepare("SELECT p.*,t.title AS topic FROM people p LEFT JOIN topics t ON t.id=p.topic_id WHERE p.slug=?").bind(match[1]).first();
          if (!person) return json({ error: "Not found" }, 404);
          const [sources, events, media] = await Promise.all([
            env.DB.prepare("SELECT title,publisher,url,source_type FROM sources WHERE person_id=? ORDER BY source_type,title").bind(person.id).all(),
            env.DB.prepare("SELECT event_year,title,description FROM events WHERE person_id=? ORDER BY event_year").bind(person.id).all(),
            env.DB.prepare("SELECT media_url,caption,credit,license FROM media WHERE person_id=?").bind(person.id).all()
          ]);
          return json({ ...person, sources: sources.results, events: events.results, media: media.results });
        }
        return json({ error: "Not found" }, 404);
      } catch (error) { return json({ error: "Data service temporarily unavailable." }, 500); }
    }
    return env.ASSETS.fetch(request);
  }
};
