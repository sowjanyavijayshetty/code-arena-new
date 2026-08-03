
const router    = require('express').Router();
const store     = require('../data/store');
const adminAuth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

/* Helper — get question data safe for participant (no full test cases) */
function safeQuestion(q) {
  if (!q) return null;
  return {
    id: q.id, title: q.title, description: q.description,
    difficulty: q.difficulty, starterCode: q.starterCode,
    sampleTestCases: q.testCases.slice(0, 2),
    totalTestCases: q.testCases.length,
  };
}

/* Helper — build the response payload for a session */
function sessionPayload(s) {
  const paired = store.sessions.find(x => x.id === s.pairedWith);
  const bothActive = s.loggedIn && (paired ? paired.loggedIn : false);
  const q = bothActive
    ? safeQuestion(store.questions[s.questionIndex] || store.questions[0])
    : null;
  return {
    session: {
      id:                    s.id,
      status:                s.status,
      timedOut:              s.timedOut,
      loggedIn:              s.loggedIn,
      bothLoggedIn:          bothActive,
      opponentLoggedIn:      paired ? paired.loggedIn : false,
    },
    question: q,
    config: { timerMinutes: store.config.timerMinutes },
  };
}

/* ── POST /api/sessions/:id/join
   Called ONCE when participant enters their session ID and clicks Join.
   - Checks the session exists and is not already taken.
   - Marks it loggedIn + active.
   - Returns full payload (question included if opponent is already in).    */
router.post('/:id/join', (req, res) => {
  const id  = req.params.id.toUpperCase();
  const idx = store.sessions.findIndex(s => s.id === id);

  if (idx < 0)
    return res.status(404).json({ error: 'Session not found. Check your session ID.' });

  const s = store.sessions[idx];

  /* Block if already taken by another live participant */
  if (s.loggedIn && s.status !== 'waiting')
    return res.status(423).json({ error: 'This session ID is already in use by another participant.' });

  /* Block if session was completed / timed out */
  if (s.timedOut || s.status === 'timedout')
    return res.status(410).json({ error: 'This session has already ended.' });

  /* Mark as joined */
  store.sessions[idx] = {
    ...s,
    loggedIn:  true,
    loginTime: new Date().toISOString(),
    status:    'active',
  };

  res.json(sessionPayload(store.sessions[idx]));
});

/* ── GET /api/sessions/:id/poll
   Pure read-only polling endpoint.  Returns current state — never mutates.
   Participants call this every 2 s after joining.                          */
router.get('/:id/poll', (req, res) => {
  const id  = req.params.id.toUpperCase();
  const s   = store.sessions.find(x => x.id === id);
  if (!s) return res.status(404).json({ error: 'Session not found' });
  res.set('Cache-Control', 'no-store');
  res.json(sessionPayload(s));
});

/* ── POST /api/sessions/:id/tabswitch
   Called by frontend whenever participant switches tab. Increments counter.  */
router.post('/:id/tabswitch', (req, res) => {
  const id  = req.params.id.toUpperCase();
  const idx = store.sessions.findIndex(s => s.id === id);
  if (idx < 0) return res.status(404).json({ error: 'Not found' });
  store.sessions[idx] = {
    ...store.sessions[idx],
    tabSwitches: (store.sessions[idx].tabSwitches || 0) + 1,
  };
  res.json({ tabSwitches: store.sessions[idx].tabSwitches });
});

/* ── POST /api/sessions/:id/leave
   Called by navigator.sendBeacon when the participant closes the tab.
   Only resets if the session hasn't been submitted/timed out yet.          */
router.post('/:id/leave', (req, res) => {
  const id  = req.params.id.toUpperCase();
  const idx = store.sessions.findIndex(s => s.id === id);
  if (idx < 0) return res.status(404).json({ error: 'Not found' });

  const s = store.sessions[idx];
  /* Don't free if already solved or competition ended */
  if (!s.submission?.allPassed && s.status !== 'timedout' && s.status !== 'submitted') {
    store.sessions[idx] = {
      ...s,
      loggedIn:  false,
      loginTime: null,
      status:    'waiting',
    };
  }
  res.json({ ok: true });
});

/* ─── ADMIN ROUTES ──────────────────────────────────────────────────────── */

/* GET /api/sessions  — all sessions */
router.get('/', adminAuth, (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(store.sessions);
});

/* POST /api/sessions/pair  — create a new session pair */
router.post('/pair', adminAuth, (req, res) => {
  const { questionIndex } = req.body;
  const qIdx = typeof questionIndex === 'number'
    ? questionIndex
    : Math.floor(store.sessions.length / 2) % Math.max(store.questions.length, 1);
  const n   = store.sessions.length;
  const id1 = 'S' + String(n + 1).padStart(2, '0');
  const id2 = 'S' + String(n + 2).padStart(2, '0');
  const now = new Date().toISOString();
  const s1  = { id: id1, pairedWith: id2, questionIndex: qIdx, status: 'waiting', loggedIn: false, loginTime: null, submission: null, timedOut: false, tabSwitches: 0, createdAt: now };
  const s2  = { id: id2, pairedWith: id1, questionIndex: qIdx, status: 'waiting', loggedIn: false, loginTime: null, submission: null, timedOut: false, tabSwitches: 0, createdAt: now };
  store.sessions.push(s1, s2);
  res.status(201).json([s1, s2]);
});

/* PATCH /api/sessions/:id  — admin actions */
router.patch('/:id', adminAuth, (req, res) => {
  const idx = store.sessions.findIndex(s => s.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Not found' });
  const { action, questionIndex } = req.body;
  const s = store.sessions[idx];

  if (action === 'reset') {
    store.sessions[idx] = { ...s, status: 'waiting', loggedIn: false, loginTime: null, submission: null, timedOut: false, tabSwitches: 0 };

  } else if (action === 'timeout') {
    const pIdx = store.sessions.findIndex(x => x.id === s.pairedWith);
    store.sessions[idx] = { ...s, timedOut: true, status: 'timedout' };
    if (pIdx >= 0) store.sessions[pIdx] = { ...store.sessions[pIdx], timedOut: true, status: 'timedout' };

  } else if (typeof questionIndex === 'number') {
    const pIdx = store.sessions.findIndex(x => x.id === s.pairedWith);
    store.sessions[idx] = { ...s, questionIndex };
    if (pIdx >= 0) store.sessions[pIdx] = { ...store.sessions[pIdx], questionIndex };
  }

  res.json(store.sessions[idx]);
});

/* DELETE /api/sessions/:id  — delete both sessions in a pair */
router.delete('/:id', adminAuth, (req, res) => {
  const s = store.sessions.find(x => x.id === req.params.id);
  if (!s) return res.status(404).json({ error: 'Not found' });
  const rm = new Set([s.id, s.pairedWith]);
  store.sessions = store.sessions.filter(x => !rm.has(x.id));
  res.json({ ok: true });
});

module.exports = router;
