"use client"
import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { purgeExpiredPending } from "@/lib/pending-booking"
import { codedError } from "@/lib/errors"
import { useLocale, useRouter } from "./LocaleProvider"
import { LOCALES, localePath } from "@/lib/i18n"
import PhoneGate from "./auth/PhoneGate"

/* Real customer auth. Sessions are httpOnly cookies set by the API and proxied
   same-origin through /api/auth/* (see app/api/auth/[...path]/route.js) — no
   tokens in JS, nothing sensitive in localStorage. On load we resolve the
   session via /me (with one refresh retry), so login state survives reloads. */
const AuthCtx = createContext(null)

export const initialsOf = (name) =>
  (name || "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?"

const api = async (action, { method = "POST", body } = {}) => {
  const res = await fetch(`/api/auth/${action}`, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    // The API's message is French; its `code` lets errorText re-say it in the
    // page's language (lib/errors.js).
    const e = new Error(data?.message || "Une erreur est survenue. Réessayez.")
    // No message at all (a proxy or HTML error page): "internal" lets errorText
    // say the generic sentence in the page's language.
    e.code = data?.code || (data?.message ? undefined : "internal")
    e.status = res.status
    throw e
  }
  return data
}

/* Google Identity Services loader (once). Needs NEXT_PUBLIC_GOOGLE_CLIENT_ID.
   `hl` asks Google for its own words in the page's language. */
let gisPromise = null
const loadGis = (hl) => {
  if (gisPromise) return gisPromise
  gisPromise = new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject(new Error("SSR"))
    if (window.google?.accounts?.oauth2) return resolve()
    const s = document.createElement("script")
    s.src = `https://accounts.google.com/gsi/client${hl ? `?hl=${encodeURIComponent(hl)}` : ""}`
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => { gisPromise = null; reject(codedError("google/load")) }
    document.head.appendChild(s)
  })
  return gisPromise
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const locale = useLocale()

  // Session bootstrap — a single request: the /api/auth/me proxy refreshes an
  // expired access token server-side, so anonymous visitors cost one 401 and
  // returning users one 200 (instead of me → refresh → me on every page).
  useEffect(() => {
    purgeExpiredPending()
    let alive = true
    ;(async () => {
      try {
        const u = await api("me", { method: "GET" })
        if (alive) setUser(u)
      } catch { /* not logged in */ }
      if (alive) setReady(true)
    })()
    return () => { alive = false }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const u = await api("login", { body: { email, password } })
    setUser(u)
    return u
  }, [])

  /** Registration is pending until the emailed code is confirmed — no session yet.
   *  The page's language goes with it: the account's e-mails are written in it. */
  const register = useCallback(async ({ name, email, password, phone }) => {
    return api("register", { body: { name, email, password, phone, locale } }) // { pending, email }
  }, [locale])

  const verifyEmail = useCallback(async ({ email, code }) => {
    const u = await api("verify-email", { body: { email, code } })
    setUser(u)
    return u
  }, [])

  const resendVerification = useCallback(async (email) => api("resend-verification", { body: { email } }), [])

  /* Real Google OAuth (token flow): GIS popup → access token → verified server-side. */
  const googleAuth = useCallback(async () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    if (!clientId) throw codedError("auth/google-unconfigured")
    await loadGis(locale)
    const accessToken = await new Promise((resolve, reject) => {
      try {
        const tc = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: "openid email profile",
          callback: (r) => (r && r.access_token ? resolve(r.access_token) : reject(codedError("google/cancelled"))),
          error_callback: () => reject(codedError("google/cancelled")),
        })
        tc.requestAccessToken()
      } catch {
        reject(codedError("google/unavailable"))
      }
    })
    // The page's language is kept only if this creates the account.
    const u = await api("google", { body: { accessToken, locale } })
    setUser(u)
    return u
  }, [locale])

  /**
   * The signed-in customer chose another language: remember it on the account
   * (their e-mails follow it). Fire and forget, `keepalive` so it survives the
   * full page load the switch triggers.
   */
  const saveLocale = useCallback((l) => {
    if (!user || user.locale === l) return
    try {
      fetch("/api/auth/me", { method: "PATCH", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ locale: l }) }).catch(() => {})
    } catch { /* a missed save only means the old language stays remembered */ }
  }, [user])

  /** Update profile (name/phone are persisted; email changes need verification — later). */
  const updateUser = useCallback(async (patch) => {
    const body = {}
    if (patch.name !== undefined) body.name = patch.name
    if (patch.phone !== undefined) body.phone = patch.phone
    if (!Object.keys(body).length) return
    const u = await api("me", { method: "PATCH", body })
    setUser(u)
    return u
  }, [])

  const forgotPassword = useCallback(async (email) => api("forgot", { body: { email } }), [])
  const resetPassword = useCallback(async ({ email, code, password }) => api("reset", { body: { email, code, password } }), [])

  const logout = useCallback(async () => {
    try { await api("logout") } catch { /* clear locally regardless */ }
    setUser(null)
  }, [])

  return (
    <AuthCtx.Provider value={{ user, ready, login, register, verifyEmail, resendVerification, googleAuth, logout, updateUser, forgotPassword, resetPassword, saveLocale }}>
      {/* A Google sign-up has no phone yet: keep it on the phone step until it has one. */}
      <PhoneGate user={user} ready={ready} />
      {children}
    </AuthCtx.Provider>
  )
}

export const useAuth = () => useContext(AuthCtx) || { ready: false, user: null }

/**
 * Where to go once someone has just signed in. `path` is language-neutral
 * ("/compte", "/salon/x/reserver"). If their account remembers another
 * language than this page's, the same page opens in theirs — a full load,
 * since the language changes the whole layout. Only here, at sign-in: a link
 * opened in a language, a signed-out visitor or a search engine is never
 * redirected.
 */
export function useAfterSignIn() {
  const router = useRouter()
  const locale = useLocale()
  return useCallback(
    (u, path) => {
      if (u?.locale && u.locale !== locale && LOCALES.includes(u.locale)) {
        window.location.replace(localePath(u.locale, path))
        return
      }
      router.push(path)
    },
    [router, locale],
  )
}
