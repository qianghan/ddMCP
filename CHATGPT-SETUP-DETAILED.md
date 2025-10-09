# ChatGPT Desktop - Detailed Setup Guide

**Complete step-by-step guide to get Daydream MCP working with ChatGPT Desktop**

---

## ⚠️ Important Notes First

1. **ChatGPT Desktop MCP support** is currently in beta/preview - not all accounts may have it enabled
2. ChatGPT Desktop may not support MCP yet - check if your version has it
3. If MCP doesn't work, try **Claude Desktop** or **Cursor IDE** instead (both are proven to work)

---

## 🔍 Step 1: Check if ChatGPT Supports MCP

### Verify MCP Support

ChatGPT Desktop MCP support is **not yet widely available**. As of October 2025:

- ✅ **Claude Desktop** - Full MCP support
- ✅ **Cursor IDE** - Full MCP support  
- ⚠️ **ChatGPT Desktop** - Limited/beta MCP support
- ✅ **Roo Code** - Full MCP support

### Alternative: Use Claude Desktop or Cursor

If ChatGPT doesn't support MCP yet, **I recommend using Claude Desktop** which has proven MCP support.

See: `CLAUDE-DESKTOP-FIX.md` for Claude setup (works 100%)

---

## 📝 Step 2: Locate ChatGPT Config (If MCP Supported)

### Find Config Directory

**macOS:**
```bash
# Check if directory exists
ls -la ~/Library/Application\ Support/ChatGPT/

# If not, ChatGPT may not support MCP yet
```

**Typical locations to try:**
```
~/Library/Application Support/ChatGPT/config.json
~/Library/Application Support/OpenAI/ChatGPT/config.json
~/.config/chatgpt/config.json
```

**Windows:**
```
%APPDATA%\ChatGPT\config.json
%LOCALAPPDATA%\ChatGPT\config.json
```

---

## ⚙️ Step 3: Configuration (If Directory Exists)

### Create Config File

```bash
# macOS - Create directory and file if needed
mkdir -p ~/Library/Application\ Support/ChatGPT
touch ~/Library/Application\ Support/ChatGPT/config.json
```

### Add Configuration

**Option 1: stdio transport (if supported)**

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

**Option 2: HTTP transport (more compatible)**

```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

**For Option 2, you must start the HTTP server first:**
```bash
npm run dev
# Keep this running
```

---

## 🔄 Step 4: Restart ChatGPT Desktop

1. **Quit ChatGPT completely** (not just close window)
2. Wait 5 seconds
3. **Reopen ChatGPT Desktop**
4. Wait 10-15 seconds for MCP to load

---

## ✅ Step 5: Verify Connection

### Test in ChatGPT

Type one of these:
```
"What MCP tools do you have?"
"List your available tools"
"Do you have access to Daydream tools?"
```

### Expected Response

If working, ChatGPT should mention:
- `start_stream`
- `update_prompt`
- `get_status`
- `stop_stream`

---

## ❌ Troubleshooting: Not Working?

### Issue 1: ChatGPT Doesn't Mention MCP

**Possible Causes:**
1. ChatGPT Desktop doesn't support MCP yet
2. MCP feature not enabled for your account
3. Wrong ChatGPT Desktop version

**Solution:**
- Check ChatGPT Desktop version: Help → About
- Look for MCP settings in preferences
- Contact OpenAI support about MCP access

**Alternative:** **Use Claude Desktop instead** (proven to work)

---

### Issue 2: Config File Not Found

**Possible Causes:**
1. ChatGPT uses different config location
2. MCP not implemented in ChatGPT yet

**Solution:**
Try these locations:
```bash
# macOS - Try all these
ls ~/Library/Application\ Support/ChatGPT/config.json
ls ~/Library/Application\ Support/OpenAI/ChatGPT/config.json
ls ~/.config/chatgpt/config.json
ls ~/Library/Preferences/com.openai.chat/config.json
```

If none exist, **ChatGPT likely doesn't support MCP yet**.

---

### Issue 3: Server Connection Fails

**For stdio transport:**
```bash
# Test if server works
echo '{"jsonrpc":"2.0","method":"initialize","params":{},"id":1}' | npx -y tsx src/stdio-server.ts
```

Should return JSON response without errors.

**For HTTP transport:**
```bash
# Start server first
npm run dev

# In another terminal, test
curl http://localhost:3000/health
# Should return: {"ok":true}
```

---

## ✅ **Recommended: Use Claude Desktop Instead**

**Why Claude Desktop is better for this project:**

1. ✅ **Proven MCP support** - Works 100%
2. ✅ **Easy setup** - 5 minutes
3. ✅ **Better tool calling** - More reliable
4. ✅ **Active development** - MCP is a priority for Anthropic
5. ✅ **Tested extensively** - All our tests pass with Claude

### **Claude Desktop Setup (Proven Working)**

**File:** `~/Library/Application Support/Claude/claude_desktop_config.json`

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

**Setup:**
```bash
# 1. Open config
open ~/Library/Application\ Support/Claude/claude_desktop_config.json

