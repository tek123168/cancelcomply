/* CancelComply — audit engine: scoring, remediation pack, report generation/export.
 * Zero dependencies. Runs on any static host.
 */
(function () {
  'use strict';

  const DATA_OK = typeof AUDIT_QUESTIONS !== 'undefined' && AUDIT_QUESTIONS.length >= 25;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function nl2br(s) { return esc(s).replace(/\n/g, '<br>'); }

  /* ---------------- Scoring ---------------- */
  function scoreAnswers(answers) {
    // answers: {id: 'yes'|'no'|'unsure'}
    let pass = 0, fail = 0, review = 0, answered = 0;
    const detail = [];
    for (const q of AUDIT_QUESTIONS) {
      const ans = answers[q.id];
      let status;
      if (ans === 'yes') { status = 'PASS'; pass++; answered++; }
      else if (ans === 'no') { status = 'FAIL'; fail++; answered++; }
      else if (ans === 'unsure') { status = 'REVIEW'; review++; answered++; }
      else { status = 'UNANSWERED'; }
      detail.push({ q, status, ans });
    }
    const needed = AUDIT_QUESTIONS.length;
    const pct = answered ? pass / needed : 0; // grade uses all questions, unanswered count as not-pass
    let grade = '—', label = 'Complete the audit to score', tone = 'neutral';
    if (answered === needed) {
      const scoreRatio = pass / needed;
      for (const b of GRADE_BANDS) {
        if (scoreRatio >= b.min) { grade = b.grade; label = b.label; tone = b.tone; break; }
      }
    }
    return { pass, fail, review, answered, needed, pct, grade, label, tone, detail };
  }

  /* ---------------- Remediation pack ---------------- */
  function buildPack(detail, answers) {
    const items = [];
    for (const d of detail) {
      const isFail = d.status === 'FAIL';
      const isReview = d.status === 'REVIEW';
      if (!isFail && !isReview) continue;
      items.push({
        id: d.q.id,
        section: d.q.section,
        group: AUDIT_GROUPS[d.q.group].title,
        question: d.q.q,
        status: d.status,
        why: d.q.guidance,
        fix: d.q.fix,
        evidence: d.q.evidence,
        done: false
      });
    }
    return items;
  }

  /* ---------------- Summary text ---------------- */
  function summarySentence(result) {
    const { pass, fail, review, answered, needed } = result;
    let s = 'You answered ' + answered + ' of ' + needed + ' questions. ';
    s += pass + ' pass, ' + fail + ' fail' + (fail === 1 ? '' : 's') + ', ' + review + ' need' + (review === 1 ? 's' : '') + ' review.';
    if (answered === needed && fail === 0 && review === 0) s += ' No violations identified — keep your evidence logs current.';
    return s;
  }

  /* ---------------- Report HTML (used by print/export + sample) ---------------- */
  function buildReportHTML(result, answers, opts) {
    opts = opts || {};
    const company = (opts.company || '').trim();
    const today = new Date().toISOString().slice(0, 10);
    const items = buildPack(result.detail, answers);

    const rows = result.detail.map(function (d) {
      const badge = d.status === 'PASS' ? 'PASS' : (d.status === 'FAIL' ? 'FAIL' : (d.status === 'REVIEW' ? 'REVIEW' : '—'));
      return '<tr><td>' + esc(d.q.id) + '</td><td>' + esc(d.q.section) + '</td><td>' + esc(d.q.group ? AUDIT_GROUPS[d.q.group].title : '') +
        '</td><td class="q">' + nl2br(d.q.q) + '</td><td class="st-' + badge.toLowerCase() + '">' + badge + '</td></tr>';
    }).join('');

    const packHtml = items.length
      ? items.map(function (it, i) {
          return '<section class="rm-item">' +
            '<h3>' + (i + 1) + '. ' + esc(it.section) + ' — ' + esc(it.status === 'FAIL' ? 'Fix required' : 'Needs review') + '</h3>' +
            '<p class="rm-q"><strong>Check:</strong> ' + nl2br(it.question) + '</p>' +
            '<p class="rm-why"><strong>Why it matters:</strong> ' + nl2br(it.why) + '</p>' +
            '<div class="rm-fix"><strong>Copy-paste fix:</strong><pre>' + esc(it.fix) + '</pre></div>' +
            '<p class="rm-ev"><strong>Evidence to collect:</strong> ' + nl2br(it.evidence) + '</p>' +
            '<p class="rm-status">[ ] Completed on ________  (tick when fixed &amp; evidenced)</p>' +
            '</section>';
        }).join('')
      : '<p class="ok-note">No remediation items. Keep your consent logs and evidence files current.</p>';

    return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<title>CancelComply Compliance Audit Report</title>' +
      '<style>' + REPORT_CSS + '</style></head><body>' +
      '<div class="page">' +
      '<header><h1>CancelComply — FTC Negative Option Rule Audit Report</h1>' +
      '<p class="meta">Generated ' + today + (company ? ' · Company: ' + esc(company) : '') +
      ' · Source rule: 16 CFR Part 425 (Federal Register Vol. 89 No. 221, doc 2024-25534)</p>' +
      '<p class="disc"><strong>Disclaimer:</strong> Informational compliance tooling, not legal advice. ' +
      'This report is a self-assessment aid generated from the FTC Negative Option Rule text. It does not create an attorney-client relationship ' +
      'and is not a substitute for legal counsel. State laws may impose additional duties; verify state-law obligations separately.</p></header>' +
      '<section class="grade"><h2>Overall grade: ' + esc(result.grade) + ' — ' + esc(result.label) + '</h2>' +
      '<p>' + esc(summarySentence(result)) + '</p>' +
      '<p>Score basis: ' + result.pass + '/' + result.needed + ' passing items. Unanswered items count against the grade.</p></section>' +
      '<section class="matrix"><h2>Graph</h2>' + bars(result) + '</section>' +
      '<section><h2>Question-by-question results</h2><table><thead><tr><th>ID</th><th>Section</th><th>Group</th><th>Question</th><th>Status</th></tr></thead><tbody>' +
      rows + '</tbody></table></section>' +
      '<section class="pack"><h2>Remediation pack</h2>' + packHtml + '</section>' +
      '<footer><p class="disc">CancelComply · Informational compliance tooling, not legal advice. ' +
      'Rule source: https://www.govinfo.gov/content/pkg/FR-2024-11-15/pdf/2024-25534.pdf · ' +
      'https://www.federalregister.gov/documents/2024/11/15/2024-25534/negative-option-rule</p></footer>' +
      '</div></body></html>';
  }

  function bars(result) {
    const total = Math.max(result.needed, 1);
    const w = function (n) { return Math.round((n / total) * 100); };
    return '<div class="bars">' +
      '<div class="bar-row"><span>PASS</span><div class="bar"><div class="fill pass" style="width:' + w(result.pass) + '%"></div></div><b>' + result.pass + '</b></div>' +
      '<div class="bar-row"><span>REVIEW</span><div class="bar"><div class="fill review" style="width:' + w(result.review) + '%"></div></div><b>' + result.review + '</b></div>' +
      '<div class="bar-row"><span>FAIL</span><div class="bar"><div class="fill fail" style="width:' + w(result.fail) + '%"></div></div><b>' + result.fail + '</b></div>' +
      '</div>';
  }

  const REPORT_CSS = [
    'body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1a202c;margin:0;padding:24px;background:#f7fafc}',
    '.page{max-width:860px;margin:0 auto;background:#fff;padding:32px;border:1px solid #e2e8f0;border-radius:8px}',
    'h1{font-size:22px;margin:0 0 8px;color:#111827}',
    'h2{font-size:17px;margin:28px 0 10px;color:#111827;border-bottom:2px solid #e2e8f0;padding-bottom:6px}',
    'h3{font-size:14px;margin:18px 0 6px}',
    '.meta{color:#4b5563;font-size:12px;margin:0 0 14px}',
    '.disc{background:#fffbeb;border:1px solid #fde68a;color:#78350f;padding:10px 12px;border-radius:6px;font-size:12px;line-height:1.5}',
    '.grade{background:#f0f9ff;border:1px solid #bae6fd;padding:14px 16px;border-radius:8px}',
    '.grade h2{margin:0 0 8px;border:none;padding:0}',
    'table{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px}',
    'th,td{border:1px solid #e2e8f0;padding:6px 8px;text-align:left;vertical-align:top}',
    'th{background:#f1f5f9;font-weight:600}',
    'td.q{min-width:300px}',
    '.st-pass{color:#047857;font-weight:700}.st-fail{color:#b91c1c;font-weight:700}.st-review{color:#b45309;font-weight:700}',
    '.bars{display:flex;flex-direction:column;gap:6px;margin:10px 0}',
    '.bar-row{display:flex;align-items:center;gap:10px;font-size:12px}',
    '.bar-row span{width:60px;font-weight:600}.bar{flex:1;background:#f1f5f9;border-radius:4px;height:14px;overflow:hidden}',
    '.fill{height:100%}.fill.pass{background:#10b981}.fill.review{background:#f59e0b}.fill.fail{background:#ef4444}',
    '.rm-item{border:1px solid #e2e8f0;border-left:4px solid #f59e0b;border-radius:6px;padding:12px 14px;margin:12px 0}',
    '.rm-why{color:#4b5563;font-size:12px}.rm-fix pre{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:10px;white-space:pre-wrap;font-size:12px;font-family:ui-monospace,Menlo,Consolas,monospace}',
    '.rm-ev{font-size:12px;color:#374151}.rm-status{font-size:12px;color:#6b7280;font-style:italic}',
    '.ok-note{color:#047857;font-weight:600}',
    'footer{margin-top:28px}',
    '@media print{body{background:#fff;padding:0}.page{border:none;border-radius:0;max-width:100%;padding:0} .rm-item{break-inside:avoid}'
  ].join('\n');

  /* ---------------- Public API ---------------- */
  window.CancelComply = {
    DATA_OK: DATA_OK,
    scoreAnswers: scoreAnswers,
    buildPack: buildPack,
    summarySentence: summarySentence,
    buildReportHTML: buildReportHTML,
    needed: function () { return AUDIT_QUESTIONS.length; }
  };
})();