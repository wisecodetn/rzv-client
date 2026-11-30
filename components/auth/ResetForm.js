"use client"
import { useState } from "react"
import Link from "@/components/Link"
import { useSearchParams } from "next/navigation"
import { useRouter, useT, useLocale } from "../LocaleProvider"
import auth from "@/messages/auth"
import { useAuth, useAfterSignIn } from "../AuthProvider"
import { AuthLayout, Field, PasswordField, SubmitBtn, ErrorMsg, SuccessMsg, linkStyle, useFormError, fieldOfError } from "./AuthUI"
import { errorText } from "@/lib/errors"

/* One form for both flows: guest "code reçu par e-mail" reset, and logged-in
   password change (email prefilled, code requestable from here). On success we
   log the user in with the new password and land on /compte. */
export default function ResetForm() {
  const router = useRouter()
  const t = useT(auth)
  const locale = useLocale()
  const sp = useSearchParams()
  const { user, forgotPassword, resetPassword, login } = useAuth()
  const afterSignIn = useAfterSignIn()
  const [email, setEmail] = useState(sp.get("email") || user?.email || "")
  const [code, setCode] = useState("")
  const [pw, setPw] = useState("")
  const [pw2, setPw2] = useState("")
  const { err, errField, errTick, setErr } = useFormError()
  const [info, setInfo] = useState("")
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const back = user ? "/compte" : "/connexion"

  const sendCode = async () => {
    setErr(""); setInfo("")
    const em = (email || "").trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(em)) { setErr(t("badEmail"), "email"); return }
    setSending(true)
    try {
      await forgotPassword(em)
      setInfo(t("codeSent", { email: em }))
    } catch (ex) {
      setErr(errorText(ex, t("genericShort"), locale), fieldOfError(ex))
    } finally {
      setSending(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setErr(""); setInfo("")
    const em = (email || "").trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(em)) { setErr(t("badEmail"), "email"); return }
    if (!/^\d{6}$/.test(code.trim())) { setErr(t("badCode"), "code"); return }
    if (pw.length < 6) { setErr(t("pwTooShort"), "password"); return }
    if (pw !== pw2) { setErr(t("pwMismatch"), "password"); return }
    setLoading(true)
    try {
      await resetPassword({ email: em, code: code.trim(), password: pw })
      let u = null
      try { u = await login({ email: em, password: pw }) } catch { /* fall back to login page */ }
      setDone(true)
      setTimeout(() => (u ? afterSignIn(u, "/compte") : router.push("/compte")), 1400)
    } catch (ex) {
      setErr(errorText(ex, t("codeInvalid"), locale), fieldOfError(ex) || "code")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title={user ? t("changeTitle") : t("resetTitle")}
      subtitle={done ? "" : t("resetSub")}
      footer={done ? null : <Link href={back} title={user ? t("backToAccount") : t("backToLogin")} style={linkStyle}><span className="flip-rtl" aria-hidden="true">‹</span> {user ? t("backToAccount") : t("backToLogin")}</Link>}
    >
      {done ? (
        <SuccessMsg>{t("resetDone")}</SuccessMsg>
      ) : (
        <form onSubmit={submit}>
          <ErrorMsg tick={errTick}>{err}</ErrorMsg>
          {info && <SuccessMsg>{info}</SuccessMsg>}
          <Field invalid={errField === "email"} label={t("email")} type="email" value={email} onChange={setEmail} placeholder={t("emailPh")} autoComplete="email" required disabled={!!user} />
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            <div style={{ flex: 1 }}>
              <Field invalid={errField === "code"} label={t("code")} value={code} onChange={setCode} placeholder={t("codePh")} autoComplete="one-time-code" required />
            </div>
            <button type="button" onClick={sendCode} disabled={sending} style={{ flex: "none", marginBottom: 14, background: "transparent", border: "1px solid var(--accent-line)", color: "var(--gold-dark)", borderRadius: 10, padding: "11px 14px", fontWeight: 800, fontSize: 12, cursor: "pointer", whiteSpace: "nowrap" }}>
              {sending ? t("sending") : t("getCode")}
            </button>
          </div>
          <PasswordField invalid={errField === "password"} label={t("newPassword")} value={pw} onChange={setPw} placeholder={t("pwMinPh")} autoComplete="new-password" required />
          <PasswordField invalid={errField === "password"} label={t("confirmPassword")} value={pw2} onChange={setPw2} placeholder="••••••••" autoComplete="new-password" required />
          <SubmitBtn loading={loading}>{t("resetSubmit")}</SubmitBtn>
        </form>
      )}
    </AuthLayout>
  )
}
