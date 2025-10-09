# 🚀 Quick Start Guide

Get your Daydream MCP server running, connect OBS, and use Claude to control AI stream transformations in **under 10 minutes**.

---

## 📋 Prerequisites

- ✅ **Node.js 18+** installed
- ✅ **OBS Studio 30+** (for WHIP protocol support)
- ✅ **Claude Desktop** app installed
- ✅ Internet connection (for Daydream API)

---

## Part 1: Start the MCP Server (2 minutes)

### Step 1: Install Dependencies

```bash
cd /Users/qianghan/Downloads/MCP
npm install
```

### Step 2: Verify Environment

The `.env` file is already created with your API key:
```bash
cat .env
```

Should show:
```
DAYDREAM_URL=https://api.daydream.live
DAYDREAM_KEY=sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh
```

### Step 3: Start the Server

```bash
npm run dev
```

You should see:
```
🚀 Daydream MCP Server running!

   MCP Endpoint: http://localhost:3000/mcp
   Health Check: http://localhost:3000/health

   Ready for Claude Desktop connection!
```

**✅ Keep this terminal open** - the server needs to stay running.

---

## Part 2: Connect Your LLM Client (3 minutes)

Choose one or more clients to connect to your MCP server:

### Option A: Claude Desktop

### Step 1: Open Claude Desktop Config

**On macOS:**
```bash
open ~/Library/Application\ Support/Claude/claude_desktop_config.json
```

**On Windows:**
```powershell
notepad %APPDATA%\Claude\claude_desktop_config.json
```

**On Linux:**
```bash
nano ~/.config/Claude/claude_desktop_config.json
```

### Step 2: Add MCP Server Configuration

Add this to your config file:

```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": [
        "-y",
        "tsx",
        "/Users/qianghan/Downloads/MCP/src/stdio-server.ts"
      ],
      "env": {
        "DAYDREAM_URL": "https://api.daydream.live",
        "DAYDREAM_KEY": "sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh"
      }
    }
  }
}
```

**Important:** Replace the path with your actual project path if different.

If you already have other MCP servers, add the `"daydream"` entry to your existing `mcpServers` object.

**Note:** Claude Desktop uses stdio transport, so it spawns the server automatically - you don't need to run `npm run dev` separately!

### Step 3: Restart Claude Desktop

1. Quit Claude Desktop completely
2. Reopen Claude Desktop
3. Wait a few seconds for it to connect

### Step 4: Verify Connection

In Claude Desktop, type:
```
What tools do you have access to?
```

Claude should mention:
- `start_stream`
- `update_prompt`
- `get_status`
- `stop_stream`

**✅ Claude is now connected to Daydream API!**

---

### Option B: Cursor IDE

Cursor has built-in MCP support for AI-powered coding with Daydream tools.

#### Step 1: Open Cursor Settings

1. Open **Cursor IDE**
2. Go to **Settings** (Cmd+, on macOS, Ctrl+, on Windows/Linux)
3. Search for **"MCP"** or **"Model Context Protocol"**

#### Step 2: Add MCP Server

In Cursor Settings, find the MCP configuration section and add:

```json
{
  "mcpServers": {
    "daydream": {
      "command": "node",
      "args": ["/Users/qianghan/Downloads/MCP/src/server.ts"],
      "env": {
        "DAYDREAM_URL": "https://api.daydream.live",
        "DAYDREAM_KEY": "sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh"
      }
    }
  }
}
```

Or use the HTTP transport:

```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

#### Step 3: Restart Cursor

1. Close Cursor completely
2. Reopen Cursor
3. The MCP server will connect automatically

#### Step 4: Use in Chat

In Cursor's AI chat (Cmd+L or Ctrl+L):
```
You: "Use the Daydream tools to start a stream with cyberpunk aesthetic"

