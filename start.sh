#!/bin/bash

# Get the base directory
BASE_DIR="/home/runner/workspace"

# Start backend in background on port 8000
cd $BASE_DIR/backend && PORT=8000 python app.py &
BACKEND_PID=$!

# Give backend time to start
sleep 3

# Start frontend on port 5000
cd $BASE_DIR/frontend && chmod +x node_modules/.bin/vite 2>/dev/null; npm run dev &
FRONTEND_PID=$!

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
