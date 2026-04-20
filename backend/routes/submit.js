
const router = require('express').Router();
const axios  = require('axios');
const store  = require('../data/store');

/* Judge0 language IDs */
const LANG_IDS = {
  javascript: 63,   // Node.js 12
  python:     71,   // Python 3.8
  java:       62,   // Java 13
  c:          50,   // C (GCC 9.2)
  cpp:        54,   // C++ (GCC 9.2)
  csharp:     51,   // C# (Mono 6.6)
};

/* Wrap JS so readline() works with Judge0 stdin */
function wrapJS(code, input) {
  const lines = input.split('\n');
  return `
const _lines=${JSON.stringify(lines)};let _li=0;
function readline(){return _lines[_li++]||'';}
${code}`;
}

/* Run one test case — returns { ok, output } */
async function runCase(code, language, input) {
  const judge0 = process.env.JUDGE0_URL;
  const key    = process.env.JUDGE0_KEY;

  /* JavaScript fallback: run in Node.js process (no Judge0 needed) */
  if (language === 'javascript' && !judge0) {
    try {
      const lines = (input || '').split('\n');
      let li = 0;
      const out = [];
      const fn  = new Function('readline','console', wrapJS(code, input));
      fn(() => lines[li++] || '', { log: (...a) => out.push(a.map(String).join(' ')) });
      return { ok: true, output: out.join('\n') };
    } catch(e) { return { ok: false, output: e.message }; }
  }

  if (!judge0)
    return { ok: false, output: `${language} requires Judge0. Set JUDGE0_URL env var.` };

  const finalCode = language === 'javascript' ? wrapJS(code, input) : code;
  try {
    const r = await axios.post(
      `${judge0}/submissions?base64_encoded=false&wait=true`,
      { source_code: finalCode, language_id: LANG_IDS[language], stdin: input },
      { headers: { 'Content-Type':'application/json', ...(key ? {'X-RapidAPI-Key': key} : {}) }, timeout: 15000 }
    );
    const d = r.data;
    if (d.status?.id === 3) return { ok: true, output: (d.stdout||'').trim() };
    return { ok: false, output: (d.compile_output||d.stderr||`Runtime error: ${d.status?.description}`).trim() };
  } catch(e) { return { ok: false, output: `Execution error: ${e.message}` }; }
}

/* POST /api/submit/:sessionId */
router.post('/:sessionId', async (req, res) => {
  const id  = req.params.sessionId.toUpperCase();
  const { code, language } = req.body;
  if (!code || !language) return res.status(400).json({ error: 'code and language required' });

  const idx = store.sessions.findIndex(s => s.id === id);
  if (idx < 0) return res.status(404).json({ error: 'Session not found' });

  const s = store.sessions[idx];
  if (s.timedOut || s.status === 'timedout') return res.status(403).json({ error: 'Session has timed out' });
  if (s.submission?.allPassed)               return res.status(403).json({ error: 'Already solved' });

  const q = store.questions[s.questionIndex] || store.questions[0];
  if (!q) return res.status(404).json({ error: 'No question assigned' });

  /* Run all test cases */
  const results = [];
  for (const tc of q.testCases) {
    const r      = await runCase(code, language, tc.input);
    const actual = (r.output || '').trim();
    const expect = (tc.expected || '').trim();
    results.push({ input: tc.input, expected: expect, actual, passed: r.ok && actual === expect, error: r.ok ? null : r.output });
  }

  const passed    = results.filter(r => r.passed).length;
  const total     = results.length;
  const allPassed = passed === total;
  const timestamp = new Date().toLocaleString('en-IN', {
    day:'2-digit', month:'short', year:'numeric',
    hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true,
  });

  /* Persist submission */
  store.sessions[idx] = {
    ...s, status: 'submitted',
    submission: { code, language, results, passed, total, allPassed, timestamp },
  };

  /* All passed → time out the paired session */
  if (allPassed) {
    const pIdx = store.sessions.findIndex(x => x.id === s.pairedWith);
    if (pIdx >= 0 && !store.sessions[pIdx].submission?.allPassed) {
      store.sessions[pIdx] = { ...store.sessions[pIdx], timedOut: true, status: 'timedout' };
    }
  }

  res.json({ passed, total, allPassed, timestamp, results });
});

module.exports = router;
