"use client"
import { useCallback, useEffect, useRef, useState, useId } from "react"
import { useRouter, useT, useLocalePath } from "../LocaleProvider"
import { useAuth } from "../AuthProvider"
import Logo from "../brand/Logo"
import { safeNext } from "@/lib/safe-next"
import auth from "@/messages/auth"

export const linkStyle = { color: "var(--gold-dark)", fontWeight: 700 }

/* Guest-only pages (login/register/forgot): send authenticated users away. */
export function useGuestOnly(to = "/compte") {
  const { user, ready } = useAuth()
  const router = useRouter()
  // Signed in by Google without a number yet: the phone step first, then `to`
  // (sending them straight to `to` raced the form's own redirect to that step).
  useEffect(() => {
    if (!ready || !user) return
    router.replace(user.needsPhone ? `/telephone?next=${encodeURIComponent(safeNext(to))}` : safeNext(to))
  }, [ready, user, router, to])
  return ready && !!user
}

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    // auth-shell: on phones it keeps room under the form so the submit button
    // can always scroll clear of the floating assistant (globals.css).
    <div className="auth-shell" style={{ minHeight: "calc(100vh - 210px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "44px 20px" }}>
      <div style={{ width: "100%", maxWidth: 432 }}>
        <div style={{ textAlign: "center", marginBottom: 22 }}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Logo size={40} wordmark={false} animate />
          </div>
          <h1 className="serif" style={{ fontSize: 27, margin: "12px 0 0", fontWeight: 400 }}>{title}</h1>
          {subtitle && <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 7, lineHeight: 1.5 }}>{subtitle}</div>}
        </div>
        <div style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 20, padding: "26px 24px", boxShadow: "0 18px 44px var(--shadow)" }}>
          {children}
        </div>
        {footer && <div style={{ textAlign: "center", fontSize: 13, color: "var(--muted)", marginTop: 20 }}>{footer}</div>}
      </div>
    </div>
  )
}

/* Alerts — soft tinted card, icon in a filled chip, neutral text (color lives
   on the chip only), gentle slide-in. */
const alertBox = (tint, line) => ({
  display: "flex", gap: 11, alignItems: "flex-start",
  background: tint, border: `1px solid ${line}`, borderRadius: 14, padding: "12px 13px",
  fontSize: 12.5, lineHeight: 1.55, color: "var(--muted-2)", fontWeight: 600,
  marginBottom: 14,
})
/* The chip carries the colour; the text stays neutral so a long message never
   turns into a wall of green. A hairline gives the card an edge against the
   white panel it sits on — a tint alone was washing out. */
const alertChip = (bg) => ({
  width: 26, height: 26, borderRadius: 8, background: bg, color: "var(--card)",
  display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none",
  marginTop: 1,
})

/** Jump rather than glide for people who asked for less motion. */
const scrollBehavior = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"

/**
 * A form's error: the message, the field it belongs to (or null), and a
 * counter bumped on every failure — so the same error after a second press of
 * the button is brought back into view and read out again, instead of the
 * button seeming dead.
 *
 *   const { err, errField, errTick, setErr } = useFormError()
 *   setErr(t("mustAccept"), "terms")   // shows it, marks the field
 *   setErr("")                          // clears it
 */
export function useFormError() {
  const [state, setState] = useState({ msg: "", field: null, tick: 0 })
  const setErr = useCallback((msg, field = null) => {
    setState((s) => (msg ? { msg, field, tick: s.tick + 1 } : s.msg ? { msg: "", field: null, tick: s.tick } : s))
  }, [])
  return { err: state.msg, errField: state.field, errTick: state.tick, setErr }
}

/** Which field an API error is about, from its code ("auth/phone-taken" → "phone"). */
export function fieldOfError(e) {
  const c = String(e?.code || "")
  if (/phone/.test(c)) return "phone"
  if (/email/.test(c)) return "email"
  if (/password|pw/.test(c)) return "password"
  if (/name/.test(c)) return "name"
  if (/otp|code/.test(c)) return "code"
  return null
}

/** The error box's id: fields point at it (aria-describedby) when it is about them. */
export const ERROR_ID = "form-error"

/**
 * The form's error. It sits above the first field — on a phone, out of sight
 * of the button just pressed — so each time it appears (or `tick` says it was
 * raised again) it is scrolled into view when it is not fully visible, without
 * moving the focus (no keyboard pops up). `key={tick}` makes a fresh live
 * region, so a screen reader reads even an identical message again.
 */
export function ErrorMsg({ children, tick = 0 }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!children || !el) return
    const r = el.getBoundingClientRect()
    // Fully visible, and above the floating assistant's corner: leave the page where it is.
    if (r.top >= 0 && r.bottom <= window.innerHeight - 96) return
    el.scrollIntoView({ block: "center", behavior: scrollBehavior() })
  }, [children, tick])
  if (!children) return null
  return (
    <div key={tick} ref={ref} id={ERROR_ID} className="auth-alert" role="alert" style={alertBox("var(--red-soft)", "var(--red-line)")}>
      <span style={alertChip("var(--red)")}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 7v6 M12 16.8h.01" /></svg>
      </span>
      <span style={{ minWidth: 0 }}>{children}</span>
    </div>
  )
}

