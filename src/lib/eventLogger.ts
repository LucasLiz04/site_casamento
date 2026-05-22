const eventLogApiUrl =
  import.meta.env.VITE_EVENT_LOG_API_URL ??
  "/api/event-logs";

const visitorStorageKey = "site-casamento-visitor-id";

export type SiteEventName =
  | "gift_list_opened"
  | "pix_code_copied"
  | "pix_key_copied"
  | "pix_opened";

export type SiteEventSource =
  | "gifts_section"
  | "pix_page";

type SiteEventPayload = {
  eventName: SiteEventName;
  source: SiteEventSource;
  targetName: string;
  metadata?: Record<string, unknown>;
};

let cachedVisitorId = "";

export function trackSiteEvent(event: SiteEventPayload) {
  void sendSiteEvent(event).catch((error) => {
    if (import.meta.env.DEV) {
      console.error("[site-event]", error);
    }
  });
}

async function sendSiteEvent(event: SiteEventPayload) {
  if (typeof window === "undefined") {
    return;
  }

  const response = await fetch(eventLogApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      eventName: event.eventName,
      source: event.source,
      targetName: event.targetName,
      pagePath: `${window.location.pathname}${window.location.search}`,
      visitorId: getVisitorId(),
      metadata: event.metadata ?? {},
    }),
    keepalive: true,
  });

  if (!response.ok) {
    throw new Error(`Falha ao registrar evento: ${response.status}`);
  }
}

function getVisitorId() {
  if (cachedVisitorId) {
    return cachedVisitorId;
  }

  try {
    const existingId = window.localStorage.getItem(visitorStorageKey);
    if (existingId) {
      cachedVisitorId = existingId;
      return existingId;
    }

    const nextId = createVisitorId();
    window.localStorage.setItem(visitorStorageKey, nextId);
    cachedVisitorId = nextId;
    return nextId;
  } catch {
    cachedVisitorId = createVisitorId();
    return cachedVisitorId;
  }
}

function createVisitorId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  const randomChunk = () =>
    Math.floor((1 + Math.random()) * 0x10000)
      .toString(16)
      .slice(1);

  return `${randomChunk()}${randomChunk()}-${randomChunk()}-4${randomChunk().slice(1)}-a${randomChunk().slice(1)}-${randomChunk()}${randomChunk()}${randomChunk()}`;
}
