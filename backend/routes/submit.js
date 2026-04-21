
const router = require('express').Router();
const axios  = require('axios');
const store  = require('../data/store');

/* Judge0 language IDs */
const LANG_IDS = {
  javascript: 63,
  python:     71,
  java:       62,
  c:          50,
  cpp:        54,
  csharp:     51,
};

/* Per-question complexity constraints.
   largeInput  : the stress-test stdin to send
   timeLimit   : max ms allowed (anything over = TLE = fails complexity check)
   note        : shown to participant on TLE                                   */
const COMPLEXITY = {
  q1: {
    timeLimit: 2000,
    note: 'Must run in O(n) — no division allowed. A nested loop solution will TLE.',
    largeInput: Array.from({length:100000},(_,i)=>i+1).join(' '),
  },
  q2: {
    timeLimit: 2000,
    note: "Must run in O(n) — Kadane's algorithm expected. O(n²) will TLE.",
    largeInput: Array.from({length:200000},(_,i)=>i%7===0?-(i+1):i+1).join(' '),
  },
  q3: {
    timeLimit: 2000,
    note: "Must run in O(n) space O(1) — Floyd's cycle detection expected.",
    largeInput: Array.from({length:10000},(_,i)=>i+1).join(' ') + '\n-1',
  },
  q4: {
    timeLimit: 2000,
    note: 'Must run in O(n log n) — sorting-based merge expected. O(n²) will TLE.',
    largeInput: (()=>{
      const intervals=[];
      for(let i=0;i<50000;i++) { const s=Math.floor(Math.random()*1000000); intervals.push(`${s} ${s+Math.floor(Math.random()*1000)}`); }
      return intervals.join('\n');
    })(),
  },
  q5: {
    timeLimit: 2000,
    note: 'Must run in O(n log n) — sorting expected.',
    largeInput: (()=>{
      const intervals=[];
      for(let i=0;i<50000;i++) { const s=i*2; intervals.push(`${s} ${s+1}`); }
      return intervals.join('\n') + '\n' + `${intervals.length} ${intervals.length+1}`;
    })(),
  },
  q6: {
    timeLimit: 2000,
    note: 'Must run in O(n log n) — heap or quickselect expected.',
    largeInput: Array.from({length:100000},(_,i)=>i+1).join(' ') + '\n' + '100000\n1',
  },
  q7: {
    timeLimit: 2000,
    note: 'Must run in O(n log n) — heap expected.',
    largeInput: Array.from({length:100000},(_,i)=>Math.floor(Math.random()*1000000)).join(' ') + '\n3',
  },
  q8: {
    timeLimit: 2000,
    note: 'Must run in O(log n) — binary search required. Linear search will TLE.',
    largeInput: Array.from({length:100000},(_,i)=>i+50001).concat(Array.from({length:50000},(_,i)=>i+1)).join(' ') + '\n1',
  },
  q9: {
    timeLimit: 2000,
    note: 'Must run in O(n) average — quickselect or heap expected.',
    largeInput: Array.from({length:100000},(_,i)=>Math.floor(Math.random()*1000000)).join(' ') + '\n5',
  },
};

/* Wrap JS so readline() works with Judge0 stdin */
function wrapJS(code, input) {
  const lines = input.split('\n');
  return `
const _lines=${JSON.stringify(lines)};let _li=0;
function readline(){return _lines[_li++]||'';}
${code}`;
}

