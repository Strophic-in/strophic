import { createHash } from "node:crypto";
import type { AppConfig } from "../env";

export interface MetaLeadEvent {
  /** Same id the browser passes to fbq so Meta dedupes pixel + API into one Lead. */
  eventId: string;
  email: string;
  name?: string;
  fbp?: string;
  fbc?: string;
  ip?: string | null;
  userAgent?: string | null;
  sourceUrl?: string | null;
}

const GRAPH_VERSION = "v21.0";

/** Meta requires identifiers lowercased, trimmed and SHA-256 hashed. */
function hash(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

/**
 * Sends server-side Lead events to the Meta Conversions API. Complements the
 * browser pixel so conversions still count when an ad blocker stops the pixel.
 * Best-effort and time-boxed: a Meta outage must never fail a contact submission.
 * Inert until META_PIXEL_ID and META_CAPI_TOKEN are both set.
 */
export class MetaService {
  constructor(private readonly deps: { config: AppConfig }) {}

  async sendLead(event: MetaLeadEvent): Promise<void> {
    const { pixelId, capiToken, testEventCode } = this.deps.config.meta;
    if (!pixelId || !capiToken) return;

    const [firstName, ...rest] = (event.name ?? "").trim().split(/\s+/);
    const userData: Record<string, unknown> = { em: [hash(event.email)] };
    if (firstName) userData.fn = [hash(firstName)];
    if (rest.length) userData.ln = [hash(rest.join(" "))];
    if (event.fbp) userData.fbp = event.fbp;
    if (event.fbc) userData.fbc = event.fbc;
    if (event.ip) userData.client_ip_address = event.ip;
    if (event.userAgent) userData.client_user_agent = event.userAgent;

    const body = {
      data: [
        {
          event_name: "Lead",
          event_time: Math.floor(Date.now() / 1000),
          event_id: event.eventId,
          action_source: "website",
          event_source_url: event.sourceUrl ?? this.deps.config.siteUrl,
          user_data: userData,
        },
      ],
      ...(testEventCode ? { test_event_code: testEventCode } : {}),
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(capiToken)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal,
        },
      );
      if (!res.ok) console.error("[meta] conversions api rejected event:", res.status);
    } catch (error) {
      // Never log the URL: it carries the access token.
      console.error("[meta] conversions api request failed:", error instanceof Error ? error.name : "error");
    } finally {
      clearTimeout(timeout);
    }
  }
}
