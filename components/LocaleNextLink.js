"use client"

import NextLink from "next/link"
import { useLocale } from "@/components/LocaleProvider"
import { localePath } from "@/lib/i18n"

/** next/link that keeps the visitor in their language (see components/Link.js). */
export default function LocaleNextLink({ href, ...props }) {
  const locale = useLocale()
  const to = typeof href === "string" ? localePath(locale, href) : href?.pathname ? { ...href, pathname: localePath(locale, href.pathname) } : href
  return <NextLink href={to} {...props} />
}
