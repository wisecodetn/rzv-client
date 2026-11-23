"use client"
import { useFavorites } from "../FavoritesProvider"
import SalonCard from "../SalonCard"
import { Card, H, Empty, useAccountT } from "./shared"

/* ── Mes favoris ─────────────────────────────────────────────────── */
export function Favoris() {
  const { salons, ready } = useFavorites()
  const { t } = useAccountT()
  return (
    <>
      <H>{t("favTitle")}</H>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>{t("favSub")}</div>
      {!ready ? (
        <Card style={{ textAlign: "center", padding: "30px 20px", color: "var(--faint)", fontSize: 13 }}>{t("loading")}</Card>
      ) : salons.length === 0 ? (
        <Empty title={t("favEmpty")} sub={t("favEmptySub")} cta={t("exploreSalons")} href="/salons" />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))", gap: 16, minWidth: 0 }}>
          {/* The marketplace's own card: same photo, logo, rating and price —
              and its heart removes the favourite. */}
          {salons.map((s) => <SalonCard key={s.slug} salon={s} />)}
        </div>
      )}
    </>
  )
}
