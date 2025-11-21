#!/bin/bash

# Start All Services Script
# Usage: ./start-all.sh

echo "🚀 Starting Prestine Car Wash Voice Agent System..."
echo ""

# Check if node_modules exist
if [ ! -d "backend/node_modules" ]; then
  echo "📦 Installing backend dependencies..."
  cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  cd frontend && npm install && cd ..
fi

if [ -d "CallCatch" ] && [ ! -d "CallCatch/node_modules" ]; then
  echo "📦 Installing CallCatch dependencies..."
  cd CallCatch && npm install && cd ..
fi

echo ""
echo "✅ Dependencies installed"
echo ""
echo "Starting services in separate terminals..."
echo ""
echo "🔧 Backend (Port 4002)"
echo "🎨 Frontend (Port 5173)"
echo "📱 CallCatch (Port 4001)"
echo ""
echo "⚠️  Note: You'll need to start each service in a separate terminal:"
echo ""
echo "Terminal 1: cd backend && npm run dev"
echo "Terminal 2: cd frontend && npm run dev"
echo "Terminal 3: cd CallCatch && npm run dev"
echo ""
echo "Or use tmux/screen to run them all at once"
