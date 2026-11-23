"use client"

import { createContext, useCallback, useContext, useMemo } from "react"
import { usePathname, useRouter as useNextRouter } from "next/navigation"
import { DEFAULT_LOCALE, localePath, splitLocale, translator } from "@/lib/i18n"

const LocaleContext = createContext(DEFAULT_LOCALE)

/** Mounted once by app/[locale]/layout.js with the page's language. */
export function LocaleProvider({ locale, children }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

export const useLocale = () => useContext(LocaleContext)

/** `const t = useT(ns)` — the namespace's words in the page's language. */
export function useT(ns) {
  const locale = useLocale()
  return useMemo(() => translator(ns, locale), [ns, locale])
}

/**
 * The current path without its language prefix — what to compare hrefs
 * against ("/en/coiffure" → "/coiffure"). Use instead of usePathname().
 */
export function usePath() {
  return splitLocale(usePathname() || "/").path
}

/** `const lp = useLocalePath()` — `lp("/salons")` is "/en/salons" on an English page. */
export function useLocalePath() {
  const locale = useLocale()
  return useCallback((path) => localePath(locale, path), [locale])
}

/**
 * next/navigation's router whose push/replace/prefetch stay in the page's
 * language: `router.push("/compte")` goes to /ar/compte on an Arabic page.
 */
export function useRouter() {
  const router = useNextRouter()
  const lp = useLocalePath()
  return useMemo(
    () => ({
      ...router,
      push: (href, opts) => router.push(lp(href), opts),
      replace: (href, opts) => router.replace(lp(href), opts),
      prefetch: (href, opts) => router.prefetch(lp(href), opts),
    }),
    [router, lp],
  )
}
