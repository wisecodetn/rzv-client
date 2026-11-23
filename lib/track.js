/**
 * Anonymous audience measurement (browser side). Page views and searches are
 * queued and sent in one small beacon to /api/t, which relays them to the API
 * (server/src/analytics). No cookie, no stored identifier, nothing about the
 * person: the page, the language, whether they are signed in, and for a search
 * what was looked for and how many salons it found.
 *
 * Visitors who ask browsers not to be tracked (Global Privacy Control / Do Not
 * Track) are not counted at all.
 */
const queue = []
let timer = null
let tz = null

function optedOut() {
  try {
    return navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1"
  } catch {
    return false
  }
}

function flush() {
  timer = null
  if (!queue.length) return
  const events = queue.splice(0, 20)
  if (!tz) {
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "" } catch { tz = "" }
  }
  const body = JSON.stringify({ app: "site", tz, events })
  try {
    // text/plain: a "simple" request, sent even while the page unloads.
    const blob = new Blob([body], { type: "text/plain" })
    if (navigator.sendBeacon?.("/api/t", blob)) return
  } catch {}
  fetch("/api/t", { method: "POST", body, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => {})
}

/** Queue one event; sent within a second, or right away when the page is hidden. */
export function track(event) {
  if (typeof window === "undefined" || optedOut()) return
  queue.push(event)
  if (queue.length >= 20) return flush()
  if (!timer) timer = setTimeout(flush, 1000)
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", flush)
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush())
}
