# Daydream MCP Server

A **Model Context Protocol** server that wraps the **Daydream REST API** as tools for use with Claude Desktop.

## ⚠️ Security Note

**This project includes a real API key in `.env`.** Treat this folder as sensitive; **do not commit it publicly**. Rotate the key immediately if it is ever shared or accidentally exposed.

## Prerequisites

- **Node.js** >= 18 (uses native `fetch`)
- **OBS Studio 30+** (for WHIP protocol support)
- **Claude Desktop** (optional, for LLM control)

## Quick Setup

```bash
npm install
# .env is already created with DAYDREAM_KEY set
npm run dev
```

The server will start on `http://localhost:3000/mcp`

**🚀 Complete Setup Guide:** See [QUICKSTART.md](./QUICKSTART.md) for step-by-step instructions including OBS setup and Claude Desktop integration.

## 🎥 OBS Streaming with WHIP Protocol

**Stream from OBS 30+ directly to Daydream AI for real-time video transformation!**

```bash
# Start a stream session and get your WHIP URL
node start-obs-stream.js "A beautiful cyberpunk cityscape at night"
```

The script will:
- ✅ Start the MCP server automatically
- ✅ Create a Daydream stream session
- ✅ Display your **WHIP URL** for OBS 30+
- ✅ Show the **Playback URL** to watch your AI-transformed stream

**Quick OBS Setup (OBS 30+ Required):**
1. Open OBS → Settings → Stream
2. Service: `WHIP`
3. Server: (paste the WHIP URL from script output)
4. Bearer Token: (leave blank)
5. Click OK → Start Streaming

**Management Commands:**
```bash
npm run watch           # Open playback URL in browser (auto-generated: https://lvpr.tv/?v=<id>)
npm run playback        # Get playback URL
npm run status          # Check stream status & details
npm run update "New prompt"  # Change AI style in real-time
npm run stop           # Clean up local session (streams auto-expire)
```

⚠️ **Important:** This implementation uses the official [Daydream API](https://docs.daydream.live) with WHIP protocol. OBS 30+ is required for WHIP support.

📖 **API Compliance:** See [API-COMPLIANCE.md](./API-COMPLIANCE.md)  
📖 **Complete guide:** [OBS-SETUP.md](./OBS-SETUP.md)

---

## Testing with MCP Inspector

To test the server and explore available tools:

```bash
npx @modelcontextprotocol/inspector
```

When prompted, connect to:
```
http://localhost:3000/mcp
```

You'll see all four available tools:
- `start_stream`
- `update_prompt`
- `get_status`
- `stop_stream`

### Example Tool Calls

#### 1. Start Stream
```json
{
  "pipeline_id": "pip_SD-turbo",
  "prompt": "A magical forest with glowing mushrooms at twilight",
  "num_inference_steps": 50,
  "seed": 42
}
```

Or with just a prompt (uses defaults):
```json
{
  "prompt": "A magical forest with glowing mushrooms at twilight"
}
```

#### 2. Update Prompt
```json
{
  "session_id": "your-session-id",
  "prompt": "A serene lake with mountains in the background"
}
```

#### 3. Get Status
```json
{
  "session_id": "your-session-id"
}
```

#### 4. Stop Stream
```json
{
  "session_id": "your-session-id"
}
```

**Note:** Stop may return a message that manual deletion isn't supported - streams auto-expire after inactivity.

## Connecting to Claude Desktop

1. **Open Claude Desktop** → Settings → Developer → Edit Config

   **macOS:**
   ```bash
   open ~/Library/Application\ Support/Claude/claude_desktop_config.json
   ```

2. Add this configuration to your `claude_desktop_config.json`:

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

3. **Restart Claude Desktop**

   **Note:** Claude Desktop uses stdio transport - it spawns the server automatically. You don't need to run `npm run dev` separately!

4. Claude should now list these tools when relevant:
   - `start_stream`
   - `update_prompt`
   - `get_status`
   - `stop_stream`

### Example Prompts for Claude

Once connected, try these prompts:

- *"Start a Daydream AI stream with the prompt: a panda in a bamboo forest at sunset"*
- *"Update my current stream to show a cyberpunk cityscape with neon lights"*
- *"Check the status of my stream session"*
- *"Get the playback URL for my stream"*
- *"Stop my active stream"*

**Note:** For OBS streaming, use `node start-obs-stream.js` to get the WHIP URL, then configure OBS 30+ with WHIP service. The playback URL is auto-generated as `https://lvpr.tv/?v=<output_playback_id>` and can be retrieved with `npm run playback` or `npm run watch`.

## Architecture

- **Language**: TypeScript (ESM)
- **Transport**: Streamable HTTP (official MCP SDK)
- **Validation**: Zod schemas for strict input/output typing
- **API Base**: `https://api.daydream.live` (configurable via `DAYDREAM_URL`)

## Endpoints

- `POST /mcp` - MCP protocol endpoint
- `GET /health` - Health check (returns `{ ok: true }`)

## Environment Variables

Create a `.env` file (already included):

```bash
DAYDREAM_URL=https://api.daydream.live
DAYDREAM_KEY=sk_your_key_here
PORT=3000  # Optional, defaults to 3000
```

## Troubleshooting

### 401 Unauthorized / 403 Forbidden
- Verify `DAYDREAM_KEY` in `.env` is correct
- Check that `.env` file exists in project root
- Ensure `dotenv/config` is loading properly

### 404 Not Found
- Check that the Daydream API endpoints haven't changed
- Verify `DAYDREAM_URL` is correct

### Claude Desktop Can't Connect
- Make sure the server is running (`npm run dev`)
- Confirm the URL in Claude Desktop config is `http://localhost:3000/mcp`
- Restart Claude Desktop after changing config
- Check the server console for any error messages

### CORS Issues
- Not applicable - this is a server-side connection, no browser CORS

## Development

```bash
# Watch mode with auto-reload
npm run dev

# Production mode
npm start

# Run integration tests
npm test
```

### Testing

A comprehensive integration test suite verifies all functionality:

```bash
npm test
```

Tests cover:
- Environment configuration
- MCP server startup
- Daydream API integration
- Helper scripts functionality
- Documentation completeness

See [TEST-SUMMARY.md](./TEST-SUMMARY.md) for the latest test results.

## Tools Reference

| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `start_stream` | POST | `/v1/streams` | Start a new AI stream with pipeline_id and prompt (returns WHIP URL) |
| `update_prompt` | PATCH | `/v1/streams/{id}` | Update prompt and parameters for active stream |
| `get_status` | GET | `/v1/streams/{id}` | Get current status, WHIP URL, and playback details |
| `stop_stream` | DELETE | `/v1/streams/{id}` | Attempt to terminate stream (may auto-expire instead) |

**Key Parameters:**
- `pipeline_id`: `pip_SD-turbo` (default), `pip_SDXL-turbo`, `pip_SD15`
- `prompt`: Text description for AI transformation
- `num_inference_steps`: 1-100 (quality vs speed)
- `seed`: For reproducible results

**💡 Smart Updates:** The MCP automatically handles parameter merging for mid-stream updates, ensuring all required fields are sent to the API. This enables full support for updating ControlNets, IP-Adapter, and other advanced parameters.

## License

MIT
