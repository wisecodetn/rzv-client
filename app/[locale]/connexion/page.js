import { Suspense } from "react"
import LoginForm from "@/components/auth/LoginForm"
import { getT } from "@/lib/i18n"
import auth from "@/messages/auth"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(auth, locale)
  return { title: t("metaLogin"), robots: { index: false, follow: false } }
}

export default function ConnexionPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  )
}
