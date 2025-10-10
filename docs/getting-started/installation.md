# Installation & Setup

**Get the Daydream MCP server running in 5 minutes.**

---

## Prerequisites

- **Node.js 18 or higher** - [Download](https://nodejs.org/)
- **Daydream API Key** - [Get yours](https://daydream.live)
- **One of these clients:**
  - Claude Desktop
  - ChatGPT Desktop  
  - Cursor IDE

---

## Step 1: Clone & Install

```bash
# Clone the repository
git clone <repository-url>
cd MCP

# Install dependencies
npm install
```

---

## Step 2: Configure API Key

Create a `.env` file in the project root:

```bash
DAYDREAM_KEY=your_api_key_here
```

**Get your API key:**
1. Go to https://daydream.live
2. Sign up or log in
3. Navigate to API Keys
4. Copy your key

---

## Step 3: Choose Your Client

Pick one based on what you use:

### **Option A: Claude Desktop** (Recommended)
→ [Claude Desktop Setup Guide](./claude-desktop.md)

**Best for:** Natural language control, conversational interface

### **Option B: ChatGPT Desktop**
→ [ChatGPT Setup Guide](./chatgpt.md)

**Best for:** ChatGPT users, similar to Claude

### **Option C: Cursor IDE**
→ [Cursor Setup Guide](./cursor.md)

**Best for:** Developers who want IDE integration

---

## Step 4: Verify Installation

After setting up your client, verify it works:

**Test command:**
```
"What Daydream tools do you have available?"
```

**Expected response:**
The AI should list 6 tools:
- start_stream
- start_stream_advanced
- update_prompt
- update_prompt_advanced
- get_status
- stop_stream

---

## Step 5: Try It Out

**Create your first stream:**
```
"Start a new stream with cyberpunk aesthetic"
```

**Expected response:**
```
✅ Stream started successfully!
   Session ID: str_xxxxx
   WHIP URL: https://...
   Playback URL: https://lvpr.tv/?v=xxxxx
```

---

## Troubleshooting

### **"Module not found" errors**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### **"DAYDREAM_KEY not found"**
- Check `.env` file exists in project root
- Check key is correct (starts with `sk_`)
- No quotes around the key value

### **"Cannot find tsx"**
```bash
# Install tsx globally (for Claude/ChatGPT)
npm install -g tsx
```

---

## Next Steps

Once installed:
1. **Learn the basics:** [Basic Usage Guide](../guides/basic-usage.md)
2. **Try advanced features:** [Advanced Features Guide](../guides/advanced-features.md)
3. **Stream from OBS:** [OBS Streaming Guide](../guides/obs-streaming.md)

---

## Updating

To update to the latest version:

```bash
cd MCP
git pull
npm install
```

Then restart your client (Claude Desktop, ChatGPT, or Cursor).

---

**Having issues?** Check the [Common Issues Guide](../troubleshooting/common-issues.md)

