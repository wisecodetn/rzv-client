"use client"
import { useEffect, useRef, useState } from "react"
import { useLocale, usePath, useT } from "@/components/LocaleProvider"
import { LOCALES, LOCALE_NAMES, LOCALE_SHORT, localePath } from "@/lib/i18n"
import common from "@/messages/common"
import { useAuth } from "@/components/AuthProvider"

/**
 * FR / EN / ع — the same page in another language. Plain <a> links (a full
 * load): the language changes the <html lang/dir> and the whole layout.
 * The query string and anchor are carried over on click.
 */
export default function LanguageSwitcher({ compact = false, up = false }) {
  const locale = useLocale()
  const path = usePath()
  const t = useT(common)
  const { saveLocale } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const onEsc = (e) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onDoc)
    document.addEventListener("keydown", onEsc)
    return () => {
      document.removeEventListener("mousedown", onDoc)
      document.removeEventListener("keydown", onEsc)
    }
  }, [open])

  const go = (e, l) => {
    const extra = window.location.search + window.location.hash
    if (extra) e.currentTarget.href += extra
    // Signed in: the account remembers the choice (its e-mails follow it).
    saveLocale?.(l)
  }

  return (
    <div ref={ref} style={{ position: "relative", flex: "none" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={t("chooseLanguage")}
        title={t("language")}
        className="pill"
        style={{ height: 36, minWidth: 36, padding: compact ? "0 8px" : "0 11px", borderRadius: 999, border: "1px solid var(--line-2)", background: "transparent", color: "var(--ink)", fontSize: 12.5, fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5 }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20" />
        </svg>
        <span>{LOCALE_SHORT[locale]}</span>
      </button>
      {open && (
        <ul role="list" style={{ position: "absolute", insetInlineEnd: 0, ...(up ? { bottom: "calc(100% + 8px)" } : { top: "calc(100% + 8px)" }), minWidth: 150, margin: 0, padding: 6, listStyle: "none", background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 12, boxShadow: "0 16px 40px var(--shadow-strong)", zIndex: 75 }}>
          {LOCALES.map((l) => (
            <li key={l}>
              <a
                href={localePath(l, path)}
                hrefLang={l}
                lang={l}
                dir={l === "ar" ? "rtl" : "ltr"}
                onClick={(e) => go(e, l)}
                aria-current={l === locale ? "true" : undefined}
                title={LOCALE_NAMES[l]}
                className="row-hover"
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "9px 10px", borderRadius: 8, fontSize: 13.5, fontWeight: l === locale ? 800 : 600, color: l === locale ? "var(--gold-dark)" : "var(--ink)" }}
              >
                <span>{LOCALE_NAMES[l]}</span>
                {l === locale && <span aria-hidden="true">✓</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
