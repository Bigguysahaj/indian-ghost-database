// Pure text search for /v2/: no DOM code.

// Lowercase and strip diacritics so "Śākinī" and "sakini" compare equal.
export function fold(text) {
  return String(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

// Every word of the query must appear somewhere in the ghost's name,
// aliases or claim values (not notes, source ids or statuses).
export function matchesQuery(ghost, query) {
  const words = fold(query ?? '').split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = fold([
    ghost.name,
    ...(ghost.aliases || []),
    ...Object.values(ghost.claims || {}).map((c) => c?.value),
  ].filter((v) => v != null).join(' '));
  return words.every((w) => haystack.includes(w));
}
