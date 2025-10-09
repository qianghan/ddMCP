# Quick Command Reference

All available commands for managing your Daydream MCP server and streams.

---

## 🎬 Stream Creation

```bash
# Start stream with WHIP URL for OBS
node start-obs-stream.js "Your AI prompt here"

# Example
node start-obs-stream.js "Cyberpunk city with neon lights"
```

**Output:**
- Session ID
- WHIP URL (for OBS configuration)
- Playback URL (auto-generated: `https://lvpr.tv/?v=<id>`)

---

## 📺 Watch Stream

### Quick Watch (Opens in Browser)
```bash
npm run watch
```
Opens the playback URL automatically in your default browser.

### Get Playback URL
```bash
npm run playback
```
Displays the playback URL without opening browser.

### Manual Usage
```bash
# Get URL for saved session
node get-playback.js

# Get URL for specific session
node get-playback.js str_abc123xyz

# Open saved session in browser
node get-playback.js --open

# Open specific session in browser
node get-playback.js str_abc123xyz --open
```

---

## 🔧 Stream Management

### Check Status
```bash
npm run status
```
Shows stream details, WHIP URL, playback URL, and pipeline info.

### Update Prompt (Live)
```bash
npm run update "New AI prompt here"
```
Changes the AI transformation in real-time without restarting.

### Stop Stream
```bash
npm run stop
```
Cleans up local session file. Streams auto-expire after inactivity.

---

## 🖥️ Server Management

### Start Development Server
```bash
npm run dev
```
Starts the MCP server with auto-reload on file changes.

### Start Production Server
```bash
npm start
```
Starts the MCP server in production mode.

### Health Check
```bash
curl http://localhost:3000/health
```
Returns `{"ok":true}` if server is running.

---

## 📋 Complete Workflow Example

```bash
# 1. Start a stream
node start-obs-stream.js "Magical forest with glowing mushrooms"

# 2. Copy WHIP URL to OBS (shown in output)
#    OBS → Settings → Stream → Service: WHIP → Paste URL

# 3. Start streaming in OBS

# 4. Watch your stream
npm run watch

# 5. Update the prompt live
npm run update "Sunset over mountains"

# 6. Check status
npm run status

# 7. Stop when done
npm run stop
```

---

## 🎯 npm Scripts Summary

| Command | Description |
|---------|-------------|
| `npm run dev` | Start MCP server (development) |
| `npm start` | Start MCP server (production) |
| `npm run obs` | Start OBS stream session |
| `npm run watch` | Open playback URL in browser |
| `npm run playback` | Display playback URL |
| `npm run status` | Check stream status |
| `npm run update "prompt"` | Update AI prompt |
| `npm run stop` | Clean up local session |

---

## 🔑 Direct Script Usage

| Script | Purpose |
|--------|---------|
| `node start-obs-stream.js "prompt"` | Create new stream |
| `node get-playback.js [id] [--open]` | Get/open playback URL |
| `node check-status.js [id]` | Check stream status |
| `node update-prompt.js "prompt"` | Update prompt (uses saved session) |
| `node update-prompt.js <id> "prompt"` | Update specific session |
| `node stop-stream.js [id]` | Clean up session |

---

## 💡 Tips

- All commands without session ID use the **saved session** from `.current-session.json`
- Playback URL format: `https://lvpr.tv/?v=<output_playback_id>`
- Streams **auto-expire** after inactivity (no manual deletion needed)
- WHIP protocol requires **OBS 30+**
- Bearer Token field should be **left blank** in OBS

---

## 🆘 Troubleshooting Commands

```bash
# Check server health
curl http://localhost:3000/health

# View server logs
tail -f server.log

# Test MCP endpoint
npx @modelcontextprotocol/inspector
# Then connect to: http://localhost:3000/mcp

# Check saved session
cat .current-session.json
```

---

## 🔗 Quick Links

- **Main Documentation:** [README.md](./README.md)
- **OBS Setup Guide:** [OBS-SETUP.md](./OBS-SETUP.md)
- **Quick Start:** [QUICKSTART-OBS.md](./QUICKSTART-OBS.md)
- **API Compliance:** [API-COMPLIANCE.md](./API-COMPLIANCE.md)

---

**Last Updated:** October 9, 2025  
**MCP Server:** http://localhost:3000/mcp
