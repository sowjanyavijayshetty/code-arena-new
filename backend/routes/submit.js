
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

const { spawnSync, execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');
const os   = require('os');

/* Wrap JS so readline() works in Node.js */
function wrapJS(code, input) {
  const lines = input.split('\n');
  return `const _lines=${JSON.stringify(lines)};let _li=0;
function readline(){return _lines[_li++]||'';}
${code}`;
}

/* Check if a binary exists on PATH */
function hasBin(bin) {
  try { execSync(`which ${bin} 2>/dev/null`); return true; } catch { return false; }
}

/* Try a single Judge0-compatible endpoint */
async function tryJudge0(url, key, code, language, input, timeoutSec) {
  const finalCode = language === 'javascript' ? wrapJS(code, input) : code;
  const r = await axios.post(
    `${url}/submissions?base64_encoded=false&wait=true`,
    {
      source_code: finalCode,
      language_id: LANG_IDS[language],
      stdin: input,
      cpu_time_limit: timeoutSec,
      wall_time_limit: timeoutSec + 1,
    },
    {
      headers: { 'Content-Type': 'application/json', ...(key ? { 'X-RapidAPI-Key': key } : {}) },
      timeout: 20000,
    }
  );
  const d  = r.data;
  const ms = Math.round((d.time || 0) * 1000);
  if (d.status?.id === 5)
    return { ok: false, output: `Time Limit Exceeded (>${timeoutSec}s)`, ms: (timeoutSec * 1000) + 1 };
  if (d.status?.id === 3)
    return { ok: true, output: (d.stdout || '').trim(), ms };
  return { ok: false, output: (d.compile_output || d.stderr || `Runtime error: ${d.status?.description}`).trim(), ms: 0 };
}


/* Piston API language names */
const PISTON_LANGS = {
  javascript: { language: 'javascript', version: '18.15.0' },
  python:     { language: 'python',     version: '3.10.0'  },
  java:       { language: 'java',       version: '15.0.2'  },
  c:          { language: 'c',          version: '10.2.0'  },
  cpp:        { language: 'c++',        version: '10.2.0'  },
  csharp:     { language: 'csharp',     version: '6.12.0'  },
};

/* Try Piston API — no key needed, completely free */
async function tryPiston(code, language, input, timeoutSec) {
  const lang = PISTON_LANGS[language];
  if (!lang) throw new Error(`Piston: unsupported language ${language}`);

  const finalCode = language === 'javascript' ? wrapJS(code, input) : code;

  const r = await axios.post(
    'https://emkc.org/api/v2/piston/execute',
    {
      language: lang.language,
      version:  lang.version,
      files: [{ content: finalCode }],
      stdin: input,
      run_timeout: timeoutSec * 1000,
    },
    { timeout: 30000 }
  );

  const run = r.data.run;
  if (!run) throw new Error('Piston: no run result in response');

  // exit code non-zero = runtime error
  if (run.code !== 0) {
    return { ok: false, output: (run.stderr || run.output || 'Runtime error').trim(), ms: 0 };
  }
  return { ok: true, output: (run.stdout || run.output || '').trim(), ms: 0 };
}
/* Run one test case — tries each Judge0 API in order, then falls back to local */
async function runCase(code, language, input, timeLimitMs) {
  const timeoutSec = timeLimitMs ? timeLimitMs / 1000 : 5;

  /* ── Build list of Judge0 APIs to try (primary + up to 3 backups) ── */
  const apis = [];
  if (process.env.JUDGE0_URL)  apis.push({ url: process.env.JUDGE0_URL,  key: process.env.JUDGE0_KEY  });
  if (process.env.JUDGE0_URL2) apis.push({ url: process.env.JUDGE0_URL2, key: process.env.JUDGE0_KEY2 });
  if (process.env.JUDGE0_URL3) apis.push({ url: process.env.JUDGE0_URL3, key: process.env.JUDGE0_KEY3 });

  for (const api of apis) {
    try {
      const result = await tryJudge0(api.url, api.key, code, language, input, timeoutSec);
      return result;
    } catch (e) {
      console.warn(`[judge0] ${api.url} failed (${e.message}) — trying next...`);
    }
  }

  if (apis.length > 0) {
    console.warn('[judge0] All APIs exhausted — trying Piston...');
  }

  /* ── Piston API fallback (free, no key needed) ────────────── */
  try {
    const result = await tryPiston(code, language, input, timeoutSec);
    console.log('[piston] Success');
    return result;
  } catch (e) {
    console.warn(`[piston] Failed (${e.message}) — falling back to local execution`);
  }

  /* ── Local execution fallback ─────────────────────────────── */
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-'));
  const start  = Date.now();

  try {

    /* JavaScript — run in-process, no compiler needed */
    if (language === 'javascript') {
      try {
        const lines = (input || '').split('\n'); let li = 0;
        const out = [];
        const fn = new Function('readline', 'console', wrapJS(code, input));
        fn(() => lines[li++] || '', { log: (...a) => out.push(a.map(String).join(' ')) });
        return { ok: true, output: out.join('\n'), ms: Date.now() - start };
      } catch(e) { return { ok: false, output: e.message, ms: 0 }; }
    }

    /* Python */
    if (language === 'python') {
      const bin = hasBin('python3') ? 'python3' : hasBin('python') ? 'python' : null;
      if (!bin) return { ok: false, output: 'Python not found on this server. Ask the organiser to install python3.', ms: 0 };
      const file = path.join(tmpDir, 'sol.py');
      fs.writeFileSync(file, code);
      const r = spawnSync(bin, [file], { input, timeout: (timeoutSec + 2) * 1000, encoding: 'utf8', cwd: tmpDir });
      if (r.status === null) return { ok: false, output: 'Time Limit Exceeded', ms: (timeLimitMs || 5000) + 1 };
      if (r.status !== 0)   return { ok: false, output: (r.stderr || 'Runtime error').trim(), ms: 0 };
      return { ok: true, output: (r.stdout || '').trim(), ms: Date.now() - start };
    }

    /* Java */
    if (language === 'java') {
      if (!hasBin('javac') || !hasBin('java'))
        return { ok: false, output: 'Java (javac/java) not found on this server. Ask the organiser to install JDK.', ms: 0 };
      const file = path.join(tmpDir, 'Main.java');
      fs.writeFileSync(file, code);
      const compile = spawnSync('javac', [file], { encoding: 'utf8', timeout: 20000, cwd: tmpDir });
      if (compile.status !== 0) return { ok: false, output: (compile.stderr || 'Compilation error').trim(), ms: 0 };
      const r = spawnSync('java', ['-cp', tmpDir, 'Main'], { input, timeout: (timeoutSec + 2) * 1000, encoding: 'utf8', cwd: tmpDir });
      if (r.status === null) return { ok: false, output: 'Time Limit Exceeded', ms: (timeLimitMs || 5000) + 1 };
      if (r.status !== 0)   return { ok: false, output: (r.stderr || 'Runtime error').trim(), ms: 0 };
      return { ok: true, output: (r.stdout || '').trim(), ms: Date.now() - start };
    }

    /* C */
    if (language === 'c') {
      if (!hasBin('gcc'))
        return { ok: false, output: 'GCC not found on this server. Ask the organiser to install gcc.', ms: 0 };
      const file = path.join(tmpDir, 'sol.c');
      const exe  = path.join(tmpDir, 'sol');
      fs.writeFileSync(file, code);
      const compile = spawnSync('gcc', [file, '-o', exe, '-lm', '-O2'], { encoding: 'utf8', timeout: 20000 });
      if (compile.status !== 0) return { ok: false, output: (compile.stderr || 'Compilation error').trim(), ms: 0 };
      const r = spawnSync(exe, [], { input, timeout: (timeoutSec + 2) * 1000, encoding: 'utf8' });
      if (r.status === null) return { ok: false, output: 'Time Limit Exceeded', ms: (timeLimitMs || 5000) + 1 };
      if (r.status !== 0)   return { ok: false, output: (r.stderr || 'Runtime error').trim(), ms: 0 };
      return { ok: true, output: (r.stdout || '').trim(), ms: Date.now() - start };
    }

    /* C++ */
    if (language === 'cpp') {
      if (!hasBin('g++'))
        return { ok: false, output: 'G++ not found on this server. Ask the organiser to install g++.', ms: 0 };
      const file = path.join(tmpDir, 'sol.cpp');
      const exe  = path.join(tmpDir, 'sol');
      fs.writeFileSync(file, code);
      const compile = spawnSync('g++', [file, '-o', exe, '-lm', '-O2', '-std=c++17'], { encoding: 'utf8', timeout: 20000 });
      if (compile.status !== 0) return { ok: false, output: (compile.stderr || 'Compilation error').trim(), ms: 0 };
      const r = spawnSync(exe, [], { input, timeout: (timeoutSec + 2) * 1000, encoding: 'utf8' });
      if (r.status === null) return { ok: false, output: 'Time Limit Exceeded', ms: (timeLimitMs || 5000) + 1 };
      if (r.status !== 0)   return { ok: false, output: (r.stderr || 'Runtime error').trim(), ms: 0 };
      return { ok: true, output: (r.stdout || '').trim(), ms: Date.now() - start };
    }

    /* C# */
    if (language === 'csharp') {
      const dotnet = hasBin('dotnet');
      const mcs    = hasBin('mcs');
      const mono   = hasBin('mono');
      if (!dotnet && !(mcs && mono))
        return { ok: false, output: 'C# runtime not found. Ask the organiser to install dotnet or mono.', ms: 0 };

      if (mcs && mono) {
        /* Mono path — faster for small programs */
        const file = path.join(tmpDir, 'sol.cs');
        const exe  = path.join(tmpDir, 'sol.exe');
        fs.writeFileSync(file, code);
        const compile = spawnSync('mcs', ['-out:' + exe, file], { encoding: 'utf8', timeout: 20000 });
        if (compile.status !== 0) return { ok: false, output: (compile.stderr || 'Compilation error').trim(), ms: 0 };
        const r = spawnSync('mono', [exe], { input, timeout: (timeoutSec + 2) * 1000, encoding: 'utf8' });
        if (r.status === null) return { ok: false, output: 'Time Limit Exceeded', ms: (timeLimitMs || 5000) + 1 };
        if (r.status !== 0)   return { ok: false, output: (r.stderr || 'Runtime error').trim(), ms: 0 };
        return { ok: true, output: (r.stdout || '').trim(), ms: Date.now() - start };
      }

      /* dotnet path */
      const projDir = tmpDir;
      fs.writeFileSync(path.join(projDir, 'Program.cs'), code);
      fs.writeFileSync(path.join(projDir, 'app.csproj'),
        `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net8.0</TargetFramework></PropertyGroup></Project>`);
      const build = spawnSync('dotnet', ['build', '-o', path.join(projDir, 'out'), '--nologo', '-v', 'q'],
        { encoding: 'utf8', timeout: 40000, cwd: projDir });
      if (build.status !== 0) return { ok: false, output: (build.stderr || build.stdout || 'Build error').trim(), ms: 0 };
      const r = spawnSync('dotnet', [path.join(projDir, 'out', 'app.dll')],
        { input, timeout: (timeoutSec + 2) * 1000, encoding: 'utf8', cwd: projDir });
      if (r.status === null) return { ok: false, output: 'Time Limit Exceeded', ms: (timeLimitMs || 5000) + 1 };
      if (r.status !== 0)   return { ok: false, output: (r.stderr || 'Runtime error').trim(), ms: 0 };
      return { ok: true, output: (r.stdout || '').trim(), ms: Date.now() - start };
    }

    return { ok: false, output: `Unsupported language: ${language}`, ms: 0 };

  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
  }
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