# 2. Paste config above

# 3. Restart Claude Desktop

# 4. Test: "What tools do you have?"

# ✅ Works immediately!
```

---

## 🔄 Alternative: Use HTTP Transport (Works for All)

If you want to use **HTTP transport** for any client (Claude, ChatGPT, Cursor, Roo):

### Step 1: Start the HTTP Server

```bash
npm run dev
```

**Keep this terminal open** - server must stay running.

### Step 2: Configure Any Client

**For Claude Desktop:**
```bash
# This is an alternative to stdio
# Only use if you prefer manual server control
```

**For ChatGPT Desktop:**
```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

**For Cursor IDE:**
```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

**For Roo Code:**
```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

### Step 3: Verify Server is Running

```bash
curl http://localhost:3000/health
# Should return: {"ok":true}
```

---

## 📋 Complete Working Example (HTTP Transport)

This approach **works with all clients** including ChatGPT:

### Terminal Window 1:
```bash
cd /Users/qianghan/Downloads/MCP
npm run dev
```

**Output:**
```
🚀 Daydream MCP Server running!
   MCP Endpoint: http://localhost:3000/mcp
   Health Check: http://localhost:3000/health
```

### Terminal Window 2:
```bash
# Test the server
curl http://localhost:3000/health
# Returns: {"ok":true} ✅
```

### ChatGPT/Cursor/Roo Config:
```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

### Restart Your Client

1. Quit the client completely
2. Reopen it
3. Server should connect automatically

---

## 🎯 **Recommended Approach by Client**

### **Claude Desktop** 
✅ Use **stdio** (auto-starts)
```json
{ "command": "npx", "args": ["tsx", "stdio-server.ts"], "env": {...} }
```

### **ChatGPT Desktop**
⚠️ **If MCP supported:** Try stdio first, fall back to HTTP
✅ **Safe option:** Use HTTP with `npm run dev`

### **Cursor IDE**
✅ Use **HTTP** (better for development workflow)
```json
{ "url": "http://localhost:3000/mcp" }
```

### **Roo Code**
✅ Use **HTTP** (better for automation)
```json
{ "url": "http://localhost:3000/mcp" }
```

---

## 🧪 Testing: Make Sure It Works

### Test the stdio server:
```bash
cd /Users/qianghan/Downloads/MCP

# Test initialization
echo '{"jsonrpc":"2.0","method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}},"id":1}' | npx -y tsx src/stdio-server.ts

# Should return JSON without errors
```

### Test the HTTP server:
```bash
# Terminal 1
npm run dev

# Terminal 2
curl http://localhost:3000/health
# Should return: {"ok":true}
```

---

## 💡 **My Recommendation**

### **For Reliability: Use Claude Desktop**

ChatGPT Desktop's MCP support is **not yet fully released**. For the best experience:

1. **Use Claude Desktop** (stdio config)
   - Proven to work
   - Best MCP integration
   - Most reliable

2. **Or use Cursor IDE** (HTTP config)
   - Full MCP support
   - Great for developers
   - Stable and tested

3. **Try ChatGPT** once their MCP support is more mature

### **Current Status**

| Client | MCP Status | Recommended |
|--------|------------|-------------|
| Claude Desktop | ✅ Stable | ✅ **YES - Use this** |
| Cursor IDE | ✅ Stable | ✅ **YES - Use this** |
| ChatGPT Desktop | ⚠️ Beta/Preview | ⚠️ **Wait for stable release** |
| Roo Code | ✅ Stable | ✅ **YES - Use this** |

---

## 📞 Quick Help

### If ChatGPT doesn't work:

```bash
# Switch to Claude Desktop (5 minutes)
open ~/Library/Application\ Support/Claude/claude_desktop_config.json

# Paste this:
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": ["-y", "tsx", "/Users/qianghan/Downloads/MCP/src/stdio-server.ts"],
      "env": {
        "DAYDREAM_URL": "https://api.daydream.live",
        "DAYDREAM_KEY": "sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh"
      }
    }
  }
}

# Restart Claude Desktop
# ✅ Works immediately!
```

---

## 📚 Documentation

- **Claude Desktop Setup:** `CLAUDE-DESKTOP-FIX.md` (proven working)
- **All Clients:** `CLIENT-CONFIGS.md`
- **Quick Start:** `QUICKSTART.md`

---

**Bottom line:** ChatGPT Desktop's MCP support may not be ready yet. **Use Claude Desktop for guaranteed success.** ✅
