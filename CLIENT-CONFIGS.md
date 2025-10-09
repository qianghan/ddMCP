# LLM Client Configuration Guide

Complete configuration examples for connecting Claude Desktop, Cursor IDE, and ChatGPT Desktop to your Daydream MCP server.

---

## 🎯 Quick Setup Comparison

| Client | Config File | Best For | Setup Time |
|--------|-------------|----------|------------|
| **Claude Desktop** | `claude_desktop_config.json` | Conversational control | 2 min |
| **Cursor IDE** | Settings → MCP | Coding + AI streaming | 2 min |
| **ChatGPT Desktop** | `config.json` | General use | 2 min |

---

## 1️⃣ Claude Desktop Configuration

### Location

**macOS:**
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```
%APPDATA%\Claude\claude_desktop_config.json
```

**Linux:**
```
~/.config/Claude/claude_desktop_config.json
```

### Configuration (stdio transport - recommended)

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

**Note:** Claude Desktop uses stdio transport (spawns server as child process). You don't need to run `npm run dev` separately - Claude starts the server automatically!

### Full Example with Multiple Servers

```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp"
    },
    "other-server": {
      "command": "node",
      "args": ["/path/to/other/server.js"]
    }
  }
}
```

### Verification

1. Restart Claude Desktop
2. Type: "What tools do you have?"
3. Should see: `start_stream`, `update_prompt`, `get_status`, `stop_stream`

---

## 2️⃣ Cursor IDE Configuration

### Method 1: Settings UI (Recommended)

1. Open Cursor
2. Press `Cmd+,` (macOS) or `Ctrl+,` (Windows/Linux)
3. Search for "MCP" or "Model Context Protocol"
4. Add server configuration

### Method 2: Direct Config Edit

**Config Location:**

**macOS:**
```
~/Library/Application Support/Cursor/User/settings.json
```

**Windows:**
```
%APPDATA%\Cursor\User\settings.json
```

**Linux:**
```
~/.config/Cursor/User/settings.json
```

### Configuration Option A: HTTP Transport (Recommended)

```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp",
      "name": "Daydream AI Streaming",
      "description": "Real-time AI video transformation"
    }
  }
}
```

### Configuration Option B: Direct Execution

```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": ["tsx", "/Users/qianghan/Downloads/MCP/src/server.ts"],
      "env": {
        "DAYDREAM_URL": "https://api.daydream.live",
        "DAYDREAM_KEY": "sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh",
        "PORT": "3000"
      }
    }
  }
}
```

### Using in Cursor

1. Open AI Chat: `Cmd+L` (macOS) or `Ctrl+L` (Windows/Linux)
2. Type: "Start a Daydream stream with cyberpunk aesthetic"
3. Cursor will use the MCP tools automatically

### Verification

```
You: "What MCP servers are connected?"
Cursor: [Lists Daydream and available tools]
```

---

## 3️⃣ ChatGPT Desktop Configuration

⚠️ **Important:** ChatGPT Desktop's MCP support is currently in beta/preview and may not be available for all users. If it doesn't work, we recommend using **Claude Desktop** or **Cursor IDE** instead.

### Location

**macOS (try these locations):**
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

**Linux:**
```
~/.config/ChatGPT/config.json
```

**Note:** If these directories don't exist, ChatGPT Desktop may not support MCP yet.

### Create Config if Not Exists

```bash
# macOS/Linux
mkdir -p ~/Library/Application\ Support/ChatGPT
touch ~/Library/Application\ Support/ChatGPT/config.json

# Windows (PowerShell)
New-Item -ItemType Directory -Force -Path "$env:APPDATA\ChatGPT"
New-Item -ItemType File -Force -Path "$env:APPDATA\ChatGPT\config.json"
```

### Configuration

ChatGPT Desktop supports both stdio and HTTP transport.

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

**Note:** Update the path to match your project location.

**Option B: HTTP transport (requires manual server start)**

```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp",
      "name": "Daydream AI Streaming",
      "description": "Control Daydream AI video transformations via MCP"
    }
  }
}
```

**Note:** With HTTP transport, run `npm run dev` first.

### With Authentication (If Required)

```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp",
      "name": "Daydream AI Streaming",
      "description": "Control Daydream AI video transformations",
      "headers": {
        "Authorization": "Bearer YOUR_TOKEN"
      }
    }
  }
}
```

### Verification

1. Restart ChatGPT Desktop
2. Type: "List your available MCP tools"
3. Should see Daydream tools listed

---

## 🔧 Advanced Configuration

### Using Environment Variables

For better security, load environment variables:

