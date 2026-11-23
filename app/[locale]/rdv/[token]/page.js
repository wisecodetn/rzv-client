import { redirect } from "next/navigation"
import { localePath } from "@/lib/i18n"

/* Old "manage by reference" links: bookings live in the client account. */
export default async function RdvPage({ params }) {
  const { locale } = await params
  redirect(localePath(locale, "/compte/rendez-vous"))
}