Cursor AI: [Uses start_stream tool to create the stream]
```

**✅ Cursor is now connected to Daydream API!**

---

### Option C: ChatGPT Desktop

ChatGPT Desktop app supports MCP servers for extended capabilities.

#### Step 1: Locate ChatGPT Config

**On macOS:**
```bash
open ~/Library/Application\ Support/ChatGPT/config.json
```

**On Windows:**
```powershell
notepad %APPDATA%\ChatGPT\config.json
```

**On Linux:**
```bash
nano ~/.config/ChatGPT/config.json
```

If the file doesn't exist, create it.

#### Step 2: Add MCP Server Configuration

ChatGPT Desktop can use **either stdio or HTTP transport**. Choose one:

**Option A: stdio transport (recommended - auto-starts)**

```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": [
        "-y",
        "tsx",
        "/Users/qianghan/Downloads/MCP/src/stdio-server.ts"
      ],
      "env": {
        "DAYDREAM_URL": "https://api.daydream.live",
        "DAYDREAM_KEY": "sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh"
      }
    }
  }
}
```

**Important:** Update the path if your project is in a different location.

**Note:** With stdio transport, ChatGPT spawns the server automatically - you don't need to run `npm run dev` separately!

**Option B: HTTP transport (if you prefer running server manually)**

```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp",
      "name": "Daydream AI Streaming",
      "description": "Control Daydream AI video transformations"
    }
  }
}
```

**Note:** With HTTP transport, you must run `npm run dev` first to start the server.

#### Step 3: Restart ChatGPT Desktop

1. Quit ChatGPT Desktop completely
2. Reopen ChatGPT Desktop
3. Wait for MCP connection (may take a few seconds)

#### Step 4: Verify Connection

In ChatGPT, type:
```
What MCP tools do you have access to?
```

ChatGPT should list:
- `start_stream` - Start Daydream AI stream
- `update_prompt` - Update stream parameters
- `get_status` - Get stream status
- `stop_stream` - Stop stream

#### Step 5: Use Daydream Tools

Example conversation:
```
You: "Start a Daydream stream that makes everything look 
     like an oil painting"

ChatGPT: I'll create that stream for you using the Daydream API.
         [Calls start_stream with oil painting prompt]
         Stream created! Session ID: str_abc123
         WHIP URL: https://ai.livepeer.com/...
         Playback: https://lvpr.tv/?v=xyz789
```

**✅ ChatGPT is now connected to Daydream API!**

---

### Comparison: Which Client to Use?

| Feature | Claude Desktop | Cursor IDE | ChatGPT Desktop | Roo Code |
|---------|---------------|------------|-----------------|----------|
| **Best For** | Conversation | Coding + streaming | General use | Automation |
| **Setup** | Very Easy | Easy | Very Easy | Easy |
| **MCP Support** | Native | Native | Native | Native |
| **Transport** | stdio | HTTP | stdio or HTTP | HTTP |
| **Auto-start** | ✅ | ❌ | ✅ (stdio) | ❌ |
| **Streaming Control** | ✅ | ✅ | ✅ | ✅ |

**Recommendation:**
- **Claude Desktop**: Best for conversational stream control (stdio auto-starts)
- **Cursor IDE**: Best if you're coding and want AI streaming (HTTP)
- **ChatGPT Desktop**: Good alternative to Claude (stdio auto-starts recommended)
- **Roo Code**: Best for automated workflows (HTTP)
- **All Four**: You can connect all simultaneously!

---

## Part 3: Set Up OBS Streaming (3 minutes)

### Step 1: Create a Stream Session

In your terminal (new tab, keep server running):

```bash
cd /Users/qianghan/Downloads/MCP
node start-obs-stream.js "Cyberpunk city with neon lights and rain"
```

**Copy the output** - you'll need:
- **WHIP URL**: `https://ai.livepeer.com/live/video-to-video/stk_xxx/whip`
- **Playback URL**: `https://lvpr.tv/?v=xxx`

### Step 2: Configure OBS Studio 30+

1. Open **OBS Studio**
2. Go to **Settings** (bottom right)
3. Click **Stream** (left sidebar)
4. Configure:
   - **Service:** Select `WHIP`
   - **Server:** Paste your WHIP URL
   - **Bearer Token:** Leave **BLANK**
5. Click **OK**

### Step 3: Add Video Source

1. In OBS, click **+** under Sources
2. Choose one:
   - **Video Capture Device** (for webcam)
   - **Display Capture** (for screen)
   - **Window Capture** (for specific window)
3. Position/resize your source as desired

