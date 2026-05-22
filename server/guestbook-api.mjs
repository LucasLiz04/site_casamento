import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import tls from "node:tls";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

loadEnvFile(path.join(__dirname, ".env"));
loadEnvFile(path.join(process.cwd(), ".env.guestbook"));

const config = {
  apiPort: Number(process.env.GUESTBOOK_API_PORT ?? 8787),
  apiHost: process.env.GUESTBOOK_API_HOST ?? "127.0.0.1",
  basePath: normalizeBasePath(process.env.GUESTBOOK_BASE_PATH ?? "/casamento/"),
  publicSiteOrigin: normalizeOrigin(process.env.PUBLIC_SITE_ORIGIN ?? "https://rafaela.lucasliz.com.br"),
  allowedOrigins: splitList(process.env.GUESTBOOK_ALLOWED_ORIGINS),
  smtpHost: process.env.GUESTBOOK_SMTP_HOST ?? "",
  smtpPort: Number(process.env.GUESTBOOK_SMTP_PORT ?? 465),
  smtpUser: process.env.GUESTBOOK_SMTP_USER ?? "",
  smtpPass: process.env.GUESTBOOK_SMTP_PASS ?? "",
  smtpFrom: process.env.GUESTBOOK_SMTP_FROM ?? "",
  smtpTo: splitList(process.env.GUESTBOOK_SMTP_TO),
  eventLogPostgrestUrl: process.env.EVENT_LOG_POSTGREST_URL ?? "",
  eventLogPostgrestAuthToken: process.env.EVENT_LOG_POSTGREST_AUTH_TOKEN ?? "",
};

const distDir = path.join(process.cwd(), "dist");
const hasDist = fs.existsSync(distDir);

assertConfig(config);

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

    if (req.method === "OPTIONS") {
      writeCorsHeaders(req, res);
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === "POST" && requestUrl.pathname === "/api/guestbook") {
      const body = await readJsonBody(req);
      const name = normalizeText(body?.name, 120);
      const message = normalizeText(body?.message, 3000);

      if (!name || !message) {
        writeCorsHeaders(req, res);
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: "Nome e mensagem são obrigatórios." }));
        return;
      }

      await sendGuestbookEmail({
        name,
        message,
        submittedAt: new Date(),
        remoteAddress: req.socket.remoteAddress ?? "desconhecido",
        userAgent: req.headers["user-agent"] ?? "não informado",
      });

      writeCorsHeaders(req, res);
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.method === "POST" && requestUrl.pathname === "/api/event-logs") {
      const payload = normalizeEventLogPayload(await readJsonBody(req));
      await forwardEventLog(payload, req);

      writeCorsHeaders(req, res);
      res.writeHead(202, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (hasDist && (req.method === "GET" || req.method === "HEAD")) {
      const served = serveStaticAsset(requestUrl, req, res);
      if (served) {
        return;
      }
    }

    writeCorsHeaders(req, res);
    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Not found" }));
  } catch (error) {
    console.error("[guestbook-api]", error);
    writeCorsHeaders(req, res);
    const statusCode = isHttpError(error) ? error.statusCode : 500;
    res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: statusCode === 500 ? "Falha ao enviar a mensagem." : error.message }));
  }
});

server.listen(config.apiPort, config.apiHost, () => {
  console.log(`[guestbook-api] listening on http://${config.apiHost}:${config.apiPort}`);
});

function serveStaticAsset(requestUrl, req, res) {
  const pathname = requestUrl.pathname;

  if (!pathname.startsWith(config.basePath)) {
    return false;
  }

  const relativePath = pathname.slice(config.basePath.length).replace(/^\/+/, "");
  if (!relativePath) {
    return serveIndexHtml(requestUrl, req, res);
  }

  const candidatePath = path.resolve(distDir, relativePath);
  if (!candidatePath.startsWith(distDir)) {
    throw createHttpError(403, "Acesso negado.");
  }

  if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
    return serveFile(candidatePath, req, res);
  }

  if (!relativePath.includes(".")) {
    return serveIndexHtml(requestUrl, req, res);
  }

  return false;
}

function serveIndexHtml(requestUrl, req, res) {
  const html = renderIndexHtml(requestUrl);
  const fileBuffer = Buffer.from(html, "utf8");

  return sendResponse(fileBuffer, req, res, "text/html; charset=utf-8", "no-cache");
}

