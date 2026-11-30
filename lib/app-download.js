import { apiGet } from "@/lib/api"

/**
 * The Rezervy customer app (Android) on offer: what `GET /app/client-config`
 * says about the APK an admin uploaded (Application mobile → Rezervy (clients)).
 * Refreshed every 10 minutes; null when none is online or the API is down —
 * the pages then say it is coming instead of offering a dead link.
 *
 * The file is served by the API (`api.rezervy.io/downloads/…`), so the link is
 * built on the API's PUBLIC address, never on a possibly-internal API_URL.
 */
const PUBLIC_API = (process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "http://localhost:3001").replace(/\/$/, "")

export const APP_PACKAGE = "io.rezervy.app"

export const getClientApp = () => appFrom("/app/client-config")

/** Rezervy Pro (Android, for salons): the APK an admin uploaded under Application mobile → Rezervy Pro. Same shape. */
export const getProApp = () => appFrom("/app/mobile-config")

async function appFrom(path) {
  try {
    const cfg = await apiGet(path, { revalidate: 600 })
    const apk = cfg?.apk
    if (!apk?.url || !apk?.version) return null
    return {
      version: String(apk.version),
      /** Bytes. */
      size: Number(apk.size) || null,
      sha256: apk.sha256 || null,
      updatedAt: apk.updatedAt || null,
      url: `${PUBLIC_API}${apk.url}`,
      /** On Google Play (then storeUrl is the store page). */
      published: cfg.published === true,
      storeUrl: cfg.published ? cfg.storeUrl : null,
    }
  } catch {
    return null
  }
}

/** "109 Mo" / "109 MB" / "109 م.ب" */
export function formatSize(bytes, locale) {
  if (!bytes) return ""
  const mb = Math.round(bytes / 1_000_000)
  return locale === "en" ? `${mb} MB` : locale === "ar" ? `${mb} م.ب` : `${mb} Mo`
}
