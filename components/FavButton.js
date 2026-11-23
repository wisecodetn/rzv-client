"use client"
import { usePath, useRouter, useLocalePath, useT } from "./LocaleProvider"
import cards from "@/messages/cards"
import { useFavorites } from "./FavoritesProvider"
import { useAuth } from "./AuthProvider"

const Heart = ({ filled, size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "var(--red)" : "none"} stroke="var(--red)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z" />
  </svg>
)

/* Toggle a salon in favorites. variant "icon" = round overlay for card corners;
   "button" = labelled button for the salon page. Requires login (redirects to
   /connexion, returning to the current page). */
/** `name`: the salon's name — in a list of cards, "Ajouter aux favoris" said
 *  nothing about WHICH salon. */
export default function FavButton({ slug, name, variant = "icon", size = 40 }) {
  const { isFav, toggleFav } = useFavorites()
  const { user } = useAuth()
  const router = useRouter()
  const path = usePath()
  const lp = useLocalePath()
  const t = useT(cards)
  const on = isFav(slug)

  const handle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) { router.push(`/connexion?next=${encodeURIComponent(lp(path || "/"))}`); return }
    toggleFav(slug)
  }

  if (variant === "button") {
    return (
      <button onClick={handle} aria-pressed={on} className="lift" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: on ? "var(--red-soft)" : "var(--card)", border: `1px solid ${on ? "var(--red-soft)" : "var(--line-2)"}`, color: on ? "var(--red)" : "var(--ink)", borderRadius: 12, padding: "13px 20px", fontWeight: 800, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap", flex: "none" }}>
        <Heart filled={on} />{on ? t("favIn") : t("favAdd")}
      </button>
    )
  }

  return (
    <button onClick={handle} aria-pressed={on} aria-label={on ? (name ? t("favRemoveNamed", { name }) : t("favRemove")) : name ? t("favAddNamed", { name }) : t("favAdd")} title={on ? t("favRemove") : t("favAdd")} className="lift" style={{ position: "absolute", top: 10, insetInlineEnd: 10, width: size, height: size, borderRadius: "50%", background: "rgba(255,255,255,0.95)", border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.28)", zIndex: 3 }}>
      <Heart filled={on} />
    </button>
  )
}
