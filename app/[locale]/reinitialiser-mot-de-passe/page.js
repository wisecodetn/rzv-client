import { Suspense } from "react"
import ResetForm from "@/components/auth/ResetForm"
import { getT } from "@/lib/i18n"
import auth from "@/messages/auth"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(auth, locale)
  return { title: t("metaReset"), robots: { index: false, follow: false } }
}

export default function ResetPage() {
  return (
    <Suspense fallback={null}>
      <ResetForm />
    </Suspense>
  )
}
