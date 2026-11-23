import { NextResponse } from "next/server"
import { readBody, rejectCrossSite, upstreamSignal } from "@/lib/bff"

/** Relay for the anonymous audience beacons (lib/track.js) to the API. The
 *  visitor's address and browser are passed on for the API to derive the
 *  region and the day's anonymous visitor code — it stores neither. */
const BASE = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001").replace(/\/$/, "")

export async function POST(req) {
  const blocked = rejectCrossSite(req)
  if (blocked) return blocked
  const { text, error } = await readBody(req, 16 * 1024)
  if (error) return error
  const fwd = req.headers.get("x-forwarded-for") || ""
  const ua = req.headers.get("user-agent") || ""
  try {
    await fetch(`${BASE}/public/analytics/events`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(fwd ? { "x-forwarded-for": fwd } : {}), ...(ua ? { "user-agent": ua } : {}) },
      body: text || "{}",
      cache: "no-store",
      signal: upstreamSignal(),
    })
  } catch {}
  // The page never waits on, or hears about, measurement.
  return new NextResponse(null, { status: 204 })
}
