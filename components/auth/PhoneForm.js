"use client"

import { useEffect, useState } from "react"
import { useRouter, useT, useLocale } from "../LocaleProvider"
import auth from "@/messages/auth"
import { useAuth } from "../AuthProvider"
import { AuthLayout, Field, SubmitBtn, ErrorMsg, useFormError, fieldOfError, linkStyle } from "./AuthUI"
import { returnPath } from "@/lib/safe-next"
import { errorText } from "@/lib/errors"

/**
 * The one thing a Google sign-in never provides.
 *
 * A salon reaches its client by phone, and the number is the identity that
 * links one person across salons — so an account without one is a customer
 * nobody can call and nobody can recognise. Signing up by e-mail asks for it in
 * the form; Google cannot, so it is asked here, once, before the account is
 * usable.
 *
 * Not skippable, and not a nag on a later screen: a booking made by someone
 * unreachable is the salon's problem, not ours to defer.
 */
export default function PhoneForm() {
  const router = useRouter()
  const t = useT(auth)
  const locale = useLocale()
  const { user, ready, updateUser, logout } = useAuth()
  const [phone, setPhone] = useState("")
  const { err, errField, errTick, setErr } = useFormError()
  const [loading, setLoading] = useState(false)

  const next = () => {
    try { return returnPath(new URLSearchParams(window.location.search).get("next")) } catch { return "/compte" }
  }

  // Nothing to do here for an account that already has a number.
  useEffect(() => {
    if (!ready) return
    if (!user) router.replace("/connexion")
    else if (!user.needsPhone) router.replace(next())
  }, [ready, user, router])

  const submit = async (e) => {
    e.preventDefault()
    setErr("")
    setLoading(true)
    try {
      await updateUser({ phone })
      router.push(next())
    } catch (ex) {
      setErr(errorText(ex, undefined, locale), fieldOfError(ex))
      setLoading(false)
    }
  }

  if (!ready || !user) return null

  return (
    <AuthLayout
      title={t("phoneTitle")}
      subtitle={t("phoneSub")}
    >
      <form onSubmit={submit}>
        <ErrorMsg tick={errTick}>{err}</ErrorMsg>
        <Field
          invalid={errField === "phone"}
          label={t("phone")}
          type="tel"
          value={phone}
          onChange={setPhone}
          placeholder={t("phonePh")}
          autoComplete="tel"
          required
          autoFocus
        />
        <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: -10, marginBottom: 16 }}>
          {t("phoneNote")}
        </div>
        <SubmitBtn loading={loading}>{t("continue")}</SubmitBtn>
        {/* The only way off this step without a number: someone else's Google
            account, or not ready to give one — sign out (back to sign-in). */}
        <div style={{ textAlign: "center", fontSize: 12.5, color: "var(--muted)", marginTop: 14 }}>
          {t("phoneNotYou")}{" "}
          <button type="button" onClick={() => logout()} style={{ ...linkStyle, background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit" }}>
            {t("phoneSignOut")}
          </button>
        </div>
      </form>
    </AuthLayout>
  )
}