export function SuccessMsg({ children }) {
  return (
    <div className="auth-alert" role="status" style={alertBox("var(--green-soft)", "var(--green-line)")}>
      <span style={alertChip("var(--green)")}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
      </span>
      <span style={{ minWidth: 0 }}>{children}</span>
    </div>
  )
}

const inputStyle = { width: "100%", background: "var(--bg)", border: "1px solid var(--line-2)", borderRadius: 11, padding: "12px 13px", fontSize: 14, color: "var(--ink)", outline: "none" }

/* The label names only the field. Wrapping everything in one <label> made the
   field's accessible name "Mot de passe Mot de passe oublié ? Afficher": the
   side link and the eye button were read as part of it. */
function FieldHead({ id, label, rightLabel }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", marginBottom: 6 }}>
      <label htmlFor={id} style={{ fontSize: 12.5, fontWeight: 700, color: "var(--muted-2)" }}>{label}</label>
      <span style={{ flex: 1 }} />
      {rightLabel}
    </div>
  )
}

/** `invalid`: the form's error is about this field — outlined, and pointed at the error for screen readers. */
export function Field({ label, rightLabel, type = "text", value, onChange, invalid = false, ...rest }) {
  const id = useId()
  return (
    <div style={{ marginBottom: 14 }}>
      <FieldHead id={id} label={label} rightLabel={rightLabel} />
      {/* A phone number or an e-mail is typed left to right, also on /ar. */}
      <input
        id={id}
        type={type}
        dir={type === "tel" || type === "email" ? "ltr" : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={invalid ? { ...inputStyle, border: "1px solid var(--red)", boxShadow: "0 0 0 3px var(--red-soft)" } : inputStyle}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? ERROR_ID : undefined}
        {...rest}
      />
    </div>
  )
}

export function PasswordField({ label, rightLabel, value, onChange, invalid = false, ...rest }) {
  const t = useT(auth)
  const [show, setShow] = useState(false)
  const id = useId()
  return (
    <div style={{ marginBottom: 14 }}>
      <FieldHead id={id} label={label} rightLabel={rightLabel} />
      <div style={{ position: "relative" }}>
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ ...inputStyle, paddingInlineEnd: 42, ...(invalid ? { border: "1px solid var(--red)", boxShadow: "0 0 0 3px var(--red-soft)" } : {}) }}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? ERROR_ID : undefined}
          {...rest}
        />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={t("showPassword")} aria-pressed={show} aria-controls={id} style={{ position: "absolute", insetInlineEnd: 6, top: "50%", transform: "translateY(-50%)", width: 30, height: 30, borderRadius: 8, border: "none", background: "transparent", color: "var(--muted)", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
          {show
            ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z M9.9 4.2 20 20 M1 1l22 22" /></svg>
            : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></svg>}
        </button>
      </div>
    </div>
  )
}

export function SubmitBtn({ loading, children }) {
  return (
    <button type="submit" disabled={loading} className="btn-gold" style={{ width: "100%", background: "var(--gold)", color: "var(--on-gold)", border: "none", borderRadius: 12, padding: "13px", fontWeight: 800, fontSize: 14, cursor: loading ? "default" : "pointer", opacity: loading ? 0.75 : 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
      {loading && <span className="auth-spin" style={{ width: 15, height: 15, borderRadius: "50%", border: "2px solid transparent", borderTopColor: "currentColor", borderRightColor: "currentColor" }} />}
      {children}
    </button>
  )
}

export function Divider({ children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "16px 0" }}>
      <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
      <span style={{ fontSize: 11.5, color: "var(--faint)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>{children}</span>
      <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
    </div>
  )
}

/** The terms and privacy policy, opened beside the form so a half-filled signup isn't lost. */
export function TermsLinks() {
  const t = useT(auth)
  const lp = useLocalePath()
  return (
    <>
      {t("termsThe")}<a href={lp("/cgv")} title={t("termsTitle")} target="_blank" rel="noopener" style={linkStyle}>{t("terms")}</a>{t("termsAnd")}
      <a href={lp("/confidentialite")} title={t("privacyTitle")} target="_blank" rel="noopener" style={linkStyle}>{t("privacy")}</a>
    </>
  )
}

/** A Google sign-in can create the account in one click, with no checkbox — so
 *  the same acceptance is stated where the click happens. */
export function GoogleConsent() {
  const t = useT(auth)
  return (
    <div style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.5, marginTop: 8, textAlign: "center" }}>
      {t("googleConsentBefore")}<TermsLinks />{t("googleConsentAfter")}
    </div>
  )
}

export function GoogleButton({ onClick, loading, label }) {
  const t = useT(auth)
  return (
    <button type="button" onClick={onClick} disabled={loading} className="lift" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 11, background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 12, padding: "12px", fontSize: 14, fontWeight: 700, color: "var(--ink)", cursor: loading ? "default" : "pointer" }}>
      <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.5 0 10.4-2.1 14.1-5.5l-6.5-5.5c-2.1 1.5-4.7 2.5-7.6 2.5-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.2 5.5l6.5 5.5C41.4 36.5 44 30.8 44 24c0-1.3-.1-2.3-.4-3.5z" /></svg>
      {label || t("google")}
    </button>
  )
}