### Step 4: Start Streaming

1. Click **Start Streaming** in OBS
2. Wait 10-15 seconds for initialization

### Step 5: Watch Your AI Stream

```bash
npm run watch
```

This opens your AI-transformed stream in the browser!

**✅ OBS is now streaming to Daydream AI!**

---

## Part 4: Control with Your LLM Client (2 minutes)

Now you can use **natural language** to control your stream through your connected client (Claude, Cursor, or ChatGPT)!

### Example Conversations:

#### Start a New Stream
```
You: "Create a new Daydream stream with the prompt: 
     'Van Gogh oil painting with swirling brushstrokes'"

Claude: I'll start a stream with that artistic prompt.
        [Calls start_stream tool]
        Stream created! Session ID: str_abc123
```

#### Check Stream Status
```
You: "What's the status of my current stream?"

Claude: Let me check...
        [Calls get_status tool]
        Your stream is running on pipeline pip_SD-turbo
        Playback URL: https://lvpr.tv/?v=xyz789
```

#### Update Prompt (Live!)
```
You: "Change the stream to look like a watercolor painting"

Claude: I'll update the prompt for you.
        [Calls update_prompt tool]
        Done! Your stream now has a watercolor style.
```

#### Stop Stream
```
You: "Stop my active stream"

Claude: [Calls stop_stream tool]
        Note: Streams auto-expire after inactivity.
        Your local session has been cleaned up.
```

---

## 🎯 Complete Workflow Example

Here's a typical session combining everything:

### Terminal 1: MCP Server
```bash
npm run dev
# Leave running
```

### Terminal 2: Create Stream
```bash
node start-obs-stream.js "Anime style with vibrant colors"
# Copy WHIP URL
```

### OBS: Configure & Stream
1. Paste WHIP URL in Settings → Stream
2. Add video source (webcam/screen)
3. Click "Start Streaming"

### Browser: Watch
```bash
npm run watch
```

### LLM Client: Control

**In Claude Desktop / ChatGPT:**
```
You: "Hey, check my stream status"
AI: [Shows status with playback URL]

You: "Make it look more like a comic book style"
AI: [Updates prompt to comic book style]

You: "What's the playback URL again?"
AI: [Retrieves and shows URL]
```

**In Cursor IDE (Chat):**
```
You: "Check my Daydream stream and tell me the playback URL"
Cursor: [Calls get_status, shows details and URL]

You: "Update the stream to a watercolor style"
Cursor: [Calls update_prompt with watercolor description]
```

---

## 🎨 Prompt Ideas for Your LLM

Try asking Claude, Cursor, or ChatGPT:

1. **Start Streams:**
   - "Start a Daydream stream that makes everything look like a Pixar movie"
   - "Create a stream with a dystopian cyberpunk aesthetic"
   - "Start a stream that transforms video into a pencil sketch"

2. **Update Styles:**
   - "Change my stream to have a retro 80s VHS look"
   - "Make it look like a romantic sunset scene"
   - "Update the prompt to medieval fantasy art style"

3. **Get Information:**
   - "What's my stream's playback URL?"
   - "Is my stream still running?"
   - "Show me the stream details"

4. **Complex Requests:**
   - "Start a stream with a magical forest theme, then tell me the playback URL"
   - "Check if my stream is running, and if so, change it to noir film style"

---

## 💡 Pro Tips

### Tip 1: Session Management
All commands use the **saved session** automatically:
```bash
npm run status   # Uses last created stream
npm run playback # Gets URL for last stream
npm run update "New prompt"  # Updates last stream
```

### Tip 2: Direct Commands (Without Claude)
You can also use terminal commands directly:
```bash
# Watch stream
npm run watch

# Get playback URL
npm run playback

# Check status
npm run status

# Update prompt
npm run update "New artistic style"

# Stop/cleanup
npm run stop
```

### Tip 3: Multiple Streams
To run multiple streams:
1. Create first stream, note the session ID
2. Create second stream with different prompt
3. Use session IDs to manage them separately:
```bash
node check-status.js str_abc123
node update-prompt.js str_abc123 "New prompt"
```

