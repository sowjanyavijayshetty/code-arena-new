
const router   = require('express').Router();
const store    = require('../data/store');
const adminAuth = require('../middleware/auth');

/* POST /api/admin/login */
router.post('/login', (req, res) => {
  const { password } = req.body;
  if (password !== store.config.adminPassword)
    return res.status(401).json({ error: 'Invalid password' });
  res.json({ ok: true, token: store.config.adminPassword });
});

/* GET /api/admin/dashboard  — full live state, no cache */
router.get('/dashboard', adminAuth, (req, res) => {
  res.set('Cache-Control', 'no-store');
  const stats = {
    total:     store.sessions.length,
    waiting:   store.sessions.filter(s => s.status === 'waiting').length,
    active:    store.sessions.filter(s => s.status === 'active').length,
    submitted: store.sessions.filter(s => s.status === 'submitted').length,
    timedout:  store.sessions.filter(s => s.timedOut).length,
    solved:    store.sessions.filter(s => s.submission?.allPassed).length,
  };
  res.json({
    stats,
    sessions:  store.sessions,
    questions: store.questions,
    config:    { timerMinutes: store.config.timerMinutes },
  });
});

/* GET /api/admin/config */
router.get('/config', adminAuth, (req, res) => {
  res.json({ timerMinutes: store.config.timerMinutes });
});

/* PUT /api/admin/config */
router.put('/config', adminAuth, (req, res) => {
  const { timerMinutes, adminPassword } = req.body;
  if (typeof timerMinutes === 'number') store.config.timerMinutes = timerMinutes;
  if (adminPassword)                   store.config.adminPassword = adminPassword;
  res.json({ ok: true, timerMinutes: store.config.timerMinutes });
});

module.exports = router;
