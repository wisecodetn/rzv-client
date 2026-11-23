import { Favoris } from "@/components/account/Favoris"
import { getT } from "@/lib/i18n"
import account from "@/messages/account"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(account, locale)
  return { title: t("favTitle"), robots: { index: false, follow: false } }
}

export default function FavorisPage() {
  return <Favoris />
}