function serveFile(filePath, req, res, contentType = getContentType(filePath)) {
  const fileBuffer = fs.readFileSync(filePath);
  const cacheControl = filePath.endsWith(".html") ? "no-cache" : "public, max-age=31536000, immutable";

  return sendResponse(fileBuffer, req, res, contentType, cacheControl);
}

function sendResponse(fileBuffer, req, res, contentType, cacheControl) {
  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": fileBuffer.byteLength,
    ETag: createEtag(fileBuffer),
    "Cache-Control": cacheControl,
  });

  res.end(req.method === "HEAD" ? undefined : fileBuffer);
  return true;
}

function renderIndexHtml(requestUrl) {
  const indexHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  const imageUrl = `${config.publicSiteOrigin}${config.basePath}images/og-casamento-v2.jpg`;
  const values = {
    "og:type": "website",
    "og:url": getOpenGraphUrl(requestUrl),
    "og:title": "Casamento de Lucas e Rafaela",
    "og:description": "Contamos com a sua presença neste momento especial!",
    "og:image": imageUrl,
    "og:image:secure_url": imageUrl,
    "og:image:type": "image/jpeg",
    "og:image:width": "1200",
    "og:image:height": "630",
  };

  return Object.entries(values).reduce(
    (html, [property, content]) => setMetaPropertyContent(html, property, content),
    indexHtml,
  );
}

function getOpenGraphUrl(requestUrl) {
  const invitationPathPrefix = `${config.basePath}convite/`;

  if (
    requestUrl.pathname.startsWith(invitationPathPrefix) &&
    requestUrl.pathname.length > invitationPathPrefix.length
  ) {
    return `${config.publicSiteOrigin}${requestUrl.pathname}`;
  }

  return `${config.publicSiteOrigin}${config.basePath}`;
}

function setMetaPropertyContent(html, property, content) {
  const escapedContent = escapeHtmlAttribute(content);
  const metaPattern = new RegExp(
    `<meta\\s+property=["']${escapeRegExp(property)}["']\\s+content=["'][^"']*["']\\s*/?>`,
  );
  const metaTag = `<meta property="${property}" content="${escapedContent}" />`;

  if (metaPattern.test(html)) {
    return html.replace(metaPattern, metaTag);
  }

  return html.replace("</head>", `    ${metaTag}\n  </head>`);
}

