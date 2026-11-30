import { ltr, telHref } from "@/lib/site"

/**
 * A phone number on the page — always read left to right.
 *
 * On /ar the page runs right to left, and a number made of digit groups
 * ("20 100 002") is laid out group by group in that direction: "002 100 20".
 * `<bdi dir="ltr">` isolates it so it keeps its own order, in every language
 * (French and English are unchanged). With `href`, it is also the call link.
 *
 * Inside a translated sentence (a plain string), use `ltr()` from lib/site.
 */
export default function Phone({ value, link = false, style, className, title, children }) {
  if (!value) return null
  const text = children ?? value
  if (!link) return <bdi dir="ltr" style={style} className={className}>{text}</bdi>
  return (
    <a href={telHref(String(value))} dir="ltr" title={title} style={{ unicodeBidi: "isolate", ...style }} className={className}>
      {text}
    </a>
  )
}

export { ltr }
