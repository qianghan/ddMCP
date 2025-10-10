# Claude Desktop Setup

**Connect the Daydream MCP server to Claude Desktop in 3 steps.**

---

## Prerequisites

- Claude Desktop installed
- MCP server installed ([Installation Guide](./installation.md))
- Daydream API key in `.env` file

---

## Step 1: Locate Config File

Claude Desktop config location:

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

---

## Step 2: Edit Config

Open the config file and add the Daydream MCP server:

```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": [
        "-y",
        "tsx",
        "/ABSOLUTE/PATH/TO/MCP/src/stdio-server.ts"
      ],
      "env": {
        "DAYDREAM_KEY": "your_api_key_here"
      }
    }
  }
}
```

**⚠️ Important:**
- Use **absolute path** (not relative)
- Replace `/ABSOLUTE/PATH/TO/MCP` with your actual path
- Replace `your_api_key_here` with your actual API key
- On Windows, use forward slashes: `C:/Users/.../MCP/src/stdio-server.ts`

### **Example (macOS):**
```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": [
        "-y",
        "tsx",
        "/Users/john/Downloads/MCP/src/stdio-server.ts"
      ],
      "env": {
        "DAYDREAM_KEY": "sk_abc123xyz..."
      }
    }
  }
}
```

### **Example (Windows):**
```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": [
        "-y",
        "tsx",
        "C:/Users/John/Downloads/MCP/src/stdio-server.ts"
      ],
      "env": {
        "DAYDREAM_KEY": "sk_abc123xyz..."
      }
    }
  }
}
```

---

## Step 3: Restart Claude Desktop

1. **Quit** Claude Desktop completely (not just close the window)
   - macOS: Cmd+Q
   - Windows: File → Exit
2. **Wait** 2-3 seconds
3. **Reopen** Claude Desktop
4. **Wait** 5-10 seconds for MCP to connect

---

## Step 4: Verify

In Claude Desktop, ask:
```
"What Daydream tools do you have?"
```

**Expected response:**
Claude should list 6 tools:
- start_stream
- start_stream_advanced
- update_prompt
- update_prompt_advanced
- get_status
- stop_stream

---

## Troubleshooting

### **"command is Required" error**

**Problem:** Config uses `url` instead of `command`

**Fix:** Claude Desktop requires stdio transport. Use the config above (with `command`, not `url`).

### **Tools not showing up**

**Checklist:**
- [ ] Config file saved correctly?
- [ ] Used absolute path (not relative)?
- [ ] Claude Desktop restarted completely?
- [ ] Waited 10 seconds after restart?
- [ ] `tsx` installed? (`npm install -g tsx`)
- [ ] `.env` file exists with `DAYDREAM_KEY`?

**Debug steps:**
1. Check config path: `cat ~/Library/Application\ Support/Claude/claude_desktop_config.json`
2. Verify tsx: `npx -y tsx --version`
3. Check logs: Look in Claude Desktop console (View → Toggle Developer Tools)

### **"Cannot find module" error**

**Fix:** Install dependencies again:
```bash
cd /path/to/MCP
npm install
```

### **"DAYDREAM_KEY not found"**

**Option 1:** Use inline key in config (shown above)

**Option 2:** Use .env file:
- Ensure `.env` file is in MCP root directory
- Check it contains: `DAYDREAM_KEY=sk_...`
- Restart Claude Desktop

---

## How It Works

Claude Desktop uses **stdio transport**:
- Spawns the MCP server as a child process
- No need to run `npm run dev` separately
- Server starts automatically when Claude opens
- Environment variables passed from config

This is different from HTTP transport (used by Cursor).

---

## Multiple MCP Servers

You can have multiple MCP servers in Claude:

```json
{
  "mcpServers": {
    "daydream": {
      "command": "npx",
      "args": ["-y", "tsx", "/path/to/daydream-mcp/src/stdio-server.ts"],
      "env": { "DAYDREAM_KEY": "sk_..." }
    },
    "another-server": {
      "command": "npx",
      "args": ["-y", "tsx", "/path/to/other-mcp/server.ts"]
    }
  }
}
```

---

## Next Steps

Now that you're connected:
1. **Try basic usage:** [Basic Usage Guide](../guides/basic-usage.md)
2. **Learn advanced features:** [Advanced Features Guide](../guides/advanced-features.md)
3. **Stream from OBS:** [OBS Streaming Guide](../guides/obs-streaming.md)

---

## Quick Test Commands

Try these to verify everything works:

```
"Start a test stream with cyberpunk aesthetic"

"Update the stream to watercolor style"

"Get the status of my stream"

"Stop the stream"
```

---

**Still having issues?** Check [Common Issues Guide](../troubleshooting/common-issues.md)

