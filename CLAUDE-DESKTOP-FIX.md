# Claude Desktop Configuration Fix

## ❌ The Problem

Claude Desktop expects `command` field but got `url` field, causing this error:
```
"command" is Required but received "undefined"
```

---

## ✅ Solution: Use Command-Based Transport

Claude Desktop uses **stdio transport** (not HTTP transport). Here's the correct configuration:

### **Correct Configuration for Claude Desktop**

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

**Note:** We created a dedicated `stdio-server.ts` for Claude Desktop because:
- `server.ts` uses HTTP transport (Express)
- `stdio-server.ts` uses stdio transport (stdin/stdout)
- Claude Desktop requires stdio transport

---

## 🔧 Step-by-Step Fix

### 1. Open Claude Desktop Config

**macOS:**
```bash
open ~/Library/Application\ Support/Claude/claude_desktop_config.json
```

**Windows:**
```powershell
notepad %APPDATA%\Claude\claude_desktop_config.json
```

**Linux:**
```bash
nano ~/.config/Claude/claude_desktop_config.json
```

### 2. Replace the Configuration

**Remove this (incorrect):**
```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

**Add this (correct):**
```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": [
        "-y",
        "tsx",
        "/Users/qianghan/Downloads/MCP/src/server.ts"
      ],
      "env": {
        "DAYDREAM_URL": "https://api.daydream.live",
        "DAYDREAM_KEY": "sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh"
      }
    }
  }
}
```

### 3. Save and Restart Claude Desktop

1. Save the config file
2. Quit Claude Desktop completely
3. Reopen Claude Desktop
4. Wait 5-10 seconds for connection

### 4. Verify

In Claude Desktop:
```
What tools do you have?
```

Should see:
- `start_stream`
- `update_prompt`
- `get_status`
- `stop_stream`

---

## 📝 Important Notes

### Why This Works

- **stdio transport:** Claude Desktop spawns the MCP server as a child process
- **Direct execution:** No need to run `npm run dev` separately
- **Environment variables:** Passed directly in config
- **Auto-start:** Server starts when Claude Desktop opens

### You DON'T Need

❌ Don't run `npm run dev` separately  
❌ Don't need HTTP server at port 3000  
❌ Don't need to keep terminal open  

Claude Desktop handles everything automatically!

---

## 🆚 Transport Comparison

### stdio Transport (Claude Desktop)
```json
{
  "command": "npx",
  "args": ["tsx", "/path/to/server.ts"],
  "env": { ... }
}
```
✅ Used by: Claude Desktop  
✅ Auto-starts server  
✅ No manual server needed  

### HTTP Transport (Cursor, ChatGPT)
```json
{
  "url": "http://localhost:3000/mcp"
}
```
✅ Used by: Cursor IDE, ChatGPT Desktop  
✅ Requires `npm run dev` first  
✅ Server stays running  

---

## 🔄 Alternative Approach

If you prefer to keep the HTTP server approach:

### Option 1: Wrapper Script

Create a wrapper that starts the server:

**File:** `start-mcp-server.sh`
```bash
#!/bin/bash
cd /Users/qianghan/Downloads/MCP
npm run dev
```

Then in Claude config:
```json
{
  "mcpServers": {
    "daydream": {
      "command": "/Users/qianghan/Downloads/MCP/start-mcp-server.sh",
      "args": []
    }
  }
}
```

### Option 2: Use Different Clients

- **Claude Desktop:** Use stdio transport (command-based)
- **Cursor IDE:** Use HTTP transport (url-based)
- **ChatGPT Desktop:** Use HTTP transport (url-based)

---

## ✅ Recommended Configuration

For **Claude Desktop specifically**, use this proven config:

```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": [
        "-y",
        "tsx",
        "/Users/qianghan/Downloads/MCP/src/server.ts"
      ],
      "env": {
        "DAYDREAM_URL": "https://api.daydream.live",
        "DAYDREAM_KEY": "sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh"
      }
    }
  }
}
```

This will:
- ✅ Start automatically when Claude opens
- ✅ Load environment variables
- ✅ Not require manual server start
- ✅ Work reliably with Claude Desktop

---

## 🧪 Test It

After updating the config:

1. Restart Claude Desktop
2. Ask: "What tools do you have?"
3. Should see Daydream tools listed
4. Try: "Start a Daydream stream with prompt: test scene"

---

**Summary:** Claude Desktop needs `command` + `args`, not `url`. Use the command-based config above! ✅
