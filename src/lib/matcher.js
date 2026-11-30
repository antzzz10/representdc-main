// The match behind the two questions on /take-action. A plain filter and a fixed order:
// no scoring, nothing remembered (TAKE-ACTION-MATCHER-PRD.md, non-goals).
import { DATA } from '../data/statehoodPartners.js'
import { JOIN_PATHS, WAYS, WHY_LISTED } from '../data/joinPaths.js'

// Map order: Core, then Local Allies, then National Allies, each in the order it is kept.
const PARTNERS = Object.values(DATA).flat()

/**
 * The groups offering `way`, each as { id, name, scope, path, others, why }.
 * `others` are the group's remaining ways, for the "Also" line. `place` never hides a
 * group. It only sets the order: outside D.C., national groups come first.
 */
export function matchGroups(way, place = 'dc', partners = PARTNERS, paths = JOIN_PATHS) {
  const matched = partners
    .filter((p) => paths[p.id]?.[way])
    .map((p) => ({
      id: p.id,
      name: p.name,
      scope: p.scope,
      path: paths[p.id][way],
      others: WAYS.filter((w) => w.key !== way && paths[p.id][w.key]).map((w) => ({
        key: w.key,
        label: w.short,
        href: paths[p.id][w.key].href,
      })),
      why: WHY_LISTED[p.id] ?? null,
    }))
  if (place !== 'outside') return matched
  return [...matched.filter((g) => g.scope === 'national'), ...matched.filter((g) => g.scope !== 'national')]
}

export const partnerName = (id, partners = PARTNERS) => partners.find((p) => p.id === id)?.name ?? null

/** Outside D.C. the member lookup comes first, whatever the first answer was. */
export const showsLookup = (place) => place === 'outside'
