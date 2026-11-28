# Security Summary

**Reviewed Files:** `vercel.json`, `index.html`, `package.json`, `public/.well-known/security.txt`, `src/main.tsx`, `src/utils/security.ts`, `src/components/HeritageImage.tsx`, `src/components/EftBankingModal.tsx`, `src/components/ConfidentialHelpModal.tsx`, `src/components/BecomePartnerModal.tsx`, `src/pages/ContactPage.tsx`, `src/pages/SupportPage.tsx`, `src/pages/FundUsPage.tsx`, `src/components/CSIImpactSimulator.tsx`, `src/components/QuickExitButton.tsx`

## Issues Resolved

**Total issues resolved:** 8

| Issue | Severity | File(s) | Fix Applied |
| :--- | :--- | :--- | :--- |
| Missing browser security headers, CSP & cross-origin isolation | High | `vercel.json`, `index.html` | Added strict `Content-Security-Policy` both as a `<meta http-equiv="Content-Security-Policy">` tag in `index.html` and as an HTTP response header in `vercel.json`, alongside `Strict-Transport-Security`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: credentialless`, and `Cross-Origin-Resource-Policy: same-origin`. |
| Missing Trusted Types DOM sink lockdown | High | `src/utils/security.ts`, `src/main.tsx`, `vercel.json` | Registered a strict default Trusted Types policy via `initTrustedTypesPolicy()` before React mounts (`src/main.tsx`) and enforced `require-trusted-types-for 'script'; trusted-types default;` in production headers (`vercel.json`). |
| Automated form spam & rapid-submission abuse | Medium | `src/utils/security.ts`, `src/pages/ContactPage.tsx`, `src/components/BecomePartnerModal.tsx`, `src/components/EftBankingModal.tsx`, `src/components/ConfidentialHelpModal.tsx`, `src/pages/SupportPage.tsx` | Added hidden off-screen honeypot fields, submission timing & burst rate limiting via `evaluateFormAbuseGuard()`, and Web Crypto arithmetic human verification challenges (`generateHumanChallenge()`) on public non-emergency forms while keeping emergency survivor intake friction-free. |
| Predictable tracking reference codes (`Math.random()`) | Medium | `src/utils/security.ts`, `src/components/EftBankingModal.tsx`, `src/components/ConfidentialHelpModal.tsx`, `src/components/BecomePartnerModal.tsx`, `src/pages/ContactPage.tsx`, `src/pages/SupportPage.tsx` | Replaced weak pseudo-random tracking numbers with `generateSecureReference()` backed by `window.crypto.getRandomValues()`. |
| Unbounded form inputs & unvalidated email/mailto interpolation | Medium | `src/utils/security.ts`, `src/components/EftBankingModal.tsx`, `src/components/ConfidentialHelpModal.tsx`, `src/components/BecomePartnerModal.tsx`, `src/pages/ContactPage.tsx`, `src/pages/SupportPage.tsx` | Added `sanitizeTextInput()`, `sanitizeEmailInput()`, `isValidEmail()`, `buildSafeMailtoUrl()`, `buildSafeTelHref()`, explicit `maxLength` attributes, and visible form error alerts to strip invisible control characters and block CRLF header breaks. |
| Unclamped Rand sponsorship amount inputs | Low | `src/pages/FundUsPage.tsx`, `src/components/EftBankingModal.tsx` | Enforced numeric bounds (`R 50` to `R 50,000,000`) via `clampRandAmount()` and `min`/`max` input attributes before passing amounts to Capitec EFT modals or mailto links. |
| Shared-device survivor privacy & unvalidated image URLs | Medium | `src/components/ConfidentialHelpModal.tsx`, `src/pages/SupportPage.tsx`, `src/components/HeritageImage.tsx` | Disabled browser autofill (`autoComplete="off"`) on confidential survivor forms, wiped form state immediately before `Quick Exit` redirects, and added `isSafeMediaUrl()` checks on rendered images to reject unsafe schemes. |
| Missing responsible vulnerability disclosure endpoint | Low | `public/.well-known/security.txt`, `vercel.json` | Published an RFC 9116 `/.well-known/security.txt` disclosure policy pointing to `info@royalsisterhood.co.za` with proper plain-text caching headers. |

## Safeguards Verified

| Check | Outcome | Evidence |
| :--- | :--- | :--- |
| Production dependency vulnerabilities | Passed | `npm audit --omit=dev` reported `0 vulnerabilities`. |
| Unsafe HTML / script execution sinks | Passed | Full scan found zero uses of `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, or `window.open`. |
| Client secret exposure | Passed | No private API keys, credentials, or tokens exist anywhere inside `src/`, `index.html`, or `vercel.json`. |
| Interactive 3D & Rand simulator bounds | Passed | `CSIImpactSimulator.tsx` slider is hard-bounded to `350`–`100,000` ZAR with preset buttons. |

