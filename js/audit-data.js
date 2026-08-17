/* CancelComply — audit question bank.
 * Every question derives from 16 CFR Part 425, Federal Register Vol. 89 No. 221
 * (Nov 15, 2024), doc 2024-25534 — see ../rules/rules.md and the saved PDF.
 * Do NOT edit questions to "fix" the score; edit the flow.
 * Answers: yes (compliant) / no (fail) / unsure (needs review).
 */
const AUDIT_QUESTIONS = [
  // ======================= G1 — Pre-consent disclosures (§ 425.4) =======================
  {
    id: 'd1', group: 'G1', section: '§ 425.4(a)(1)',
    q: 'Before you collect any billing information, do you clearly state that the customer WILL be charged (and that charges recur or increase after a trial, if applicable)?',
    guidance: 'The rule requires disclosure — prior to obtaining billing information — that consumers will be charged, that charges increase after any applicable trial period, and that charges are recurring unless the consumer acts to stop them. "Free trial" language alone without the follow-on charge is a classic violation.',
    fix: 'Place this text immediately above the payment field, BEFORE the billing form captures any card data:\n\n"Your subscription is $49/month, billed automatically every month until you cancel. After your 14-day free trial ends, you will be charged unless you cancel before the trial ends. You can cancel anytime in your account settings."',
    evidence: 'Screenshot of checkout page showing the "will be charged / recurring" disclosure ABOVE the billing-info fields, dated.'
  },
  {
    id: 'd2', group: 'G1', section: '§ 425.4(a)(2)',
    q: 'Do you tell customers the exact deadline (date or frequency) by which they must act to prevent or stop charges?',
    guidance: 'Disclose each deadline by date or frequency (e.g. "cancel by 11:59pm ET on the 14th" or "within 24 hours of the reminder email"). Vague "you can cancel anytime" is not a deadline disclosure.',
    fix: 'Add one clause to your pre-checkout disclosure: "To avoid being charged for the next cycle, cancel by [DATE/DAY] or within 24 hours of your renewal reminder."',
    evidence: 'Copy of the checkout page text containing the specific calendar-day or frequency deadline.'
  },
  {
    id: 'd3', group: 'G1', section: '§ 425.4(a)(3)',
    q: 'Before checkout, do you state the amount (or range) and frequency of charges?',
    guidance: 'The amount or range of costs and, if applicable, the frequency must be disclosed before billing info is collected — e.g. "$49/month", "$300/year", or "$25–$60 per shipment".',
    fix: 'Ensure the exact price and interval appear in the pre-billing disclosure, e.g.: "You will be charged $49/month. Your card is only charged after you confirm."  Do NOT put the amount only in fine print or a separate terms link.',
    evidence: 'Screenshot showing the price + frequency text on the checkout page before billing fields.'
  },
  {
    id: 'd4', group: 'G1', section: '§ 425.4(a)(4)',
    q: 'Before checkout, do you tell the customer exactly HOW to find your cancel mechanism (e.g. "Account → Subscriptions → Cancel")?',
    guidance: 'The rule requires the information necessary for the consumer to find the simple cancellation mechanism. This is separate from the mechanism itself being easy to find.',
    fix: 'Add to the pre-checkout disclosure: "To cancel: log in at [site], go to Account → Subscriptions → Cancel. Cancellation takes effect immediately."',
    evidence: 'Screenshot of checkout containing cancellation-instructions text; plus a test cancellation completing in under 2 minutes.'
  },
  {
    id: 'd5', group: 'G1', section: '§ 425.4(b)(2)(i)',
    q: 'Are ALL required disclosures placed immediately adjacent to the button/checkbox that records consent — not tucked into a terms-of-service link or a collapsed "details" panel?',
    guidance: 'Disclosures must appear immediately adjacent to the means of recording consent. A hyperlink users must click to see terms fails the placement rule.',
    fix: 'Put the 4 disclosure lines (charge, deadline, amount/frequency, how-to-cancel) directly beside the "Subscribe"/"Start trial" button and the consent checkbox — not behind a link.',
    evidence: 'Screenshot of the consent checkbox/button with the disclosure text visible in the same viewport.'
  },
  {
    id: 'd6', group: 'G1', section: '§ 425.4(b)(2)(ii)',
    q: 'Do all required disclosures appear BEFORE you ask for consent — not after checkout, in a confirmation email, or in a post-purchase dashboard?',
    guidance: 'Disclosures must appear before obtaining the § 425.5 consent. Post-purchase emails do not cure a missing pre-consent disclosure.',
    fix: 'Reorder the checkout: terms → disclosure → consent → billing info → charge. If any disclosure appears only in the confirmation email, move it pre-consent.',
    evidence: 'Dated screenshot of the full checkout sequence showing disclosure before the consent step.'
  },
  {
    id: 'd7', group: 'G1', section: '§ 425.2(c)(4)',
    q: 'Is your disclosure unavoidable — i.e. not hidden behind a hover, collapse, popover, or "learn more" interaction?',
    guidance: 'For interactive electronic media the disclosure must be UNAVOIDABLE. If a consumer must hover, expand, or click to see the terms, it fails. Auto-scrolling marquees or low-contrast microtext also fail.',
    fix: 'Make the disclosure static, always-visible text adjacent to the consent control. Remove hover/expand interactions that gate it.',
    evidence: 'Screenshot of the checkout with disclosure visible with no interaction; verified at mobile width too.'
  },
  {
    id: 'd8', group: 'G1', section: '§ 425.2(c)(2)',
    q: 'Does the disclosure stand out — adequate size, contrast, and location vs. surrounding text (no gray-on-gray 8px caption)?',
    guidance: 'Visual disclosures must stand out from accompanying text by size, contrast, location, and duration. Tiny low-contrast legal text fails the Clear-and-Conspicuous standard.',
    fix: 'Set disclosure text ≥ 12px, contrast ratio ≥ 4.5:1, and position it within the same card as the consent button. Test with a contrast checker.',
    evidence: 'Contrast-check report and screenshot of the disclosure at actual render size.'
  },
  {
    id: 'd9', group: 'G1', section: '§ 425.4(b)(3)',
    q: 'Does anything near the disclosure contradict or distract from it — e.g. confetti, "🔥 97% claim your offer", countdown timers, or unrelated upsell copy adjacent to consent?',
    guidance: 'Other information must not interfere with, detract from, contradict, or undermine the ability to read/hear/see/understand the disclosures.',
    fix: 'Remove urgency elements, decorative graphics, and upsell copy from the consent region. Keep the disclosure visually clean.',
    evidence: 'Screenshot of the consent region showing no competing elements within the same card.'
  },
  {
    id: 'd10', group: 'G1', section: '§ 425.2(c)(5)',
    q: 'If your site is presented in more than one language, is the disclosure shown in EVERY language the offer appears in?',
    guidance: 'Disclosure must appear in each language in which the representation appears. An English-only disclosure on a Spanish-language checkout fails.',
    fix: 'Localize the disclosure strings alongside the offer copy in every locale you serve.',
    evidence: 'Screenshot of checkout in each active locale showing the translated disclosure.'
  },
  {
    id: 'd11', group: 'G1', section: '§ 425.2(c)(6)',
    q: 'Is the disclosure compliant on every device a consumer can check out with — mobile Safari, Android Chrome, desktop — i.e. not cut off, overlapping, or requiring horizontal scroll?',
    guidance: 'Disclosure obligations apply in each medium and device through which the communication is received.',
    fix: 'Responsive-test the checkout at 320px, 375px, 768px, 1440px. The disclosure must render fully at each width.',
    evidence: 'Screenshots of checkout at ≥3 device widths with disclosure fully visible.'
  },
  {
    id: 'd12', group: 'G1', section: '§ 425.2(c)(7)',
    q: 'Is there anything anywhere in the signup flow (headline, button label, FAQ, footer) that conflicts with the required disclosure (e.g. "cancel anytime" hero copy while your policy says 30-day notice)?',
    guidance: 'Disclosures must not be contradicted or mitigated by anything else in the communication.',
    fix: 'Audit every page in the signup path for consistency. If you require advance notice to cancel, you cannot simultaneously advertise "cancel anytime".',
    evidence: 'Page-by-page screenshot review of signup funnel showing consistent cancellation messaging.'
  },

  // ======================= G2 — Consent (§ 425.5) =======================
  {
    id: 'c1', group: 'G2', section: '§ 425.5(a)(1)',
    q: 'Do you obtain the customer\u2019s consent to the negative option feature SEPARATELY from consent to any other part of the transaction (i.e. no bundled "I agree to everything" single checkbox)?',
    guidance: 'Consent must be unambiguously affirmative and separate from any other portion of the transaction. A single checkbox covering terms + marketing + subscription is a violation.',
    fix: 'Provide a dedicated checkbox: "I agree to subscribe and be charged $49/month, renewing automatically until I cancel" — separate from the general terms checkbox.',
    evidence: 'Screenshot of checkout showing two distinct consent controls (subscription consent vs. other terms).'
  },
  {
    id: 'c2', group: 'G2', section: '§ 425.5(a)(1)',
    q: 'Is the subscription consent an affirmative action (checked box, clicked button, signature) — NOT silence, a pre-checked box, or a default-on toggle?',
    guidance: 'Silence or failure to act cannot count as consent. Pre-checked boxes and opt-out defaults violate the express-consent requirement.',
    fix: 'Ship subscriptions opt-IN only: default unchecked, and require the customer to actively check the box or click a distinct "Subscribe and pay $49/mo" button.',
    evidence: 'Screenshot of the unchecked (opt-in) consent control in its default state.'
  },
  {
    id: 'c3', group: 'G2', section: '§ 425.5(c)',
    q: 'Is your consent requested via a checkbox/signature or substantially similar method whose text is free of unrelated information (no marketing copy, no discount codes, no extra hyperlinks inside the consent sentence)?',
    guidance: 'The consent request must be clear, unambiguous, non-deceptive, and free of any information not directly related to accepting the negative option feature.',
    fix: 'Strip all non-essential text from the consent line. Example: "I agree to subscribe for $49/month, renewing automatically until I cancel." — nothing else.',
    evidence: 'Screenshot of the final consent control text (must contain only subscription-related information).'
  },
  {
    id: 'c4', group: 'G2', section: '§ 425.5(a)(2)',
    q: 'Is the consent step free of anything that interferes with the customer clearly saying yes — no misdirection, no "opt out of our free trial" confusion, no conflicting buttons?',
    guidance: 'Nothing may interfere with, detract from, contradict, or undermine the ability to provide express informed consent. Confusing button labels (e.g. "No thanks, start my trial") are risky.',
    fix: 'Use declarative labels: "Accept & Pay $49/month" / "Decline". Remove ambiguity between trial acceptance and subscription consent.',
    evidence: 'Screenshot of consent step with unambiguous single-action button.'
  },
  {
    id: 'c5', group: 'G2', section: '§ 425.5(a)(3)',
    q: 'Do you keep a verifiable record of each consent (timestamped log of the exact checkbox click/IP or a records system) for at least 3 years?',
    guidance: 'Sellers must keep or maintain verification of consent for at least three years (unless they can demonstrate processes ensure no consumer can complete the transaction without consent).',
    fix: 'Log consent events to a secure store: customer ID, consent text shown, version, timestamp, IP, exact element clicked. Retain ≥ 3 years. Wire this BEFORE your next audit.',
    evidence: 'Export (CSV/JSON) of your consent log showing the required fields for a sample transaction.'
  },
  {
    id: 'c6', group: 'G2', section: '§ 425.5(b)',
    q: 'If you sell via telemarketing or use preacquired account information with a free-to-pay conversion, do you comply with the Telemarketing Sales Rule (last-4 digits + full audio recording for those F2P conversions)?',
    guidance: 'TSR-covered negative option sellers must comply with 16 CFR part 310 — for preacquired-account free-to-pay conversions: obtain at minimum the last 4 digits and keep an audio recording of the entire transaction.',
    fix: 'If you do B2C telemarketing or free-trial-to-paid via preacquired cards: request last 4 digits of the account and record the full call. Document the retention policy.',
    evidence: 'Policy note + sample call recording retention record (title/metadata only). Mark N/A if you do not sell via telemarketing.'
  },

  // ======================= G3 — Simple cancellation (§ 425.6) =======================
  {
    id: 'x1', group: 'G3', section: '§ 425.6(a)',
    q: 'Can the customer cancel using the SAME medium they signed up with (online signup → online cancel; in-app signup → in-app cancel)?',
    guidance: 'The simple mechanism must be provided through the same medium the consumer used to consent. Requiring an online customer to call to cancel is a violation.',
    fix: 'If signup is online, cancellation must be online. If you only offer phone cancellation for online signups, build an in-account cancel flow.',
    evidence: 'Test walkthrough: sign up on web (test card), cancel on web, no phone call required, recorded with timestamps.'
  },
  {
    id: 'x2', group: 'G3', section: '§ 425.6(c)(1)',
    q: 'Is your cancel button/flow easy to find — reachable in ≤ 2 clicks from the account dashboard, searchable, and present in the same menu structure as signup?',
    guidance: 'The mechanism must be EASY TO FIND when the consumer seeks to cancel. This is independent of the "how to find it" disclosure in § 425.4(a)(4). Buried settings pages and 4-click paths fail.',
    fix: 'Put "Cancel subscription" in the account navigation and in Settings → Subscription. Aim for: dashboard → Subscription → Cancel = 2 clicks. Test with a fresh user interview.',
    evidence: 'Screen recording of cancel discovered by a first-time user in under 60 seconds.'
  },
  {
    id: 'x3', group: 'G3', section: '§ 425.6(c)(1)',
    q: 'Can the customer cancel with NO live-or-virtual-representative interaction (no mandatory chatbot, no "call us", no email-us-and-wait)?',
    guidance: 'In no event may a consumer be required to interact with a live or virtual representative (e.g. chatbot) to cancel if they did not do so to consent.',
    fix: 'Provide a fully self-serve cancel path. If a chatbot appears, it must be optional and the self-serve path must be reachable without it.',
    evidence: 'Screen recording of cancellation completed without any chat/call/email interaction.'
  },
  {
    id: 'x4', group: 'G3', section: '§ 425.6(b)',
    q: 'Is cancelling at least as easy as signing up — no more steps, no retyping info, no "preserve my account" gauntlet before the actual cancel?',
    guidance: 'The mechanism must be at least as easy to use as the mechanism used to consent. If signup was one click, cancel cannot be a multi-step maze with upsell screens before the real cancel.',
    fix: 'Count steps: signup clicks vs. cancel clicks. Remove any screen between "Cancel" and cancellation confirmation that is not strictly necessary. Move retention offers AFTER confirmation (opt-in, pre-checked "no").',
    evidence: 'Step-count comparison table (signup vs cancel) with screenshots for each step.'
  },
  {
    id: 'x5', group: 'G3', section: '§ 425.6(a) / (c)(2)',
    q: 'When the customer cancels, do you IMMEDIATELY stop recurring charges and confirm in writing — no "we\u2019ll process it at end of cycle" phrasing that implies continued billing?',
    guidance: 'The seller must immediately stop any recurring Charges upon cancellation. Delaying "end of cycle" is not permitted for the recurring charge itself (you may not bill a further cycle after cancel).',
    fix: 'Make cancellation take effect at the moment of confirmation. Show a confirmation screen: "Subscription cancelled. No further charges. Your access ends [date]." Send the same by email. Remove "cancellation processes at end of cycle" language.',
    evidence: 'Confirmation screen + email screenshot with timestamp; billing sandbox showing no further charge attempt.'
  },
  {
    id: 'x6', group: 'G3', section: '§ 425.6(c)(1)(2)(3)',
    q: 'If you offer phone cancellation, is the number answered during normal business hours (or records messages), no more costly than the signup call, and free of unnecessary cost barriers for the call itself?',
    guidance: 'Phone cancellation must be promptly effectuated via a number that is answered or records messages, available during normal business hours, and not more costly to use than the consent call. No cost barriers (e.g. premium-rate numbers).',
    fix: 'If phone cancel exists: verify the number is answered/live during business hours or voicemail-recorded; it must not be a premium number. Better: make online cancel primary so phone is rarely needed.',
    evidence: 'Recorded test call to the cancel number (answer time + IVR path), with the number\u2019s cost tier documented.'
  },

  // ======================= G4 — Misrepresentations (§ 425.3) =======================
  {
    id: 'm1', group: 'G4', section: '§ 425.3(a)',
    q: 'Do your ads, landing pages, and emails avoid any misrepresentation — expressly or by implication — of the subscription terms, including consent, deadlines, or cancellation?',
    guidance: 'Misrepresenting any material fact — including the feature itself, consumer consent, deadlines, or cancellation — is a per-se violation. "Tooltips that imply there is no charge" or hidden renewal terms in ads are the target.',
    fix: 'Run a copy audit of all ad creatives + landing pages. Remove anything that implies free/no charge where a charge exists, or implies one-click cancel where it takes more. Keep a copy inventory (spreadsheet of every claim + where it appears).',
    evidence: 'Copy inventory spreadsheet covering ads, landing pages, emails, and in-app messages with sign-off dates.'
  },
  {
    id: 'm2', group: 'G4', section: '§ 425.3(b)',
    q: 'Is the cost stated accurately in every channel — no "$0 today" when you charge after 7 days, no hidden fees, no "as low as" without the actual range?',
    guidance: 'Cost misrepresentation (express or implied) is prohibited. Stating a teaser price without the eventual recurring cost can be an implied misrepresentation.',
    fix: 'Standardize price statements: exact recurring amount + interval next to any promotional price. Example: "First month $1, then $49/month."',
    evidence: 'Screenshots of every price reference across channels with the full price line shown.'
  },
  {
    id: 'm3', group: 'G4', section: '§ 425.3(c)-(e)',
    q: 'Do you avoid overstating the purpose, efficacy, or other material facts about the product itself (no unsubstantiated claims that would affect purchase decisions)?',
    guidance: 'Misrepresenting purpose or efficacy of the good/service, health/safety, or any other material fact is prohibited in connection with negative option marketing.',
    fix: 'Ground every efficacy claim in substantiation on file. Remove superlatives without evidence ("guaranteed results", "doctors recommend").',
    evidence: 'Claim-substantiation log: each product claim linked to the evidence file that supports it.'
  },

  // ======================= G5 — Overall / state law / records (§ 425.7, § 425.5(3)) =======================
  {
    id: 's1', group: 'G5', section: '§ 425.7 + § 425.5(3)',
    q: 'Have you checked your obligations under the stricter of FTC rule vs. your operating states\u2019 auto-renewal laws (CA, NY, VT, VA, WA, etc.), including state reminder/notice duties?',
    guidance: '§ 425.7 preserves state laws that give consumers greater protection. Several states have their own auto-renewal, reminder, and notice duties (e.g. VA HB 744 annual-renewal notice; CA, NY, VT, WA duties). The FTC final rule did NOT adopt a federal annual-reminder requirement — but your state may impose one. We have NOT verified current state-law text in this build; confirm each state\u2019s current statute before launch.',
    fix: 'Make a state-by-state compliance table for every state where 10%+ of customers reside + your HQ state. For each: renewal-notice duty, disclosure duty, and cancel requirements. Keep it updated; laws change (this is what our $99/mo monitoring would automate).',
    evidence: 'Your state compliance table with statute citations and last-review dates. Mark states not yet reviewed as "verify live".'
  }
];

/* Groups metadata */
const AUDIT_GROUPS = {
  G1: { title: 'Before checkout: disclosures', ruleRef: '§ 425.4 + § 425.2(c)' },
  G2: { title: 'Consent mechanics', ruleRef: '§ 425.5' },
  G3: { title: 'Simple cancellation ("Click to Cancel")', ruleRef: '§ 425.6' },
  G4: { title: 'Misrepresentations & marketing', ruleRef: '§ 425.3' },
  G5: { title: 'State law & records', ruleRef: '§ 425.7 + § 425.5(3)' }
};

/* Scoring constants */
const GRADE_BANDS = [
  { min: 0.90, grade: 'A', label: 'Ready for launch review', tone: 'good' },
  { min: 0.75, grade: 'B', label: 'Close — fix the fails below', tone: 'warn' },
  { min: 0.50, grade: 'C', label: 'At risk of enforcement attention', tone: 'warn' },
  { min: 0.25, grade: 'D', label: 'High risk — you have likely violations', tone: 'bad' },
  { min: 0.00, grade: 'F', label: 'Critical — treat as an active liability', tone: 'bad' }
];