/* Run one test case via Judge0 or local Node — returns { ok, output, ms } */
async function runCase(code, language, input, timeLimitMs) {
  const judge0 = process.env.JUDGE0_URL;
  const key    = process.env.JUDGE0_KEY;

  if (language === 'javascript' && !judge0) {
    try {
      const lines = (input || '').split('\n');
      let li = 0;
      const out = [];
      const start = Date.now();
      const fn = new Function('readline','console', wrapJS(code, input));
      fn(() => lines[li++] || '', { log: (...a) => out.push(a.map(String).join(' ')) });
      const ms = Date.now() - start;
      return { ok: true, output: out.join('\n'), ms };
    } catch(e) { return { ok: false, output: e.message, ms: 0 }; }
  }

  if (!judge0)
    return { ok: false, output: `${language} requires Judge0. Set JUDGE0_URL env var.`, ms: 0 };

  const finalCode = language === 'javascript' ? wrapJS(code, input) : code;
  const cpuLimit  = timeLimitMs ? timeLimitMs / 1000 : 5;
  try {
    const r = await axios.post(
      `${judge0}/submissions?base64_encoded=false&wait=true`,
      {
        source_code: finalCode,
        language_id: LANG_IDS[language],
        stdin: input,
        cpu_time_limit: cpuLimit,
        wall_time_limit: cpuLimit + 1,
      },
      { headers: { 'Content-Type':'application/json', ...(key ? {'X-RapidAPI-Key': key} : {}) }, timeout: 20000 }
    );
    const d  = r.data;
    const ms = Math.round((d.time || 0) * 1000);
    /* Status 5 = TLE */
    if (d.status?.id === 5)
      return { ok: false, output: `Time Limit Exceeded (>${cpuLimit}s)`, ms: timeLimitMs + 1 };
    if (d.status?.id === 3) return { ok: true, output: (d.stdout||'').trim(), ms };
    return { ok: false, output: (d.compile_output||d.stderr||`Runtime error: ${d.status?.description}`).trim(), ms: 0 };
  } catch(e) { return { ok: false, output: `Execution error: ${e.message}`, ms: 0 }; }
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

  /* Run all functional test cases */
  const results = [];
  for (const tc of q.testCases) {
    const r      = await runCase(code, language, tc.input, null);
    const actual = (r.output || '').trim();
    const expect = (tc.expected || '').trim();
    results.push({
      input: tc.input, expected: expect, actual,
      passed: r.ok && actual === expect,
      error: r.ok ? null : r.output,
    });
  }

  let passed    = results.filter(r => r.passed).length;
  const total   = results.length;
  let allPassed = passed === total;
  let complexityResult = null;

  /* Complexity / performance check — only if all functional tests passed */
  const cSpec = COMPLEXITY[q.id];
  if (allPassed && cSpec) {
    const perfRun = await runCase(code, language, cSpec.largeInput, cSpec.timeLimit);
    const tooSlow = !perfRun.ok || perfRun.ms > cSpec.timeLimit;
    complexityResult = {
      passed: !tooSlow,
      ms:     perfRun.ms,
      limit:  cSpec.timeLimit,
      note:   cSpec.note,
      output: tooSlow ? (perfRun.output || `Took ${perfRun.ms}ms — exceeds ${cSpec.timeLimit}ms limit`) : null,
    };
    if (tooSlow) {
      allPassed = false;
      /* Add a synthetic "performance" result so frontend can show it */
      results.push({
        input: '(large input — complexity test)',
        expected: `Runs in < ${cSpec.timeLimit}ms`,
        actual: `Took ${perfRun.ms > cSpec.timeLimit ? '>'+cSpec.timeLimit : perfRun.ms}ms`,
        passed: false,
        error: complexityResult.output,
        isComplexityTest: true,
      });
    }
  }

  const timestamp = new Date().toLocaleString('en-IN', {
    day:'2-digit', month:'short', year:'numeric',
    hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true,
  });

  /* Persist submission */
  store.sessions[idx] = {
    ...s, status: 'submitted',
    submission: { code, language, results, passed, total: results.length, allPassed, timestamp, complexityResult },
  };

  /* All passed (including complexity) → time out paired session */
  if (allPassed) {
    const pIdx = store.sessions.findIndex(x => x.id === s.pairedWith);
    if (pIdx >= 0 && !store.sessions[pIdx].submission?.allPassed) {
      store.sessions[pIdx] = { ...store.sessions[pIdx], timedOut: true, status: 'timedout' };
    }
  }

  res.json({ passed, total: results.length, allPassed, timestamp, results, complexityResult });
});

module.exports = router;