---

## PoC Verification

### 1. Full Cross-Origin Isolation & Strict Content Security Policy (`index.html`, `vercel.json`)
- **Scenario:** An attacker attempts to inject an inline `<script>` tag, load cross-origin scripts, embed the site inside an unauthorized third-party frame, or read cross-origin process memory via Spectre-class side channels.
- **Verification Trace:**
  1. `index.html` declares `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; ...">` enforcing `script-src 'self'` across every deployment and browser environment.
  2. `vercel.json` serves `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: credentialless`, and `Cross-Origin-Resource-Policy: same-origin` together with `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy`.

### 2. Trusted Types DOM Sink Lockdown (`src/utils/security.ts`, `src/main.tsx`, `vercel.json`)
- **Scenario:** Malicious code attempts to pass an unvalidated HTML string into `element.innerHTML` or load a dynamic third-party script URL into a `<script>` element.
- **Verification Trace:**
  1. `initTrustedTypesPolicy()` runs in `src/main.tsx` prior to `createRoot()`, registering a `'default'` Trusted Types policy.
  2. Non-empty strings passed to `createHTML`, any input passed to `createScript`, or any non-same-origin URL passed to `createScriptURL` throw a `TypeError`.
  3. Production headers in `vercel.json` enforce `require-trusted-types-for 'script'; trusted-types default;`.

### 3. Bot, Spam & Abuse Prevention (`src/utils/security.ts`, Forms & Modals)
- **Scenario:** An automated scraper or spam bot fills every input (including hidden fields), attempts rapid-fire form submissions in under one second, or bypasses human verification.
- **Verification Trace:**
  1. `ContactPage.tsx`, `BecomePartnerModal.tsx`, `EftBankingModal.tsx`, `ConfidentialHelpModal.tsx`, and `SupportPage.tsx` embed off-screen `aria-hidden="true"` `tabIndex={-1}` honeypot inputs; any populated honeypot triggers `silentDrop: true` in `evaluateFormAbuseGuard()`.
  2. `evaluateFormAbuseGuard()` rejects robotic instant submissions (`< 1200ms` on inquiry/partner forms) and enforces per-minute rate limits (`3`–`6` requests per 60s).
  3. `ContactPage.tsx` and `BecomePartnerModal.tsx` require solving a fresh Web Crypto arithmetic prompt (`generateHumanChallenge()`), while `SupportPage.tsx` and `ConfidentialHelpModal.tsx` omit timing/math friction for GBV survivors in distress.

### 4. Cryptographic References, Input Sanitization & Amount Clamping (`src/utils/security.ts`, `FundUsPage.tsx`, `EftBankingModal.tsx`)
- **Scenario:** An attacker guesses sequential tracking codes, injects CRLF sequences into `mailto:` parameters, or submits negative/overflow Rand amounts.
- **Verification Trace:**
  1. All 5 forms invoke `generateSecureReference()` backed by `window.crypto.getRandomValues()`.
  2. `sanitizeTextInput()`, `sanitizeEmailInput()`, `isValidEmail()`, `buildSafeMailtoUrl()`, and `clampRandAmount()` (`50`–`50,000,000` ZAR) neutralize malformed inputs across every form and EFT workflow.

### 5. Responsible Disclosure Policy & Survivor Safety (`public/.well-known/security.txt`, `SupportPage.tsx`, `ConfidentialHelpModal.tsx`, `HeritageImage.tsx`)
- **Scenario:** An ethical security researcher seeks a reporting contact, or a GBV survivor exits on a shared device.
- **Verification Trace:**
  1. `GET /.well-known/security.txt` serves an RFC 9116 policy directing reports to `mailto:info@royalsisterhood.co.za`.
  2. Confidential survivor forms enforce `autoComplete="off"`, wipe form state before `Quick Exit` redirects to Google, and `HeritageImage.tsx` validates `src` URLs via `isSafeMediaUrl()`.
