// Numbers the sources behind the claims a panel shows, in order of first citation.
export function citationsFor(ghost, fields, sources) {
  const byId = new Map(sources.map((s) => [s.id, s]));
  const list = [], numbers = new Map(), marks = {};
  for (const field of fields) {
    if (!field) continue;
    const mine = (marks[field] = []);
    const claim = ghost.claims?.[field];
    if (!claim?.value) continue;
    for (const id of claim.source_ids ?? []) {
      const source = byId.get(id);
      if (!source) continue;
      if (!numbers.has(id)) {
        numbers.set(id, list.length + 1);
        list.push({ n: list.length + 1, id, title: source.title || id, url: source.url || null });
      }
      if (!mine.includes(numbers.get(id))) mine.push(numbers.get(id));
    }
  }
  return { list, marks };
}
