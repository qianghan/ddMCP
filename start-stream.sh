#!/bin/bash

# Daydream MCP Stream Starter
# Starts the MCP server and creates a stream session for OBS

set -e

echo "🚀 Starting Daydream MCP Server..."
echo ""

# Kill any existing server on port 3000
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

# Start the server in background
cd "$(dirname "$0")"
npm run dev > server.log 2>&1 &
SERVER_PID=$!

echo "✓ Server starting (PID: $SERVER_PID)..."
sleep 3

# Check if server is running
if ! curl -s http://localhost:3000/health > /dev/null; then
    echo "❌ Server failed to start. Check server.log"
    exit 1
fi

echo "✓ Server is healthy"
echo ""

# Create a stream session via the Daydream API
echo "📡 Creating stream session..."
echo ""

# Default prompt (can be overridden by passing as argument)
PROMPT="${1:-A beautiful cyberpunk cityscape with neon lights and flying cars at night}"

# Call the API to start a stream
# Note: For OBS ingestion, we need to get the RTMP ingest details
RESPONSE=$(curl -s -X POST "https://api.daydream.live/v1/streams/ingest" \
  -H "Authorization: Bearer ${DAYDREAM_KEY:-sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh}" \
  -H "Content-Type: application/json" \
  -d "{
    \"model\": \"streamdiffusion-sdxl\",
    \"prompt_text\": \"$PROMPT\"
  }")

# Parse the response
SESSION_ID=$(echo "$RESPONSE" | grep -o '"id":"[^"]*' | cut -d'"' -f4)
INGEST_URL=$(echo "$RESPONSE" | grep -o '"ingest_url":"[^"]*' | cut -d'"' -f4)
STREAM_KEY=$(echo "$RESPONSE" | grep -o '"stream_key":"[^"]*' | cut -d'"' -f4)
PLAYBACK_URL=$(echo "$RESPONSE" | grep -o '"playback_url":"[^"]*' | cut -d'"' -f4)

if [ -z "$SESSION_ID" ]; then
    echo "❌ Failed to create stream session"
    echo ""
    echo "API Response:"
    echo "$RESPONSE"
    exit 1
fi

echo "✅ Stream session created!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📺 OBS STREAMING CONFIGURATION"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Session ID:    $SESSION_ID"
echo ""
echo "RTMP Server:   $INGEST_URL"
echo "Stream Key:    $STREAM_KEY"
echo ""
echo "Playback URL:  $PLAYBACK_URL"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🎬 OBS SETUP INSTRUCTIONS:"
echo ""
echo "1. Open OBS Studio"
echo "2. Go to Settings → Stream"
echo "3. Set Service to: Custom"
echo "4. Set Server to: $INGEST_URL"
echo "5. Set Stream Key to: $STREAM_KEY"
echo "6. Click OK, then Start Streaming"
echo ""
echo "🔥 Active Prompt: \"$PROMPT\""
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 Useful Commands:"
echo ""
echo "  # Check stream status:"
echo "  curl http://localhost:3000/mcp -X POST -H 'Content-Type: application/json' \\"
echo "    -d '{\"method\":\"tools/call\",\"params\":{\"name\":\"get_status\",\"arguments\":{\"session_id\":\"$SESSION_ID\"}}}'"
echo ""
echo "  # Stop the stream:"
echo "  curl http://localhost:3000/mcp -X POST -H 'Content-Type: application/json' \\"
echo "    -d '{\"method\":\"tools/call\",\"params\":{\"name\":\"stop_stream\",\"arguments\":{\"session_id\":\"$SESSION_ID\"}}}'"
echo ""
echo "  # Update the prompt:"
echo "  ./update-prompt.sh \"$SESSION_ID\" \"Your new prompt here\""
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Server is running. Press Ctrl+C to stop."
echo ""

# Save session info for later use
cat > .current-session << EOF
SESSION_ID=$SESSION_ID
INGEST_URL=$INGEST_URL
STREAM_KEY=$STREAM_KEY
PLAYBACK_URL=$PLAYBACK_URL
EOF

# Keep the script running (server is in background)
tail -f server.log
