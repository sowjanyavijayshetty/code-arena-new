
const router    = require('express').Router();
const store     = require('../data/store');
const adminAuth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

/* GET /api/questions  — public, hides all test cases */
router.get('/', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(store.questions.map(q => ({
    id: q.id, title: q.title, description: q.description,
    difficulty: q.difficulty, starterCode: q.starterCode,
    sampleTestCases: q.testCases.slice(0, 2),
    totalTestCases: q.testCases.length,
  })));
});

/* GET /api/questions/all  — admin, includes test cases */
router.get('/all', adminAuth, (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(store.questions);
});

/* POST /api/questions  — admin create */
router.post('/', adminAuth, (req, res) => {
  const { title, description, difficulty, starterCode, testCases } = req.body;
  if (!title || !testCases?.length)
    return res.status(400).json({ error: 'title and testCases required' });
  const q = {
    id: 'q' + uuid().slice(0,8),
    title, description: description || '',
    difficulty: difficulty || 'Medium',
    starterCode: starterCode || {},
    testCases,
  };
  store.questions.push(q);
  res.status(201).json(q);
});

/* PUT /api/questions/:id  — admin update */
router.put('/:id', adminAuth, (req, res) => {
  const i = store.questions.findIndex(q => q.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Not found' });
  store.questions[i] = { ...store.questions[i], ...req.body, id: req.params.id };
  res.json(store.questions[i]);
});

/* DELETE /api/questions/:id  — admin delete */
router.delete('/:id', adminAuth, (req, res) => {
  const i = store.questions.findIndex(q => q.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Not found' });
  store.questions.splice(i, 1);
  res.json({ ok: true });
});

module.exports = router;
