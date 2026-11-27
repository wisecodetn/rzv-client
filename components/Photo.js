/**
 * A salon picture frame. With no picture inside (a salon that has not uploaded
 * one yet), it shows the Rezervy mark on the dark placeholder rather than an
 * empty box — listings mix salons with and without photos.
 */
export default function Photo({ label, style, className = "", children }) {
  return (
    <div className={`photo ${className}`} role="img" aria-label={label || "Rezervy"} title={label || "Rezervy"} style={style}>
      {children || <span className="photo-logo" aria-hidden="true" />}
    </div>
  )
}
