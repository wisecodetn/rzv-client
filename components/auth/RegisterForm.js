"use client"
import { useState } from "react"
import Link from "@/components/Link"
import { useRouter, useT, useLocale } from "../LocaleProvider"
import auth from "@/messages/auth"
import { useAuth, useAfterSignIn } from "../AuthProvider"
import { AuthLayout, Field, PasswordField, SubmitBtn, Divider, GoogleButton, GoogleConsent, TermsLinks, ErrorMsg, linkStyle, useGuestOnly, useFormError, fieldOfError, ERROR_ID } from "./AuthUI"
import { returnPath } from "@/lib/safe-next"
import { errorText } from "@/lib/errors"

export default function RegisterForm() {
  const { register, googleAuth } = useAuth()
  const afterSignIn = useAfterSignIn()
  const router = useRouter()
  const t = useT(auth)
  const locale = useLocale()
  const redirecting = useGuestOnly()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [pw, setPw] = useState("")
  const [accept, setAccept] = useState(false)
  const { err, errField, errTick, setErr } = useFormError()
  const [loading, setLoading] = useState(false)

  // `next` survives the whole signup chain (register → e-mail verification) so a
  // flow like a pending booking isn't lost. Read via location to avoid Suspense.
  const nextParam = () => {
    try { return returnPath(new URLSearchParams(window.location.search).get("next")) } catch { return "/compte" }
  }
  // A Google account arrives with no phone; the salon cannot work without one,
  // so the flow goes through /telephone before anything else.
  const run = async (fn) => {
    setErr(""); setLoading(true)
    try {
      const u = await fn()
      const dest = nextParam()
      // Google may sign in an existing account: it opens in the language that account remembers.
      afterSignIn(u, u?.needsPhone ? `/telephone?next=${encodeURIComponent(dest)}` : dest)
    } catch (e) { setErr(errorText(e, undefined, locale), fieldOfError(e)); setLoading(false) }
  }
  const submit = async (e) => {
    e.preventDefault()
    if (!accept) { setErr(t("mustAccept"), "terms"); return }
    setErr(""); setLoading(true)
    try {
      // Account is created unverified — confirm the emailed code to activate it.
      const r = await register({ name, email, phone, password: pw })
      router.push(`/verifier-email?email=${encodeURIComponent(r?.email || email.trim().toLowerCase())}&next=${encodeURIComponent(nextParam())}`)
    } catch (ex) {
      setErr(errorText(ex, undefined, locale), fieldOfError(ex))
      setLoading(false)
    }
  }
  if (redirecting) return null

  return (
    <AuthLayout
      title={t("registerTitle")}
      subtitle={t("registerSub")}
      footer={<>{t("haveAccount")}<Link href="/connexion" style={linkStyle}>{t("loginSubmit")}</Link></>}
    >
      <GoogleButton onClick={() => run(googleAuth)} loading={loading} label={t("googleSignup")} />
      <GoogleConsent />
      <Divider>{t("or")}</Divider>
      <form onSubmit={submit}>
        <ErrorMsg tick={errTick}>{err}</ErrorMsg>
        <Field invalid={errField === "name"} label={t("fullName")} value={name} onChange={setName} placeholder={t("fullNamePh")} autoComplete="name" required />
        <Field invalid={errField === "email"} label={t("email")} type="email" value={email} onChange={setEmail} placeholder={t("emailPh")} autoComplete="email" required />
        {/* Required: it is how the salon reaches you about your appointment,
            and the key of your client record across salons. */}
        <Field invalid={errField === "phone"} label={t("phone")} type="tel" value={phone} onChange={setPhone} placeholder={t("phonePh")} autoComplete="tel" required />
        <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: -10, marginBottom: 12 }}>
          {t("salonNeedsPhone")}
        </div>
        <PasswordField invalid={errField === "password"} label={t("password")} value={pw} onChange={setPw} placeholder={t("pwMinPh")} autoComplete="new-password" required />
        {/* The rule stays visible while typing (a placeholder disappears). */}
        <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: -10, marginBottom: 12 }}>{t("pwRule")}</div>
        {/* Unticked at submit: the box is outlined and points at the error. */}
        <label style={{ display: "flex", alignItems: "flex-start", gap: 9, fontSize: 12.5, color: "var(--muted-2)", lineHeight: 1.5, margin: "2px 0 16px", cursor: "pointer", ...(errField === "terms" ? { outline: "2px solid var(--red)", outlineOffset: 4, borderRadius: 6 } : {}) }}>
          <input type="checkbox" checked={accept} onChange={(e) => { setAccept(e.target.checked); if (e.target.checked && errField === "terms") setErr("") }} aria-invalid={errField === "terms" || undefined} aria-describedby={errField === "terms" ? ERROR_ID : undefined} style={{ marginTop: 2, accentColor: "var(--gold)", width: 16, height: 16, flex: "none" }} />
          <span>{t("acceptBefore")}<TermsLinks />{t("acceptAfter")}</span>
        </label>
        <SubmitBtn loading={loading}>{t("registerSubmit")}</SubmitBtn>
      </form>
    </AuthLayout>
  )
}
