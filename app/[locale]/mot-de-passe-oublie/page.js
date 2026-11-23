import ForgotForm from "@/components/auth/ForgotForm"
import { getT } from "@/lib/i18n"
import auth from "@/messages/auth"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(auth, locale)
  return { title: t("metaForgot"), robots: { index: false, follow: false } }
}

export default function ForgotPage() {
  return <ForgotForm />
}
