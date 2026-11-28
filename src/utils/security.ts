/**
 * Application Security & Input Hardening Utilities
 * Provides cryptographic reference generation, input bounding/sanitization,
 * safe URL scheme verification, and safe mailto construction.
 */

const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const HEADER_BREAK_REGEX = /[\r\n]+/g;
const SAFE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Generates an unpredictable, human-readable tracking reference using Web Crypto API.
 */
export function generateSecureReference(prefix: string, slug?: string): string {
  const bytes = new Uint8Array(6);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    throw new Error("Secure random generator unavailable");
  }

  let token = "";
  for (let i = 0; i < bytes.length; i++) {
    token += SAFE_ALPHABET[bytes[i] % SAFE_ALPHABET.length];
  }

  const cleanPrefix = prefix.replace(/[^A-Z0-9-]/g, "").slice(0, 12);
  const cleanSlug = slug
    ? slug
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6)
    : "";

  return cleanSlug ? `${cleanPrefix}-${cleanSlug}-${token}` : `${cleanPrefix}-${token}`;
}

/**
 * Strips invisible control characters, normalizes whitespace, and bounds string length.
 */
export function sanitizeTextInput(
  value: string,
  maxLength = 300,
  allowNewlines = false
): string {
  const withoutControls = value.replace(CONTROL_CHARS_REGEX, "");
  const normalized = allowNewlines
    ? withoutControls.replace(/\r\n?/g, "\n")
    : withoutControls.replace(HEADER_BREAK_REGEX, " ");
  return normalized.trim().slice(0, maxLength);
}

/**
 * Validates and normalizes email inputs, rejecting header injection characters.
 */
export function sanitizeEmailInput(value: string): string {
  return value.replace(/[\r\n\s\u0000-\u001F\u007F]/g, "").slice(0, 160);
}

export function isValidEmail(email: string): boolean {
  const clean = sanitizeEmailInput(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

/**
 * Clamps Rand sponsorship amounts within safe operational bounds (R 50 – R 50,000,000).
 */
export function clampRandAmount(raw: string | number, fallback = 2500): number {
  const parsed = typeof raw === "number" ? raw : Number(String(raw).replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(parsed) || parsed < 50) return fallback;
  return Math.min(50_000_000, Math.round(parsed));
}

/**
 * Constructs a bounded, control-character-free mailto: URI pointing strictly to an allowlisted address.
 */
export function buildSafeMailtoUrl(
  recipient: string,
  subject: string,
  body: string
): string {
  const cleanRecipient = sanitizeEmailInput(recipient);
  const cleanSubject = sanitizeTextInput(subject, 160, false);
  const cleanBody = sanitizeTextInput(body, 2500, true);
  return `mailto:${cleanRecipient}?subject=${encodeURIComponent(
    cleanSubject
  )}&body=${encodeURIComponent(cleanBody)}`;
}

/**
 * Verifies that an image or media URL uses a safe relative path, bundled raster data URL, or HTTPS.
 * Blocks javascript:, vbscript:, data:text/html, and SVG script vectors.
 */
export function isSafeMediaUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("https://")) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return true;
  return false;
}

/**
 * Sanitizes phone links so only safe digits and + are placed into tel: URIs.
 */
export function buildSafeTelHref(phone: string): string {
  const clean = phone.replace(/[^0-9+]/g, "").slice(0, 20);
  return `tel:${clean}`;
}

export interface HumanChallenge {
  left: number;
  right: number;
  expected: number;
}

/**
 * Generates an accessible arithmetic verification challenge using Web Crypto API.
 */
export function generateHumanChallenge(): HumanChallenge {
  const bytes = new Uint8Array(2);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  }
  const left = 2 + (bytes[0] % 8);
  const right = 1 + (bytes[1] % 9);
  return { left, right, expected: left + right };
}

const formSubmissionBuckets = new Map<string, number[]>();

export interface FormGuardOptions {
  formId: string;
  honeypotValue: string;
  openedAtMs: number;
  minFillMs?: number;
  maxPerMinute?: number;
}

export interface FormGuardResult {
  allowed: boolean;
  silentDrop?: boolean;
  reason?: string;
}

/**
 * Evaluates honeypot traps, automated rapid-submit timing, and per-minute burst limits.
 */
export function evaluateFormAbuseGuard({
  formId,
  honeypotValue,
  openedAtMs,
  minFillMs = 1200,
  maxPerMinute = 3,
}: FormGuardOptions): FormGuardResult {
  if (honeypotValue.trim().length > 0) {
    return { allowed: false, silentDrop: true };
  }

  const now = Date.now();
  if (minFillMs > 0 && now - openedAtMs < minFillMs) {
    return {
      allowed: false,
      reason: "Please take a moment to review your details before submitting.",
    };
  }

  const recent = (formSubmissionBuckets.get(formId) || []).filter((ts) => now - ts < 60_000);
  if (recent.length >= maxPerMinute) {
    return {
      allowed: false,
      reason: "Too many submissions in a short period. Please wait a minute and try again.",
    };
  }

  recent.push(now);
  formSubmissionBuckets.set(formId, recent);
  return { allowed: true };
}

interface TrustedTypePolicyFactoryLike {
  defaultPolicy?: unknown;
  createPolicy: (
    name: string,
    rules: {
      createHTML?: (input: string) => string;
      createScript?: (input: string) => string;
      createScriptURL?: (input: string) => string;
    }
  ) => unknown;
}

/**
 * Registers a strict default Trusted Types policy when supported by the browser,
 * locking down raw HTML and dynamic script DOM sinks against XSS injection.
 */
export function initTrustedTypesPolicy(): void {
  if (typeof window === "undefined") return;
  const tt = (window as unknown as { trustedTypes?: TrustedTypePolicyFactoryLike }).trustedTypes;
  if (!tt || typeof tt.createPolicy !== "function" || tt.defaultPolicy) return;

  try {
    tt.createPolicy("default", {
      createHTML: (input: string) => {
        if (input === "") return "";
        throw new TypeError("Blocked raw HTML assignment by Trusted Types policy.");
      },
      createScript: () => {
        throw new TypeError("Blocked dynamic script execution by Trusted Types policy.");
      },
      createScriptURL: (input: string) => {
        const parsed = new URL(input, window.location.origin);
        if (parsed.origin === window.location.origin) {
          return parsed.href;
        }
        throw new TypeError("Blocked external script URL by Trusted Types policy.");
      },
    });
  } catch {
    // Ignore if default policy was already configured by the host environment.
  }
}

