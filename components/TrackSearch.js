"use client"
import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { useAuth } from "@/components/AuthProvider"
import { useLocale } from "@/components/LocaleProvider"
import { track } from "@/lib/track"

/**
 * Counts one search (anonymously, lib/track.js): what was looked for — words,
 * category, city — and how many salons it found. Rendered by the result pages;
 * renders nothing. Zero-result searches are what Rezervy is missing.
 */
export default function TrackSearch({ q = "", category = "", city = "", results = 0 }) {
  const path = usePathname()
  const locale = useLocale()
  const { user, ready } = useAuth()
  const key = `${q}|${category}|${city}|${results}`
  useEffect(() => {
    if (!ready) return
    track({ kind: "search", q: q || null, category: category || null, city: city || null, results, path, locale, signedIn: !!user })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready])
  return null
}
