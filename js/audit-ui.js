/* CancelComply — audit UI controller (audit.html).
 * Depends on: audit-data.js (AUDIT_QUESTIONS), audit.js (CancelComply), lead.js.
 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var answers = {}; // {questionId: 'yes'|'no'|'unsure'}

  /* ---------- guards ---------- */
  if (!window.CancelComply || !CancelComply.DATA_OK) {
    var qBox = $('questions');
    if (qBox) qBox.innerHTML = '<div class="disclaimer dark" style="color:var(--red);border-color:var(--red)">Audit data failed to load (audit-data.js missing or truncated). Please reload.</div>';
    return;
  }

  /* ---------- gate (lead capture) ---------- */
  function saveGateLead(email, cb) {
    window.CancelComplyLead.capture({ email: email, source: 'scorecard-gate' }, cb);
  }

  /* ---------- render questions ---------- */
  function renderQuestions() {
    var root = $('questions');
    if (!root) return;
    var groupOrder = ['G1', 'G2', 'G3', 'G4', 'G5'];
    var html = '';
    for (var gi = 0; gi < groupOrder.length; gi++) {
      var g = groupOrder[gi];
      var gq = AUDIT_QUESTIONS.filter(function (q) { return q.group === g; });
      if (!gq.length) continue;
      html += '<div class="qgroup"><h3>' + esc(AUDIT_GROUPS[g].title) + '</h3><div class="qgroup-ref">' +
        esc(AUDIT_GROUPS[g].ruleRef) + ' · ' + gq.length + ' questions</div>';
      gq.forEach(function (q) {
        html += '<div class="qcard" id="qc-' + q.id + '">' +
          '<div class="qtop"><div><span class="qsec">' + esc(q.section) + '</span></div><span class="qnum">' + esc(q.id.toUpperCase()) + ' of ' + AUDIT_QUESTIONS.length + '</span></div>' +
          '<p class="qtext" style="margin-top:8px">' + esc(q.q) + '</p>' +
          '<details class="qguid"><summary>Why this matters (§ ref)</summary><p>' + esc(q.guidance) + '</p></details>' +
          '<div class="qopts">' +
          '<button type="button" class="qopt" data-id="' + q.id + '" data-ans="yes">Yes ✓</button>' +
          '<button type="button" class="qopt" data-id="' + q.id + '" data-ans="no">No ✗</button>' +
          '<button type="button" class="qopt" data-id="' + q.id + '" data-ans="unsure">Not sure ?</button>' +
          '</div></div>';
      });
      html += '</div>';
    }
    root.innerHTML = html;

    root.querySelectorAll('.qopt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-id');
        var ans = btn.getAttribute('data-ans');
        answers[id] = (answers[id] === ans) ? null : ans; // toggle off
        // highlight
        var card = $('qc-' + id);
        card.querySelectorAll('.qopt').forEach(function (b) {
          b.className = 'qopt';
          if (answers[id] && b.getAttribute('data-ans') === answers[id]) {
            b.className = 'qopt active-' + answers[id];
          }
        });
        updateProgress();
      });
    });
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function updateProgress() {
    var count = Object.keys(answers).filter(function (k) { return answers[k]; }).length;
    var total = AUDIT_QUESTIONS.length;
    var pct = Math.round((count / total) * 100);
    $('progressFill').style.width = pct + '%';
    $('progressLabel').textContent = count + ' / ' + total + ' answered';
    $('scoreBtn').disabled = count < total;
  }

  /* ---------- scoring & results ---------- */
  function showResults() {
    var result = CancelComply.scoreAnswers(answers);
    $('results').classList.remove('results-hide');
    $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });

    var banner = $('gradeBanner');
    banner.className = 'grade-banner ' + result.tone;
    $('gradeLetter').textContent = result.grade;
    $('gradeLabel').textContent = result.label;
    $('gradeSummary').textContent = CancelComply.summarySentence(result) + ' Score basis: ' + result.pass + '/' + result.needed + ' passing items; unanswered items count against the grade.';
    $('statPass').textContent = result.pass;
    $('statRev').textContent = result.review;
    $('statFail').textContent = result.fail;

    // remediation pack
    var items = CancelComply.buildPack(result.detail, answers);
    var packRoot = $('pack');
    if (!items.length) {
      packRoot.innerHTML = '<div class="card" style="border-left-color:var(--green)"><h4 style="color:var(--green)">No FAIL or NEEDS REVIEW items! 🎉</h4><p style="font-size:14px;color:var(--muted)">Keep your consent records (3 years) and re-run this audit whenever your checkout or cancel flow changes.</p></div>';
    } else {
      packRoot.innerHTML = items.map(function (it, i) {
        var cls = it.status === 'FAIL' ? 'rm-card fail' : 'rm-card';
        return '<div class="' + cls + '">' +
          '<h4>' + (i + 1) + '. ' + esc(it.section) + ' — ' + (it.status === 'FAIL' ? 'Fix required' : 'Needs review') + '</h4>' +
          '<div class="rm-sec">' + esc(it.group) + ' · ' + esc(it.id.toUpperCase()) + '</div>' +
          '<p><strong>The check:</strong> ' + esc(it.question) + '</p>' +
          '<p><strong>Why it matters:</strong> ' + esc(it.why) + '</p>' +
          '<div class="rm-fix"><p style="margin-bottom:6px"><strong>Copy-paste fix:</strong></p><pre>' + esc(it.fix) + '</pre></div>' +
          '<div class="rm-ev"><strong>Evidence to collect:</strong> ' + esc(it.evidence) + '</div>' +
          '<div class="rm-ev" style="margin-top:6px"><strong>Status:</strong> <label style="cursor:pointer"><input type="checkbox" class="rm-done" data-id="' + it.id + '"> Done — fixed &amp; evidenced on ________</label></div>' +
          '</div>';
      }).join('');
    }
  }

  /* ---------- report export ---------- */
  function openReport() {
    var company = (window.prompt('Company name (optional, for the report header):', '') || '').trim();
    var result = CancelComply.scoreAnswers(answers);
    var html = CancelComply.buildReportHTML(result, answers, { company: company });
    var w = window.open('', '_blank');
    if (!w) { alert('Please allow pop-ups to open the report.'); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(function () { w.focus(); w.print(); }, 350);
  }

  /* ---------- wire up ---------- */
  function init() {
    renderQuestions();
    updateProgress();

    $('gateForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var email = $('gateEmail').value.trim();
      var st = $('gateStatus');
      st.className = 'form-status';
      st.textContent = 'Unlocking…';
      saveGateLead(email, function (res) {
        if (res && res.ok) {
          $('gate').classList.add('results-hide');
          $('audit').classList.remove('results-hide');
          st.textContent = '';
          updateProgress();
        } else {
          st.className = 'form-status err';
          st.textContent = 'Please enter a valid email address.';
        }
      });
    });

    $('scoreBtn').addEventListener('click', showResults);
    $('resetBtn').addEventListener('click', function () {
      answers = {};
      renderQuestions();
      updateProgress();
      $('results').classList.add('results-hide');
      $('results').scrollIntoView({ behavior: 'smooth' });
    });
    $('reportBtn').addEventListener('click', openReport);
    $('retakeBtn').addEventListener('click', function () {
      $('results').classList.add('results-hide');
      $('resetBtn').click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();