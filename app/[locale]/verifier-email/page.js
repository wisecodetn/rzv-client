import { Suspense } from "react"
import VerifyEmailForm from "@/components/auth/VerifyEmailForm"
import { getT } from "@/lib/i18n"
import auth from "@/messages/auth"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(auth, locale)
  return { title: t("metaVerify"), robots: { index: false, follow: false } }
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailForm />
    </Suspense>
  )
}
