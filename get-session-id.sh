#!/bin/bash

# Get current session ID for use with Claude Desktop

if [ ! -f .current-session.json ]; then
    echo "❌ No active session found"
    echo ""
    echo "Create a stream first:"
    echo "  node start-obs-stream.js \"Your prompt\""
    exit 1
fi

SESSION_ID=$(cat .current-session.json | grep -o '"session_id":"[^"]*' | cut -d'"' -f4)
PLAYBACK_URL=$(cat .current-session.json | grep -o '"playback_url":"[^"]*' | cut -d'"' -f4)
WHIP_URL=$(cat .current-session.json | grep -o '"whip_url":"[^"]*' | cut -d'"' -f4)

echo ""
echo "📋 Current Stream Session"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Session ID:   $SESSION_ID"
echo ""
echo "WHIP URL:     $WHIP_URL"
echo ""
echo "Playback URL: $PLAYBACK_URL"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💬 Tell Claude:"
echo "   \"Check status for session $SESSION_ID\""
echo ""
echo "   Or:"
echo "   \"My session is $SESSION_ID, show me the playback URL\""
echo ""