```json
{
  "mcpServers": {
    "daydream": {
      "command": "node",
      "args": ["/Users/qianghan/Downloads/MCP/src/server.ts"],
      "env": {
        "DAYDREAM_URL": "${DAYDREAM_URL}",
        "DAYDREAM_KEY": "${DAYDREAM_KEY}"
      }
    }
  }
}
```

Then set in your shell:
```bash
export DAYDREAM_URL=https://api.daydream.live
export DAYDREAM_KEY=sk_your_key_here
```

### Multiple MCP Servers

You can connect multiple MCP servers simultaneously:

```json
{
  "mcpServers": {
    "daydream": {
      "url": "http://localhost:3000/mcp"
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/files"]
    },
    "brave-search": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-brave-search"],
      "env": {
        "BRAVE_API_KEY": "your_brave_key"
      }
    }
  }
}
```

---

## 📋 Example Conversations

### In Claude Desktop

```
You: "Start a Daydream stream that transforms video into 
     Van Gogh style painting"

Claude: I'll create that artistic stream for you.
        [Calls start_stream]
        ✅ Stream created!
        Session ID: str_abc123
        WHIP URL: https://ai.livepeer.com/...
        Playback: https://lvpr.tv/?v=xyz789
        
        Configure OBS with the WHIP URL to start streaming.
```

### In Cursor IDE

```
You: "Check my current Daydream stream status and show 
     me the playback URL"

Cursor: [Calls get_status]
        Your stream is active:
        - Session: str_abc123
        - Pipeline: pip_SD-turbo
        - Playback: https://lvpr.tv/?v=xyz789
        
        The stream is processing with SD-turbo pipeline.
```

### In ChatGPT Desktop

```
You: "I want to change my stream style to cyberpunk. 
     Also, what's the playback URL?"

ChatGPT: I'll update your stream and get the URL.
         [Calls update_prompt and get_status]
         
         ✅ Updated to cyberpunk style
         📺 Playback: https://lvpr.tv/?v=xyz789
```

---

## 🔍 Troubleshooting

### Issue: Tools Not Appearing

**Claude Desktop:**
1. Check JSON syntax: Use [jsonlint.com](https://jsonlint.com)
2. Verify file path (case-sensitive on macOS/Linux)
3. Restart Claude completely (Quit, not just close window)
4. Check server: `curl http://localhost:3000/health`

**Cursor IDE:**
1. Open Developer Tools: `Help → Toggle Developer Tools`
2. Check Console for MCP errors
3. Verify MCP settings in Settings
4. Restart Cursor completely

**ChatGPT Desktop:**
1. Check if MCP is enabled for your account
2. Verify config.json location
3. Check JSON syntax
4. Restart ChatGPT Desktop

### Issue: Connection Refused

```bash
# Check if MCP server is running
curl http://localhost:3000/health

# Should return: {"ok":true}

# If not, start the server:
cd /Users/qianghan/Downloads/MCP
npm run dev
```

### Issue: Authentication Errors

Check your `.env` file:
```bash
cat /Users/qianghan/Downloads/MCP/.env
```

Should contain:
```
DAYDREAM_KEY=sk_kzMZKXLGNaREDo1jnTx3hzphhJ5vbCA8U5xxVHQwwU6A7o1J23CnAyjezWkdBGBh
```

---

## ✅ Verification Checklist

### For All Clients

- [ ] MCP server is running (`npm run dev`)
- [ ] Health check passes (`curl http://localhost:3000/health`)
- [ ] Config file has correct JSON syntax
- [ ] Config file is in the right location
- [ ] Client has been restarted after config change

### Client-Specific

**Claude Desktop:**
- [ ] Tools appear when asked "What tools do you have?"
- [ ] Can call `start_stream` successfully
- [ ] Can see tool responses

**Cursor IDE:**
- [ ] MCP section visible in Settings
- [ ] No errors in Developer Tools console
- [ ] Tools work in AI Chat (Cmd+L / Ctrl+L)

**ChatGPT Desktop:**
- [ ] MCP servers listed in settings/tools
- [ ] Can invoke Daydream tools
- [ ] Receives tool responses correctly

---

## 🚀 Quick Test

After configuration, test with:

```
"Start a Daydream stream with prompt: test cyberpunk scene"
```

Expected response:
- Tool is called
- Session ID is returned
- WHIP URL is provided
- Playback URL is shown

---

## 📚 Related Documentation

- **Main Setup:** [QUICKSTART.md](./QUICKSTART.md)
- **OBS Configuration:** [OBS-SETUP.md](./OBS-SETUP.md)
- **Command Reference:** [COMMANDS.md](./COMMANDS.md)
- **API Details:** [API-COMPLIANCE.md](./API-COMPLIANCE.md)

---

**Last Updated:** October 9, 2025  
**MCP Server Endpoint:** http://localhost:3000/mcp
