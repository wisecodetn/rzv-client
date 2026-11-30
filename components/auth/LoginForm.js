"use client"
import { useState } from "react"
import Link from "@/components/Link"
import { useSearchParams } from "next/navigation"
import { useRouter, useT, useLocale } from "../LocaleProvider"
import auth from "@/messages/auth"
import { useAuth, useAfterSignIn } from "../AuthProvider"
import { AuthLayout, Field, PasswordField, SubmitBtn, Divider, GoogleButton, GoogleConsent, ErrorMsg, SuccessMsg, linkStyle, useGuestOnly, useFormError, fieldOfError } from "./AuthUI"
import { returnPath } from "@/lib/safe-next"
import { errorText } from "@/lib/errors"

export default function LoginForm() {
  const { login, googleAuth } = useAuth()
  const afterSignIn = useAfterSignIn()
  const router = useRouter()
  const t = useT(auth)
  const locale = useLocale()
  const params = useSearchParams()
  // Without its language prefix: the router puts this page's language back.
  const next = returnPath(params.get("next"))
  const redirecting = useGuestOnly(next)
  // Sent here from the e-mail check when the account was already activated.
  const activated = params.get("activated") === "1"
  const [email, setEmail] = useState(() => (activated ? (params.get("email") || "").trim().toLowerCase() : ""))
  const [pw, setPw] = useState("")
  const { err, errField, errTick, setErr } = useFormError()
  const [loading, setLoading] = useState(false)

  const run = async (fn) => {
    setErr(""); setLoading(true)
    try {
      const u = await fn()
      // Accounts created before the phone was required — and every Google
      // sign-in — are asked for it here rather than left unreachable.
      // In the language their account remembers (only now, at sign-in).
      afterSignIn(u, u?.needsPhone ? `/telephone?next=${encodeURIComponent(next)}` : next)
    } catch (e) {
      // Correct credentials, e-mail not yet confirmed → the API re-sent a code.
      if (e.code === "auth/unverified") { router.push(`/verifier-email?email=${encodeURIComponent(email.trim().toLowerCase())}&next=${encodeURIComponent(next)}`); return }
      setErr(errorText(e, undefined, locale), fieldOfError(e)); setLoading(false)
    }
  }
  const submit = (e) => { e.preventDefault(); run(() => login({ email, password: pw })) }
  if (redirecting) return null

  return (
    <AuthLayout
      title={t("loginTitle")}
      subtitle={t("loginSub")}
      footer={<>{t("noAccount")}<Link href={next !== "/compte" ? `/inscription?next=${encodeURIComponent(next)}` : "/inscription"} style={linkStyle}>{t("createAccount")}</Link></>}
    >
      <GoogleButton onClick={() => run(googleAuth)} loading={loading} />
      <GoogleConsent />
      <Divider>{t("or")}</Divider>
      <form onSubmit={submit}>
        <ErrorMsg tick={errTick}>{err}</ErrorMsg>
        {activated && !err && <SuccessMsg>{t("alreadyActivated")}</SuccessMsg>}
        <Field invalid={errField === "email"} label={t("email")} type="email" value={email} onChange={setEmail} placeholder={t("emailPh")} autoComplete="email" required />
        <PasswordField
          invalid={errField === "password"}
          label={t("password")}
          value={pw}
          onChange={setPw}
          placeholder="••••••••"
          autoComplete="current-password"
          required
          rightLabel={<Link href="/mot-de-passe-oublie" style={{ ...linkStyle, fontSize: 12 }}>{t("forgotLink")}</Link>}
        />
        <SubmitBtn loading={loading}>{t("loginSubmit")}</SubmitBtn>
      </form>
    </AuthLayout>
  )
}