function escapeHtmlAttribute(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getContentType(filePath) {
  const extension = path.extname(filePath).toLowerCase();

  switch (extension) {
    case ".html":
      return "text/html; charset=utf-8";
    case ".css":
      return "text/css; charset=utf-8";
    case ".js":
      return "application/javascript; charset=utf-8";
    case ".json":
      return "application/json; charset=utf-8";
    case ".svg":
      return "image/svg+xml";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".webp":
      return "image/webp";
    case ".woff":
      return "font/woff";
    case ".woff2":
      return "font/woff2";
    case ".ico":
      return "image/x-icon";
    default:
      return "application/octet-stream";
  }
}

function createEtag(fileBuffer) {
  return `"${crypto.createHash("sha1").update(fileBuffer).digest("hex")}"`;
}

async function sendGuestbookEmail({ name, message, submittedAt, remoteAddress, userAgent }) {
  const smtp = await createSmtpConnection({
    host: config.smtpHost,
    port: config.smtpPort,
    user: config.smtpUser,
    pass: config.smtpPass,
  });

  try {
    const subject = `Livro de Visitas: nova mensagem de ${name}`;
    const plainTextBody = [
      "Nova mensagem no Livro de Visitas",
      "",
      `Nome: ${name}`,
      `Data: ${submittedAt.toLocaleString("pt-BR", { timeZone: "America/Campo_Grande" })}`,
      `IP: ${remoteAddress}`,
      `User-Agent: ${userAgent}`,
      "",
      "Mensagem:",
      message,
    ].join("\n");

    const headers = [
      `From: ${formatAddress("Livro de Visitas", config.smtpFrom)}`,
      `To: ${config.smtpTo.join(", ")}`,
      `Subject: ${encodeMimeHeader(subject)}`,
      `Date: ${submittedAt.toUTCString()}`,
      "MIME-Version: 1.0",
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
    ];

    await smtp.command(`MAIL FROM:<${config.smtpFrom}>`, [250]);

    for (const recipient of config.smtpTo) {
      await smtp.command(`RCPT TO:<${recipient}>`, [250, 251]);
    }

    await smtp.command("DATA", [354]);

    const payload = `${headers.join("\r\n")}\r\n\r\n${toBase64Lines(plainTextBody)}\r\n.`;
    await smtp.command(payload, [250]);
    await smtp.command("QUIT", [221]);
  } finally {
    smtp.close();
  }
}

function normalizeEventLogPayload(body) {
  const eventName = normalizeText(body?.eventName, 80);
  const source = normalizeText(body?.source, 80);
  const targetName = normalizeText(body?.targetName, 120);
  const pagePath = normalizeText(body?.pagePath, 300);
  const visitorId = normalizeUuid(body?.visitorId);
  const metadata = normalizeMetadata(body?.metadata);

  if (!eventName || !source || !targetName || !pagePath || !visitorId) {
    throw createHttpError(400, "Payload de evento inválido.");
  }

  return {
    event_name: eventName,
    source,
    target_name: targetName,
    page_path: pagePath,
    visitor_id: visitorId,
    metadata,
  };
}

async function forwardEventLog(payload, req) {
  if (!config.eventLogPostgrestUrl) {
    throw createHttpError(503, "EVENT_LOG_POSTGREST_URL não configurada.");
  }

  const headers = {
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };

  const userAgent = getSingleHeader(req.headers["user-agent"]);
  const referer = getSingleHeader(req.headers.referer);
  const origin = getSingleHeader(req.headers.origin);
  const forwardedFor = buildForwardedForHeader(req);
  const remoteAddress = normalizeRemoteAddress(req.socket.remoteAddress);

  if (userAgent) {
    headers["User-Agent"] = userAgent;
  }

  if (referer) {
    headers.Referer = referer;
  }

  if (origin) {
    headers.Origin = origin;
  }

  if (forwardedFor) {
    headers["X-Forwarded-For"] = forwardedFor;
  }

  if (remoteAddress) {
    headers["X-Real-IP"] = remoteAddress;
  }

  if (config.eventLogPostgrestAuthToken) {
    headers.Authorization = `Bearer ${config.eventLogPostgrestAuthToken}`;
  }

  const response = await fetch(config.eventLogPostgrestUrl, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("[event-log] postgrest error", response.status, errorText);
    throw createHttpError(502, "Não foi possível registrar o evento.");
  }
}

function createSmtpConnection({ host, port, user, pass }) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      {
        host,
        port,
        servername: host,
        minVersion: "TLSv1.2",
      },
      async () => {
        try {
          const smtp = createSmtpClient(socket);
          await smtp.readResponse([220]);
          await smtp.command(`EHLO ${host}`, [250]);
          await smtp.command("AUTH LOGIN", [334]);
          await smtp.command(Buffer.from(user, "utf8").toString("base64"), [334]);
          await smtp.command(Buffer.from(pass, "utf8").toString("base64"), [235]);
          resolve(smtp);
        } catch (error) {
          socket.destroy();
          reject(error);
        }
      }
    );

    socket.on("error", reject);
  });
}

function createSmtpClient(socket) {
  let buffer = "";
  let responseLines = [];
  let waiter = null;

  socket.setEncoding("utf8");
  socket.on("data", (chunk) => {
    buffer += chunk;
    processBuffer();
  });

  function processBuffer() {
    while (buffer.includes("\r\n")) {
      const lineBreakIndex = buffer.indexOf("\r\n");
      const line = buffer.slice(0, lineBreakIndex);
      buffer = buffer.slice(lineBreakIndex + 2);

      if (!line) {
        continue;
      }

      responseLines.push(line);
      if (/^\d{3} /.test(line) && waiter) {
        const pendingWaiter = waiter;
        waiter = null;
        const completedResponse = responseLines;
        responseLines = [];
        pendingWaiter.resolve(completedResponse);
      }
    }
  }

  async function readResponse(expectedCodes) {
    if (responseLines.length > 0 && /^\d{3} /.test(responseLines.at(-1))) {
      const completedResponse = responseLines;
      responseLines = [];
      ensureExpectedCode(completedResponse, expectedCodes);
      return completedResponse;
    }

    const response = await new Promise((resolve, reject) => {
      waiter = { resolve, reject };
      socket.once("error", reject);
    });

    ensureExpectedCode(response, expectedCodes);
    return response;
  }

  async function command(commandText, expectedCodes) {
    socket.write(`${commandText}\r\n`);
    return readResponse(expectedCodes);
  }

  function close() {
    if (!socket.destroyed) {
      socket.end();
    }
  }

  return { readResponse, command, close };
}

