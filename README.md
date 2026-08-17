# CancelComply

Free 5-minute compliance audit for the FTC Negative Option Rule ("click-to-cancel"),
16 CFR Part 425. Built from the actual rule text (Federal Register Vol. 89 No. 221,
doc 2024-25534). Live at https://tek123168.github.io/cancelcomply/

## Site structure (static, zero backend)
- index.html — landing page + waitlist form
- audit.html — the audit app (gate → 28 questions → grade → remediation pack → report)
- pricing.html — pricing tiers + waitlist
- sample-report.html — sample of the printable report output
- css/style.css, js/audit-data.js (question bank), js/audit.js (engine),
  js/audit-ui.js (controller), js/lead.js (lead capture)
- leads/leads.json — append-only lead store (written by `server.py` locally)
- server.py — local preview server + POST /api/lead handler (dev only, NOT in repo)

## Update & redeploy
    rsync -a --exclude 'server.py' --exclude 'test-engine.js' --exclude 'gen-sample-report.js' app/ site/
    cd site && git add -A && git commit -m "update site" && git push
    # GitHub Pages auto-rebuilds in ~30-60s; verify:
    curl -s -o /dev/null -w "%{http_code}\n" https://tek123168.github.io/cancelcomply/

## Local dev
    python3 server.py 8123    # serves http://localhost:8123 + POST /api/lead
    node test-engine.js       # headless engine checks (app/ dir)

## Notes (honesty)
- On GitHub Pages there is no backend: POST /api/lead 404s, so the form falls back to
  localStorage on the visitor's device. Wire a real endpoint (Formspree/Buttondown/
  serverless) before relying on lead capture from this live URL.
- The repo is PUBLIC. Do not commit real customer emails to leads/leads.json.
- Informational compliance tooling, not legal advice.