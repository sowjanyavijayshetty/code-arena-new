require('dotenv').config();

const express = require('express');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 4000;

// ✅ Allowed origins (Vercel + local)
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:3000"
];

// ✅ CORS setup
app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like Postman)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("CORS not allowed"));
    }
  },
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','x-admin-token']
}));

// ✅ Middleware
app.use(express.json());

// ✅ Logger
app.use((req, _, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ✅ Routes
app.use('/api/admin',     require('./routes/admin'));
app.use('/api/questions', require('./routes/questions'));
app.use('/api/sessions',  require('./routes/sessions'));
app.use('/api/submit',    require('./routes/submit'));

// ✅ Health check
app.get('/api/health', (_, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

// ✅ Start server (Render uses dynamic PORT)
app.listen(PORT, () => {
  console.log(`🚀 Backend running on port ${PORT}`);
});

module.exports = app;