"use client"

import { useEffect } from "react"
import { usePath, useRouter } from "../LocaleProvider"

/** Pages a customer without a number may still read: the phone step itself, and the legal and contact pages. */
const OPEN = ["/telephone", "/cgv", "/confidentialite", "/mentions-legales", "/contact", "/compte-supprime"]

/**
 * A Google sign-up gives no phone number, and a salon cannot reach a customer
 * without one (PhoneForm). The phone page alone was easy to leave — a click on
 * the logo and the account was in use without a number. This keeps a signed-in
 * customer who still `needsPhone` on that step, from any page, and brings them
 * back to where they were once it is given.
 */
export default function PhoneGate({ user, ready }) {
  const path = usePath()
  const router = useRouter()
  useEffect(() => {
    if (!ready || !user?.needsPhone) return
    if (OPEN.some((p) => path === p || path.startsWith(`${p}/`))) return
    const back = `${path}${typeof window !== "undefined" ? window.location.search : ""}`
    router.replace(`/telephone?next=${encodeURIComponent(back)}`)
  }, [ready, user, path, router])
  return null
}
