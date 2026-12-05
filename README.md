# Humanity Foundation — website preview

A local, multi-page storytelling website for **Humanity Foundation**, a proposed NGO based in Burdwan, West Bengal, supporting children facing serious illness and their families.

This build is a **design preview**. It is not connected to the Foundation's real operations, does not accept donations and must not be presented as a live NGO service.

## Run the preview

From this folder:

```bash
python3 -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

No build step, database, CMS or server-side code is required. Open `index.html` directly if you prefer, though a local server gives the most reliable results.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home — scroll-driven cinematic hero, horizontal story reel (six panels), mission, values, programmes, impact approach |
| `about.html` | About the Foundation, values, approach and preview timeline |
| `programs.html` | Intended care navigation, nutrition & recovery, and family support programmes |
| `impact.html` | Impact approach and an illustrative gallery built from original artwork |
| `get-involved.html` | Donate, volunteer and partnership pathways |
| `contact.html` | Phone/email contact details and a stylised location preview (no contact form) |
| `donate.html` | Non-transactional donation preview with amount selection and a “no payment” dialog |
| `privacy.html` | Draft privacy policy |
| `terms.html` | Draft terms of use |
| `donation-policy.html` | Draft donation and refund policy framework |
| `404.html` | Not-found page |

## What is intentionally unfinished

- **Contact details are placeholders.** Email uses the reserved `.example` domain; phone and street address are marked “to be confirmed”.
- **No online payments.** The donation page demonstrates amount selection but cannot collect money, card data, UPI IDs or bank details. The preview button only opens a notice dialog.
- **No real beneficiary stories or photographs.** Every illustration is original SVG artwork. No child, family or patient is depicted.
- **No impact numbers.** Impact language describes intended outcomes and reporting principles, not verified results.
- **Legal and registration details are unverified.** The privacy, terms and donation policies are drafts for review.
- **All pages are `noindex, nofollow`.** They also show a visible “Demo preview” bar. Both must be removed or changed before a public launch.

## Project structure

```text
humanity-foundation/
├── index.html
├── about.html
├── programs.html
├── impact.html
├── get-involved.html
├── contact.html
├── donate.html
├── privacy.html
├── terms.html
├── donation-policy.html
├── 404.html
├── README.md
└── assets/
    ├── css/
    │   ├── style.css
    │   └── cinema.css
    ├── js/
    │   ├── main.js
    │   └── cinema.js
    ├── video/
    │   ├── hero-story-desktop.mp4
    │   ├── hero-story-9x16.mp4
    │   ├── hero-poster.webp / .jpg
    │   ├── hero-poster-mobile.webp / .jpg
    │   ├── hero-sun.webp / .jpg
    │   └── hero-sun-mobile.webp / .jpg
    ├── fonts/
    │   ├── fraunces-latin.woff2
    │   ├── fraunces-latin-ext.woff2
    │   ├── manrope-latin.woff2
    │   ├── manrope-latin-ext.woff2
    │   ├── OFL-Fraunces.txt
    │   └── OFL-Manrope.txt
    └── images/
        ├── favicon.svg
        ├── hero-hope.svg
        ├── story-challenge.svg
        ├── story-care.svg
        ├── story-future.svg
        └── community-hands.svg
```

## Design and technical notes

- Static HTML5, modern CSS and vanilla JavaScript only.
- The `Fraunces` and `Manrope` variable fonts are self-hosted in `assets/fonts/` under the SIL Open Font License, so the site works offline and makes no third-party font requests. System serif/sans fallbacks are defined in `assets/css/style.css`.
- The artwork is hand-authored SVG and the hero film is an AI-generated hand-painted illustration; no real child, patient or identifiable face is used.
- The homepage is a scroll-driven reel: vertical scroll scrubs a silent 7.46 s hero film, the final sun frame blends into a golden CTA ("Wipe her tears — with yours."), then a pinned horizontal reel reveals the four story plates and the ways-to-help cards.
- Two silent MP4s are included: a 1280×720 desktop master with a tighter centred crop (subjects fill the frame) and a 720×1280 version derived from that same master with a tracked crop. Both are all-intra H.264 for frame-accurate, jank-free scroll scrubbing, share an identical 7.46 s timeline and end on the same sun frame. No separate mobile source video is used.
- JavaScript handles the mobile menu, scroll progress, hero video scrubbing, text beats, sun blend, the horizontal reel, reveal animations, donation amount preview and the demo dialog.
- `prefers-reduced-motion` is respected: the hero falls back to a still and the reel becomes a normal vertical stack. All story content stays in the HTML.
- No analytics, cookies, tracking pixels, forms or third-party embeds are included.

## Before a public launch

Complete every item below before removing the demo labels or making the site discoverable.

### 1. Verify the organisation

- [ ] Confirm the official legal name, registration number, registered address and office address.
- [ ] Confirm PAN, 12A/80G status and any FCRA status that may apply. Do not publish tax claims until legally verified.
- [ ] Confirm the names and roles of trustees, directors or responsible office bearers.
- [ ] Replace all placeholder contact details with monitored phone and email addresses.
- [ ] Publish verified annual reports, accounts and programme information when available.

### 2. Replace preview content

- [ ] Replace sample narrative language with approved organisational copy.
- [ ] Add real stories and photographs **only** with informed consent and in the child's best interest.
- [ ] Remove the “Demo preview” bar, “sample content” notes and `noindex, nofollow` meta tags from every page.
- [ ] Update the footer demo disclaimer.
- [ ] Have the privacy, terms and donation/refund policies reviewed by a qualified legal professional.
- [ ] Add a real 404 configuration on the hosting provider if the static `404.html` is not served automatically.

### 3. Domain and hosting

- [ ] Decide on the new domain. Do not assume the old `hfburdwan.in` domain is available or still controlled by the Foundation; verify ownership and expiry first.
- [ ] Purchase hosting (for example Hostinger) and the domain, then enable HTTPS.
- [ ] Upload the site to `public_html` or the configured document root.
- [ ] Test every page, navigation link and asset path on the live host.
- [ ] Configure redirects from any old URLs that should keep working.

### 4. Payments, only when legally ready

- [ ] Complete payment gateway KYC (for example Razorpay or Cashfree).
- [ ] Use a server-side integration: create orders on the server, keep API secrets out of HTML/JavaScript, verify signatures and handle webhooks securely.
- [ ] Publish the final donation, refund, receipt and privacy terms before accepting money.
- [ ] Add a monitored donor-support channel and a clear grievance/refund process.
- [ ] Test with the gateway's sandbox before going live.
- [ ] Never ask donors to send money to unverified personal accounts, UPI IDs or links.

### 5. Quality checks

- [ ] Proofread all copy for accuracy, spelling and tone.
- [ ] Test on current Android and iOS phones, tablets and desktop browsers.
- [ ] Check keyboard navigation, focus states, colour contrast and screen-reader labels.
- [ ] Compress or convert large images if real photography is added (WebP/AVIF with fallbacks).
- [ ] Add a real social-share image and finalise Open Graph metadata.
- [ ] Remove unused CSS/JS and verify there are no console errors.
- [ ] Re-run a link checker and HTML validator.
- [ ] Add analytics only with appropriate consent and a updated privacy policy.

## Important

This preview deliberately avoids inventing impact statistics, medical claims, beneficiary identities, registration credentials or tax benefits. Keep that standard when the site goes live: every number, story and credential should be verifiable, consent-based and approved by the Foundation.
