# Daydream MCP Server

**Transform video streams in real-time with AI using Claude Desktop, ChatGPT, or Cursor IDE.**

Turn your webcam, screen share, or OBS stream into AI-generated art, anime, or any style you can imagine - all controlled through natural language.

---

## 🎬 What Is This?

A **Model Context Protocol (MCP)** server that connects AI assistants (Claude, ChatGPT, Cursor) to the [Daydream API](https://daydream.live) for real-time video transformation.

**What you can do:**
- Start AI video streams with natural language
- Update styles mid-stream ("make it more cyberpunk")
- Add advanced controls (ControlNets, IP-Adapter, etc.)
- Stream from OBS 30+ with WHIP protocol

---

## ⚡ Quick Start (5 minutes)

### **1. Install**
```bash
git clone <this-repo>
cd MCP
npm install
```

### **2. Configure**
Create `.env` file:
```bash
DAYDREAM_KEY=your_api_key_here
```
Get your key at: https://daydream.live

### **3. Choose Your Client**

#### **Option A: Claude Desktop** (Recommended)
Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": ["-y", "tsx", "/absolute/path/to/MCP/src/stdio-server.ts"],
      "env": {
        "DAYDREAM_KEY": "your_key_here"
      }
    }
  }
}
```
Restart Claude Desktop. Done!

[→ Detailed Claude Setup](./docs/getting-started/claude-desktop.md)

#### **Option B: ChatGPT Desktop**
Similar to Claude - see [ChatGPT Setup Guide](./docs/getting-started/chatgpt.md)

#### **Option C: Cursor IDE**
Start server: `npm run dev`  
Then configure Cursor - see [Cursor Setup Guide](./docs/getting-started/cursor.md)

---

## 💬 Try It Out

Once connected, try these commands:

```
"Start a new stream with cyberpunk aesthetic"

"Update the stream to anime style with vibrant colors"

"Add depth ControlNet to preserve 3D structure"

"Change resolution to 1024x1024"

"Add negative prompt: blurry, distorted"
```

That's it! The AI handles the rest.

---

## 📖 Documentation

### **Getting Started:**
- [Installation & Setup](./docs/getting-started/installation.md)
- [Claude Desktop Setup](./docs/getting-started/claude-desktop.md)
- [ChatGPT Setup](./docs/getting-started/chatgpt.md)
- [Cursor IDE Setup](./docs/getting-started/cursor.md)

### **Usage Guides:**
- [Basic Usage](./docs/guides/basic-usage.md) - Start, update, stop streams
- [Advanced Features](./docs/guides/advanced-features.md) - ControlNets, IP-Adapter
- [OBS Streaming](./docs/guides/obs-streaming.md) - Stream from OBS 30+

### **Reference:**
- [Available Tools](./docs/reference/tools.md) - Complete tool reference
- [Parameters](./docs/reference/parameters.md) - All parameters explained

### **Troubleshooting:**
- [Common Issues](./docs/troubleshooting/common-issues.md)
- [Debugging Guide](./docs/troubleshooting/debugging.md)

---

## 🎥 OBS Streaming

Stream from OBS 30+ with WHIP protocol:

```bash
node start-obs-stream.js "cyberpunk cityscape"
```

Copy the WHIP URL to OBS → Settings → Stream → WHIP.

[→ Complete OBS Setup Guide](./docs/guides/obs-streaming.md)

---

## 🛠️ Available Tools

The MCP provides 6 tools for AI assistants:

| Tool | Purpose | When to Use |
|------|---------|-------------|
| `start_stream` | Create new stream (basic) | Simple streams |
| `start_stream_advanced` | Create new stream (advanced) | With ControlNets, IP-Adapter |
| `update_prompt` | Update stream (basic) | Change prompt/quality |
| `update_prompt_advanced` | Update stream (advanced) | Change ControlNets, etc. |
| `get_status` | Check stream status | Get URLs, check health |
| `stop_stream` | Stop stream | End streaming |

[→ Detailed Tool Reference](./docs/reference/tools.md)

---

## 🔧 Commands

```bash
npm run dev          # Start HTTP server (for Cursor)
npm test            # Run tests
npm run test:merge  # Test parameter merging logic

# Helper scripts (require active stream):
npm run status      # Check stream status
npm run playback    # Get playback URL
npm run watch       # Open playback in browser
npm run update      # Update stream prompt
npm run stop        # Stop stream
```

---

## 💡 Examples

**Start a simple stream:**
```
"Start a stream with watercolor painting style"
```

**Update with advanced features:**
```
"Add depth ControlNet at scale 0.7 to preserve 3D structure"
```

**Batch updates:**
```
"Update the stream with:
 - Negative prompt: blur, distortion
 - Resolution: 768x768
 - ControlNet scale: 0.9"
```

[→ More Examples](./docs/guides/basic-usage.md#examples)

---

## ⚠️ Requirements

- **Node.js** 18+ (uses native fetch)
- **Daydream API Key** (get at https://daydream.live)
- **OBS Studio 30+** (optional, for WHIP streaming)
- **Claude Desktop / ChatGPT / Cursor** (pick one)

---

## 🐛 Troubleshooting

**Common issues:**

- **"Authentication failed"** → Check `DAYDREAM_KEY` in `.env`
- **"Stream not ready"** → Wait 10-30 seconds after creating
- **"Claude can't connect"** → Check absolute path in config
- **"No tools showing"** → Restart Claude Desktop completely

[→ Full Troubleshooting Guide](./docs/troubleshooting/common-issues.md)

---

## 📊 Status

**Version:** 0.2.1  
**Status:** Beta - Core features working, production hardening in progress

**What works:**
- ✅ 6 MCP tools (start, update, status, stop)
- ✅ Smart parameter merging for mid-stream updates
- ✅ Advanced features (ControlNets, IP-Adapter, etc.)
- ✅ OBS 30+ WHIP streaming
- ✅ All major AI clients (Claude, ChatGPT, Cursor)

**In progress:**
- 🔄 Enhanced logging & debugging
- 🔄 Better error messages
- 🔄 Input validation
- 🔄 Performance monitoring

See [CHANGELOG.md](./CHANGELOG.md) for version history.

---

## 🤝 Contributing

See [docs/development/contributing.md](./docs/development/contributing.md)

---

## 📄 License

MIT

---

## 🔗 Links

- **Daydream API:** https://daydream.live
- **Daydream Docs:** https://docs.daydream.live
- **MCP Specification:** https://modelcontextprotocol.io
- **Get Help:** [Troubleshooting Guide](./docs/troubleshooting/common-issues.md)

---

**Need help?** Check the [documentation](./docs/) or [common issues guide](./docs/troubleshooting/common-issues.md).