### Tip 4: OBS Optimization
For best results:
- **Resolution:** 1280x720 (good quality, lower latency)
- **FPS:** 30
- **Bitrate:** 2500-5000 Kbps
- **Encoder:** Hardware encoder (NVENC/QuickSync)

---

## 🔧 Troubleshooting

### Server Won't Start
```bash
# Kill any process on port 3000
lsof -ti:3000 | xargs kill -9

# Try again
npm run dev
```

### LLM Client Can't See Tools

**Claude Desktop:**
1. Verify config file path
2. Check JSON syntax (use a validator)
3. Restart Claude Desktop completely
4. Check server is running: `curl http://localhost:3000/health`

**Cursor IDE:**
1. Open Settings → Search "MCP"
2. Verify server configuration
3. Restart Cursor completely
4. Check Cursor logs: Help → Toggle Developer Tools

**ChatGPT Desktop:**
1. Verify config.json location and syntax
2. Restart ChatGPT Desktop
3. Check if MCP features are enabled in your account
4. Verify server is running: `curl http://localhost:3000/health`

### OBS Can't Connect
1. **Verify OBS 30+**: Help → About OBS Studio
2. **Check WHIP URL**: No typos, complete URL
3. **Bearer Token**: Must be **blank**
4. **Internet**: Stable connection required

### Stream Not Transforming
1. Wait 15-20 seconds after starting
2. Check status: `npm run status`
3. Verify you're streaming in OBS (green indicator)
4. Check playback URL in browser

### API Errors
```bash
# Verify API key
cat .env | grep DAYDREAM_KEY

# Test connection
curl -H "Authorization: Bearer $(grep DAYDREAM_KEY .env | cut -d= -f2)" \
  https://api.daydream.live/v1/streams
```

---

## 📚 Next Steps

### Learn More
- **Complete OBS Guide:** [OBS-SETUP.md](./OBS-SETUP.md)
- **All Commands:** [COMMANDS.md](./COMMANDS.md)
- **API Details:** [API-COMPLIANCE.md](./API-COMPLIANCE.md)

### Experiment
- Try different AI prompts and styles
- Combine prompts: "cyberpunk meets Van Gogh"
- Adjust inference steps for quality
- Test different pipelines (SD-turbo, SDXL-turbo)

### Build
- Create custom Claude prompts
- Automate stream creation
- Build a dashboard
- Integrate with other tools

---

## 📞 Quick Reference

### Essential Commands
```bash
npm run dev              # Start MCP server
node start-obs-stream.js "prompt"  # Create stream
npm run watch            # Open playback in browser
npm run status           # Check stream
npm run update "prompt"  # Update live
npm run stop             # Cleanup
```

### Essential URLs
- **MCP Endpoint:** `http://localhost:3000/mcp`
- **Health Check:** `http://localhost:3000/health`
- **Playback Format:** `https://lvpr.tv/?v=<playback_id>`
- **API Docs:** [docs.daydream.live](https://docs.daydream.live)

### Essential Files
- **Config:** `.env` (API key)
- **Session:** `.current-session.json` (auto-saved)
- **Logs:** `server.log` (troubleshooting)

---

## ✅ Success Checklist

- [ ] Server running (`npm run dev`)
- [ ] LLM client connected (Claude/Cursor/ChatGPT - tools visible)
- [ ] Stream created (`node start-obs-stream.js`)
- [ ] OBS configured (WHIP service)
- [ ] OBS streaming (green indicator)
- [ ] Playback URL working (browser shows stream)
- [ ] LLM can control stream (test update_prompt)

---

## 🎉 You're All Set!

You now have:
- ✅ MCP server running locally
- ✅ LLM client(s) connected to Daydream API (Claude/Cursor/ChatGPT)
- ✅ OBS streaming via WHIP protocol
- ✅ Real-time AI video transformation
- ✅ Natural language control through your chosen LLM

**Try it now:**
```
Ask your LLM: "Check my stream status and update it to look like a Studio Ghibli movie"
```

Works in:
- Claude Desktop
- Cursor IDE (Cmd+L / Ctrl+L for chat)
- ChatGPT Desktop

---

**Created:** October 9, 2025  
**MCP Server:** http://localhost:3000/mcp  
**Status:** ✅ Ready for Production
