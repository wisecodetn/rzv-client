"use client"
import { useState } from "react"
import Link from "@/components/Link"
import { useSearchParams } from "next/navigation"
import { useRouter, useT, useLocale } from "../LocaleProvider"
import auth from "@/messages/auth"
import { useAuth, useAfterSignIn } from "../AuthProvider"
import { AuthLayout, Field, SubmitBtn, ErrorMsg, SuccessMsg, linkStyle, useFormError, fieldOfError } from "./AuthUI"
import { returnPath } from "@/lib/safe-next"
import { errorText } from "@/lib/errors"

/** Registration confirmation: enter the 6-digit code emailed at signup. On
 *  success the session starts and we land on /compte. */
export default function VerifyEmailForm() {
  const router = useRouter()
  const t = useT(auth)
  const locale = useLocale()
  const sp = useSearchParams()
  const { verifyEmail, resendVerification } = useAuth()
  const afterSignIn = useAfterSignIn()
  const [email, setEmail] = useState(sp.get("email") || "")
  const [code, setCode] = useState("")
  const { err, errField, errTick, setErr } = useFormError()
  const [info, setInfo] = useState("")
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)

  const resend = async () => {
    setErr(""); setInfo("")
    const em = (email || "").trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(em)) { setErr(t("badEmail"), "email"); return }
    setSending(true)
    try {
      await resendVerification(em)
      // Never "sent" for certain: the server answers the same for an unknown, a waiting or an
      // already active address — the message says so, and offers to sign in.
      setInfo(t("newCodeIfPending", { email: em }))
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
    setLoading(true)
    try {
      const u = await verifyEmail({ email: em, code: code.trim() })
      const dest = returnPath(sp.get("next"))
      // Registration now always collects a number, but an account created
      // before that rule can still be verifying today.
      afterSignIn(u, u?.needsPhone ? `/telephone?next=${encodeURIComponent(dest)}` : dest)
    } catch (ex) {
      // Already activated: this page never signs anyone in — go to sign-in,
      // e-mail filled in, with a word saying why.
      if (ex.code === "auth/already-verified") {
        router.push(`/connexion?email=${encodeURIComponent(em)}&activated=1&next=${encodeURIComponent(returnPath(sp.get("next")))}`)
        return
      }
      setErr(errorText(ex, t("codeInvalid"), locale), fieldOfError(ex) || "code")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title={t("verifyTitle")}
      subtitle={t("verifySub")}
      footer={<Link href="/connexion" title={t("backToLogin")} style={linkStyle}><span className="flip-rtl" aria-hidden="true">‹</span> {t("backToLogin")}</Link>}
    >
      <form onSubmit={submit}>
        <ErrorMsg tick={errTick}>{err}</ErrorMsg>
        {info && (
          <SuccessMsg>
            {info}{" "}
            <Link href="/connexion" style={{ fontWeight: 800, textDecoration: "underline" }}>{t("signInInstead")}</Link>
          </SuccessMsg>
        )}
        <Field invalid={errField === "email"} label={t("email")} type="email" value={email} onChange={setEmail} placeholder={t("emailPh")} autoComplete="email" required />
        <Field invalid={errField === "code"} label={t("code")} value={code} onChange={setCode} placeholder={t("codePh")} autoComplete="one-time-code" required />
        <SubmitBtn loading={loading}>{t("verifySubmit")}</SubmitBtn>
        <button type="button" onClick={resend} disabled={sending} style={{ width: "100%", marginTop: 10, background: "transparent", border: "1px solid var(--accent-line)", color: "var(--gold-dark)", borderRadius: 12, padding: "12px 16px", fontWeight: 800, fontSize: 12.5, cursor: "pointer" }}>
          {sending ? t("sending") : t("resend")}
        </button>
      </form>
    </AuthLayout>
  )
}
