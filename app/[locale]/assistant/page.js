import Link from "@/components/Link"
import PageShell from "@/components/PageShell"
import JsonLd from "@/components/JsonLd"
import AssistantAvatar from "@/components/assistant/AssistantAvatar"
import AskAssistant from "@/components/assistant/AskAssistant"
import { getAssistantStatus } from "@/lib/assistant"
import { faqLd } from "@/lib/jsonld"
import { pageMeta } from "@/lib/meta"
import { getT } from "@/lib/i18n"
import { getLocale } from "@/lib/i18n-server"
import assistant from "@/messages/assistant"
import "./assistant-page.css"

export async function generateMetadata({ params }) {
  const { locale } = await params
  const t = getT(assistant, locale)
  return pageMeta({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/assistant",
    locale,
  })
}

/* Every claim on this page matches what the assistant actually does
   (server/src/assistant): read-only tools over the public salon data and the
   help centre, no booking, no account access, anonymous masked logs. Change
   the assistant, change this page. */

const CAN = [
  { n: 1, i: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-4.3-4.3" },
  { n: 2, i: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z M7.5 7.5h.01" },
  { n: 3, i: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2" },
  { n: 4, i: "M4 5h16v16H4z M4 9.5h16 M8.5 3v4 M15.5 3v4 M9 15l2 2 4-4" },
  { n: 5, i: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6 M12 17h.01" },
  { n: 6, i: "M4 5h7 M7.5 3v2 M5 11s2.5-1 4-6 M6 8c.5 2 2.5 3.5 4 4 M12 21l4.5-10L21 21 M13.5 18h6" },
]

const CANNOT = [1, 2, 3, 4, 5, 6]
const STEPS = [1, 2, 3]
const EXAMPLES = [1, 2, 3, 4, 5, 6]

const faqs = (t, days) => [1, 2, 3, 4, 5, 6].map((n) => [t(`faq${n}Q`), t(`faq${n}A`, { days })])

/** "**bold**" in a message → <b>bold</b>. */
const rich = (text) => text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))

function Icon({ d, size = 19 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

const H2 = ({ children, sub }) => (
  <div style={{ margin: "44px 0 16px" }}>
    <h2 className="serif" style={{ fontSize: 24, fontWeight: 400, margin: 0 }}>
      {children}
    </h2>
    {sub && <p style={{ fontSize: 13.5, color: "var(--muted)", margin: "6px 0 0", lineHeight: 1.6, maxWidth: 620 }}>{sub}</p>}
  </div>
)

export default async function AssistantPage() {
  const [{ enabled, retentionDays }, locale] = await Promise.all([getAssistantStatus(), getLocale()])
  const t = getT(assistant, locale)
  const FAQ = faqs(t, retentionDays)

  return (
    <PageShell
      title={t("pageTitle")}
      crumb={t("crumb")}
      subtitle={t("subtitle")}
    >
      <JsonLd data={faqLd(FAQ, locale)} />

      {/* Hero */}
      <section className="ai-hero">
        <div className="ai-hero-face">
          <span className="ai-hero-ring" aria-hidden="true" />
          <span className="rzv-assist-bob">
            <AssistantAvatar size={150} big />
          </span>
        </div>
        <div className="ai-hero-text">
          <span className={`ai-status ${enabled ? "is-on" : ""}`}>{enabled ? t("statusOn") : t("statusOff")}</span>
          <h2 className="serif ai-hero-title">{t("heroTitle")}</h2>
          <p className="ai-hero-sub">{t("heroSub")}</p>
          <div className="ai-hero-cta">
            {enabled ? (
              <AskAssistant className="btn-on-dark ai-btn">{t("chat")}</AskAssistant>
            ) : (
              <Link href="/faqs" className="btn-on-dark ai-btn">
                {t("seeHelp")}
              </Link>
            )}
            <span className="ai-hero-fine">{t("heroFine")}</span>
          </div>
        </div>
      </section>

      {/* Abilities */}
      <H2 sub={t("canSub")}>{t("canTitle")}</H2>
      <div className="ai-grid">
        {CAN.map((c) => (
          <div key={c.n} className="ai-card">
            <span className="ai-card-icon">
              <Icon d={c.i} />
            </span>
            <div className="ai-card-title">{t(`can${c.n}T`)}</div>
            <div className="ai-card-text">{t(`can${c.n}D`)}</div>
          </div>
        ))}
      </div>

      {/* Examples */}
      {enabled && (
        <>
          <H2 sub={t("examplesSub")}>{t("examplesTitle")}</H2>
          <div className="ai-examples">
            {EXAMPLES.map((n) => t(`ex${n}`)).map((q) => (
              <AskAssistant key={q} question={q} className="ai-example">
                <span aria-hidden="true" className="ai-example-mark">
                  “
                </span>
                {q}
              </AskAssistant>
            ))}
          </div>
        </>
      )}

      {/* Limits */}
      <H2 sub={t("cannotSub")}>{t("cannotTitle")}</H2>
      <div className="ai-limits">
        {CANNOT.map((n) => (
          <div key={n} className="ai-limit">
            <span className="ai-limit-icon" aria-hidden="true">
              <Icon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M5.6 5.6l12.8 12.8" size={17} />
            </span>
            <div>
              <div className="ai-card-title">{t(`no${n}T`)}</div>
              <div className="ai-card-text">{t(`no${n}D`)}</div>
            </div>
          </div>
        ))}
      </div>

      {/* How it works */}
      <H2>{t("howTitle")}</H2>
      <ol className="ai-steps">
        {STEPS.map((n) => (
          <li key={n} className="ai-step">
            <span className="ai-step-n">{n}</span>
            <div className="ai-card-title">{t(`step${n}T`)}</div>
            <div className="ai-card-text">{t(`step${n}D`)}</div>
          </li>
        ))}
      </ol>

      {/* Data */}
      <H2>{t("dataTitle")}</H2>
      <div className="ai-data">
        <span className="ai-card-icon">
          <Icon d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z M9 12l2 2 4-4" />
        </span>
        <div className="ai-card-text" style={{ fontSize: 13.5 }}>
          <p style={{ margin: 0 }}>{rich(t("data1"))}</p>
          <p style={{ margin: "10px 0 0" }}>{rich(t("data2", { days: retentionDays }))}</p>
          <p style={{ margin: "10px 0 0" }}>
            {t("data3")}{" "}
            <Link href="/confidentialite#assistant" style={{ color: "var(--gold-dark)", fontWeight: 700 }}>
              {t("privacyLink")}
            </Link>
          </p>
        </div>
      </div>

      {/* FAQ — plain <details>, readable without JavaScript and by crawlers. */}
      <H2>{t("faqTitle")}</H2>
      <div className="ai-faq">
        {FAQ.map(([q, a]) => (
          <details key={q} className="ai-faq-item">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>

      {/* Credit */}
      <section className="ai-credit">
        <div>
          <div className="ai-credit-kicker">{t("creditKicker")}</div>
          <div className="serif ai-credit-name">Wise Code</div>
          <p className="ai-credit-text">{t("creditText")}</p>
        </div>
        <a href="https://wisecode.tn" title={t("creditLinkTitle")} target="_blank" rel="noopener" className="btn-on-dark ai-btn">
          {t("creditLink")} ↗
        </a>
      </section>
    </PageShell>
  )
}
