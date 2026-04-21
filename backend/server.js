require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const app     = express();
const PORT    = process.env.PORT || 4000;

const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000',
].filter(Boolean);

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error('CORS not allowed'));
  },
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','x-admin-token'],
}));

app.use(express.json());
app.use((req, _, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.use('/api/admin',     require('./routes/admin'));
app.use('/api/questions', require('./routes/questions'));
app.use('/api/sessions',  require('./routes/sessions'));
app.use('/api/submit',    require('./routes/submit'));

app.get('/api/health', (_, res) => res.json({ ok: true, ts: new Date().toISOString() }));

app.listen(PORT, () => console.log(`🚀 Backend running on port ${PORT}`));
module.exports = app;
