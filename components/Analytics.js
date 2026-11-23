"use client"
import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useAuth } from "@/components/AuthProvider"
import { useLocale } from "@/components/LocaleProvider"
import { track } from "@/lib/track"

/**
 * One anonymous page view per page shown (lib/track.js). The first page of
 * the visit also says where the visitor came from — the referring site or a
 * campaign's ?utm_source — and nothing after it does.
 * Waits for the session check so "signed in" is right; renders nothing.
 */
export default function Analytics() {
  const path = usePathname()
  const locale = useLocale()
  const { user, ready } = useAuth()
  const landing = useRef(true)
  const last = useRef(null)

  useEffect(() => {
    if (!ready || !path || last.current === path) return
    last.current = path
    const first = landing.current
    landing.current = false
    let utm = null
    try { utm = first ? new URLSearchParams(window.location.search).get("utm_source") : null } catch {}
    track({
      kind: "view",
      path,
      locale,
      signedIn: !!user,
      ...(first ? { landing: true, ref: document.referrer || null, utm } : {}),
    })
  }, [path, ready, user, locale])

  return null
}
