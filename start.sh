#!/bin/bash
echo "🚀 Starting Code Crest..."
cd backend && npm install --silent && node server.js &
cd frontend && npm install --silent && npm start &
echo "Backend: http://localhost:4000  |  Frontend: http://localhost:3000"
wait
