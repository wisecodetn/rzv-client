/**
 * The line between the salons that take bookings and the showcase ("vitrine")
 * listings after them (the API always lists bookable salons first). In a grid it
 * spans every column. Shown only where the switch happens on the page.
 */
export default function VitrineDivider({ title, text }) {
  return (
    <div role="separator" aria-label={title} style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: 14, margin: "10px 0 2px" }}>
      <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
      <div style={{ maxWidth: 520, textAlign: "center", fontSize: 12.5, color: "var(--muted)", lineHeight: 1.5 }}>
        <span style={{ fontWeight: 800, color: "var(--ink)" }}>{title}</span>
        <span> · {text}</span>
      </div>
      <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
    </div>
  )
}

/** True when `items[i]` is the first vitrine salon after at least one bookable one. */
export const startsVitrine = (items, i) => i > 0 && !!items[i]?.preview && !items[i - 1]?.preview
