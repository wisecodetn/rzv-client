// Every namespace in messages/ must speak the three languages with the same
// keys: a key missing in English or Arabic would silently show French.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { localePath, splitLocale, translator, localized } from "../lib/i18n.js"

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "messages")
const files = readdirSync(dir).filter((f) => f.endsWith(".js"))

test("every namespace has the same keys in fr, en and ar", async () => {
  assert.ok(files.length > 0)
  for (const f of files) {
    const ns = (await import(pathToFileURL(path.join(dir, f)).href)).default
    const fr = Object.keys(ns.fr || {})
    for (const l of ["en", "ar"]) {
      const own = new Set(Object.keys(ns[l] || {}))
      const missing = fr.filter((k) => !own.has(k))
      const extra = [...own].filter((k) => !fr.includes(k))
      assert.deepEqual(missing, [], `${f}: missing in ${l}`)
      assert.deepEqual(extra, [], `${f}: only in ${l}`)
    }
  }
})

test("localePath keeps French bare and prefixes the others", () => {
  assert.equal(localePath("fr", "/salons"), "/salons")
  assert.equal(localePath("en", "/salons"), "/en/salons")
  assert.equal(localePath("ar", "/"), "/ar")
  assert.equal(localePath("en", "/?q=x"), "/en?q=x")
  assert.equal(localePath("en", "/en/salons"), "/en/salons", "already prefixed")
  assert.equal(localePath("en", "https://x.y/z"), "https://x.y/z")
  assert.equal(localePath("en", "#top"), "#top")
  assert.equal(localePath("en", "//evil.com"), "//evil.com")
})

test("splitLocale", () => {
  assert.deepEqual(splitLocale("/en/coiffure/tunis"), { locale: "en", path: "/coiffure/tunis" })
  assert.deepEqual(splitLocale("/ar"), { locale: "ar", path: "/" })
  assert.deepEqual(splitLocale("/coiffure"), { locale: "fr", path: "/coiffure" })
  assert.deepEqual(splitLocale("/fr/coiffure"), { locale: "fr", path: "/coiffure" })
})

test("translator falls back to French and fills placeholders", () => {
  const ns = { fr: { a: "Bonjour {n}", b: "Seul" }, en: { a: "Hello {n}" }, ar: {} }
  assert.equal(translator(ns, "en")("a", { n: "Sam" }), "Hello Sam")
  assert.equal(translator(ns, "en")("b"), "Seul")
  assert.equal(translator(ns, "ar")("zz"), "zz")
})

test("localized content falls back field by field", () => {
  const rec = { title: "Titre", excerpt: "Résumé", translations: { en: { title: "Title", excerpt: "  " } } }
  assert.deepEqual(localized(rec, "en", ["title", "excerpt"]).title, "Title")
  assert.equal(localized(rec, "en", ["title", "excerpt"]).excerpt, "Résumé")
  assert.equal(localized(rec, "ar", ["title"]).title, "Titre")
})
