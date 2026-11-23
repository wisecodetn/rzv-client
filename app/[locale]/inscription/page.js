import RegisterForm from "@/components/auth/RegisterForm"
import { getT } from "@/lib/i18n"
import auth from "@/messages/auth"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(auth, locale)
  return { title: t("metaRegister"), robots: { index: false, follow: false } }
}

export default function InscriptionPage() {
  return <RegisterForm />
}
