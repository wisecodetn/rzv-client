"use client"
import { useState } from "react"
import Link from "@/components/Link"
import { useRouter, useT, useLocale } from "../LocaleProvider"
import auth from "@/messages/auth"
import { useAuth } from "../AuthProvider"
import { AuthLayout, Field, SubmitBtn, ErrorMsg, SuccessMsg, linkStyle, useGuestOnly, useFormError, fieldOfError } from "./AuthUI"
import { errorText } from "@/lib/errors"

export default function ForgotForm() {
  const redirecting = useGuestOnly()
  const router = useRouter()
  const t = useT(auth)
  const locale = useLocale()
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState("")
  const { err, errField, errTick, setErr } = useFormError()
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setErr("")
    if (!/^\S+@\S+\.\S+$/.test(email)) { setErr(t("badEmail"), "email"); return }
    setLoading(true)
    try {
      await forgotPassword(email.trim().toLowerCase())
      setSent(true)
    } catch (ex) {
      setErr(errorText(ex, undefined, locale), fieldOfError(ex))
    } finally {
      setLoading(false)
    }
  }
  if (redirecting) return null

  return (
    <AuthLayout
      title={t("forgotTitle")}
      subtitle={sent ? "" : t("forgotSub")}
      footer={<><Link href="/connexion" title={t("backToLogin")} style={linkStyle}><span className="flip-rtl" aria-hidden="true">‹</span> {t("backToLogin")}</Link></>}
    >
      {sent ? (
        <>
          <SuccessMsg>
            {t("forgotSentBefore")}<b>{email}</b>{t("forgotSentAfter")}
          </SuccessMsg>
          <button
            onClick={() => router.push(`/reinitialiser-mot-de-passe?email=${encodeURIComponent(email.trim().toLowerCase())}`)}
            className="btn-gold"
            style={{ width: "100%", marginTop: 14, background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 12, padding: "13px 16px", fontWeight: 800, fontSize: 13.5, cursor: "pointer" }}
          >
            {t("enterCode")}
          </button>
        </>
      ) : (
        <form onSubmit={submit}>
          <ErrorMsg tick={errTick}>{err}</ErrorMsg>
          <Field invalid={errField === "email"} label={t("email")} type="email" value={email} onChange={setEmail} placeholder={t("emailPh")} autoComplete="email" required />
          <SubmitBtn loading={loading}>{t("sendCode")}</SubmitBtn>
        </form>
      )}
    </AuthLayout>
  )
}