function ensureExpectedCode(responseLines, expectedCodes) {
  const statusCode = Number(responseLines[responseLines.length - 1].slice(0, 3));
  if (!expectedCodes.includes(statusCode)) {
    throw createHttpError(502, `SMTP retornou ${statusCode}: ${responseLines.join(" | ")}`);
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let rawBody = "";

    req.on("data", (chunk) => {
      rawBody += chunk;
      if (rawBody.length > 20_000) {
        reject(createHttpError(413, "Payload muito grande."));
        req.destroy();
      }
    });

    req.on("end", () => {
      if (!rawBody) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(rawBody));
      } catch {
        reject(createHttpError(400, "JSON inválido."));
      }
    });

    req.on("error", reject);
  });
}

function writeCorsHeaders(req, res) {
  const origin = req.headers.origin;
  if (!origin) {
    return;
  }

  const isAllowed =
    config.allowedOrigins.length === 0 ||
    config.allowedOrigins.includes(origin);

  if (!isAllowed) {
    return;
  }

  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function normalizeText(value, maxLength) {
  if (typeof value !== "string") {
    return "";
  }

  const normalized = value.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return "";
  }

  return normalized.slice(0, maxLength);
}

function normalizeUuid(value) {
  if (typeof value !== "string") {
    return "";
  }

  const normalized = value.trim().toLowerCase();
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(normalized)
    ? normalized
    : "";
}

function normalizeMetadata(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return {};
  }
}

function splitList(value) {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeBasePath(value) {
  const trimmed = value.trim();
  if (!trimmed || trimmed === "/") {
    return "/";
  }

  return `/${trimmed.replace(/^\/+|\/+$/g, "")}/`;
}

function normalizeOrigin(value) {
  const trimmed = value.trim().replace(/\/+$/g, "");
  return trimmed || "https://rafaela.lucasliz.com.br";
}

function getSingleHeader(value) {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return typeof value === "string" ? value : "";
}

function buildForwardedForHeader(req) {
  const existingHeader = getSingleHeader(req.headers["x-forwarded-for"]);
  const remoteAddress = normalizeRemoteAddress(req.socket.remoteAddress);

  return [existingHeader, remoteAddress].filter(Boolean).join(", ");
}

function normalizeRemoteAddress(value) {
  if (!value) {
    return "";
  }

  return value.replace(/^::ffff:/, "");
}

function formatAddress(name, email) {
  return `${encodeMimeHeader(name)} <${email}>`;
}

function encodeMimeHeader(value) {
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function toBase64Lines(value) {
  return Buffer.from(value, "utf8")
    .toString("base64")
    .match(/.{1,76}/g)
    ?.join("\r\n") ?? "";
}

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const fileContent = fs.readFileSync(filePath, "utf8");
  for (const line of fileContent.split(/\r?\n/)) {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmedLine.indexOf("=");
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmedLine.slice(0, separatorIndex).trim();
    let value = trimmedLine.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function assertConfig(runtimeConfig) {
  const requiredEntries = [
    ["GUESTBOOK_SMTP_HOST", runtimeConfig.smtpHost],
    ["GUESTBOOK_SMTP_PORT", String(runtimeConfig.smtpPort)],
    ["GUESTBOOK_SMTP_USER", runtimeConfig.smtpUser],
    ["GUESTBOOK_SMTP_PASS", runtimeConfig.smtpPass],
    ["GUESTBOOK_SMTP_FROM", runtimeConfig.smtpFrom],
  ];

  for (const [key, value] of requiredEntries) {
    if (!value) {
      throw new Error(`Missing required env: ${key}`);
    }
  }

  if (runtimeConfig.smtpTo.length === 0) {
    throw new Error("Missing required env: GUESTBOOK_SMTP_TO");
  }
}

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function isHttpError(value) {
  return value instanceof Error && typeof value.statusCode === "number";
}
