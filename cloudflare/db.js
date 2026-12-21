export function database(binding) {
  return {
    async query(sql, values = []) {
      const params = [];
      const statement = sql
        .replace(/\$(\d+)/g, (_, index) => {
          params.push(values[index - 1]);
          return "?";
        })
        .replaceAll("now()", "strftime('%Y-%m-%dT%H:%M:%fZ','now')")
        .replaceAll("string_agg(", "group_concat(")
        .replaceAll("IS NOT DISTINCT FROM", "IS");
      try {
        const result = await binding
          .prepare(statement)
          .bind(...params)
          .all();
        return { rows: result.results, rowCount: result.meta.changes };
      } catch (error) {
        if (error.message.includes("UNIQUE constraint failed: leads.slot"))
          error.code = "23505";
        throw error;
      }
    },
    async claimMail() {
      // Claim in one atomic write so the scheduled retry and immediate send cannot overlap.
      const { results } = await binding
        .prepare(
          `UPDATE mail SET attempts=attempts+1,
        next_try=strftime('%Y-%m-%dT%H:%M:%fZ','now','+' || (300 << attempts) || ' seconds')
        WHERE id IN (SELECT id FROM mail WHERE provider_id IS NULL AND attempts<6
        AND next_try<=strftime('%Y-%m-%dT%H:%M:%fZ','now') ORDER BY id LIMIT 8)
        RETURNING id`,
        )
        .all();
      if (!results.length) return { rows: [] };
      return this.query(
        `SELECT m.id,m.kind,l.name,l.email,l.message,l.service,l.slot,l.id AS ref
        FROM mail m JOIN leads l ON m.lead=l.id WHERE m.id IN (${results.map((_, i) => "$" + (i + 1)).join(",")}) ORDER BY m.id`,
        results.map((r) => r.id),
      );
    },
  };
}
