/** Pure, data-free salon helpers — safe to import from client components
 *  (no API/react-cache imports, so nothing heavy gets bundled client-side). */

/** Flattened service list for a salon's booking flow (with global indices). */
export function flatServices(salon) {
  const flat = []
  salon.serviceGroups.forEach((g) => g.rows.forEach((r) => flat.push({ ...r, cat: g.cat })))
  return flat
}

/**
 * Service-group headings (`serviceGroups[].cat`) come from the API as French
 * category names. On an English or Arabic page they are re-said from the
 * catalogue: each row carries its category slug (`rows[].cat`), and the
 * heading is that category or one of its parents, found by its French name.
 * `frNodes` / `nodes`: the French catalogue's and the page's `nodeBySlug`.
 * A heading that matches no category (typed by the salon) stays as written.
 */
export function localizeGroups(groups, frNodes, nodes) {
  if (!Array.isArray(groups) || !frNodes || !nodes) return groups
  const norm = (x) => String(x || "").trim().toLowerCase()
  const byFrName = {}
  for (const n of Object.values(frNodes)) if (n?.name && !byFrName[norm(n.name)]) byFrName[norm(n.name)] = n.slug
  return groups.map((g) => {
    if (!g?.cat) return g
    const want = norm(g.cat)
    let slug = null
    for (const r of g.rows ?? []) {
      for (let n = frNodes[r?.cat]; n && !slug; n = n.parentSlug ? frNodes[n.parentSlug] : null) {
        if (norm(n.name) === want) slug = n.slug
      }
      if (slug) break
    }
    const name = nodes[slug || byFrName[want]]?.name
    return name ? { ...g, cat: name } : g
  })
}
