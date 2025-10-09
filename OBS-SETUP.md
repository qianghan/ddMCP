# 🎥 OBS Streaming Setup for Daydream MCP

Complete guide to stream from OBS to Daydream AI for real-time video transformation.

## Quick Start

### 1. Start the Stream Session

Run the automated setup script with your desired prompt:

```bash
node start-obs-stream.js "A beautiful sunset over mountains with golden light"
```

Or use the default cyberpunk prompt:

```bash
node start-obs-stream.js
```

The script will:
- ✅ Start the MCP server
- ✅ Create a Daydream stream session
- ✅ Display your **WHIP URL** for OBS 30+
- ✅ Save session info for easy management

### 2. Configure OBS 30+

You'll see output like this:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📺 OBS STREAMING CONFIGURATION (WHIP)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Session ID:    abc123xyz
Playback ID:   xyz789abc

WHIP URL:      https://ai.livepeer.com/live/video-to-video/stk_abc123/whip

Watch Stream:  https://lvpr.tv/?v=xyz789abc
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**In OBS Studio 30+:**

1. Open **Settings** (bottom right)
2. Go to **Stream** tab
3. Configure:
   - **Service:** `WHIP`
   - **Server:** Copy the `WHIP URL` from output
   - **Bearer Token:** Leave blank
4. Click **OK**
5. Click **Start Streaming**

⚠️ **Important:** OBS 30 or later is required for WHIP protocol support.

### 3. Watch Your AI-Transformed Stream

Open the **Playback URL** in your browser to see your stream being transformed in real-time!

```bash
# macOS
open https://lvpr.tv/?v=your-playback-id

# Linux
xdg-open https://lvpr.tv/?v=your-playback-id
```

## Stream Management

### Get Playback URL

The playback URL is auto-generated as `https://lvpr.tv/?v=<output_playback_id>` and can be easily retrieved:

```bash
# Get playback URL (uses saved session)
npm run playback

# Open playback URL in browser automatically
npm run watch

# Or specify session ID
node get-playback.js str_abc123xyz

# Open specific session in browser
node get-playback.js str_abc123xyz --open
```

### Check Stream Status

```bash
# Uses saved session from start-obs-stream.js
npm run status

# Or specify session ID
node check-status.js abc123xyz
```

Output includes:
- Stream session ID and pipeline
- WHIP URL for OBS
- Playback URL (https://lvpr.tv/?v=playback_id)
- Stream status details

### Update the AI Prompt (Live!)

Change what your stream looks like in real-time without stopping:

```bash
# Uses saved session
node update-prompt.js "A dreamy watercolor painting of a forest"

# Or specify session ID
node update-prompt.js abc123xyz "A sci-fi space station interior"
```

### Stop the Stream

```bash
# Uses saved session
node stop-stream.js

# Or specify session ID
node stop-stream.js abc123xyz
```

**Note:** The Daydream API doesn't support manual stream deletion. Streams automatically expire after inactivity. This command cleans up your local session file. Simply stop streaming in OBS and the stream will expire.

## OBS Recommended Settings

For best results with Daydream:

### Video Settings
- **Base Resolution:** 1920x1080 (or your camera resolution)
- **Output Resolution:** 1280x720 (recommended for lower latency)
- **FPS:** 30 (matches most Daydream configs)

### Output Settings
- **Encoder:** Hardware encoder (NVENC, QuickSync, or VCE)
- **Rate Control:** CBR (Constant Bitrate)
- **Bitrate:** 2500-5000 Kbps
- **Keyframe Interval:** 2 seconds
- **Preset:** Quality (or higher quality if your PC can handle it)

### Advanced Settings
- **Process Priority:** Above Normal
- **Color Format:** NV12
- **Color Space:** 709

## Example Workflows

### 1. Webcam to AI Art Stream

```bash
# Start with artistic prompt
node start-obs-stream.js "Van Gogh style painting with swirling brushstrokes"

# Add your webcam as a source in OBS
# Start streaming
# Watch yourself transformed into a Van Gogh painting!
```

### 2. Gameplay Stream with AI Effects

```bash
# Start with game-appropriate prompt
node start-obs-stream.js "Epic fantasy game world with magical effects"

# Add game capture source in OBS
# Start streaming
# Your gameplay gets AI-enhanced visuals!
```

### 3. Live Event Coverage

```bash
# Professional look
node start-obs-stream.js "Professional news broadcast style with cinematic lighting"

# Switch prompts during the event:
node update-prompt.js "Dramatic documentary style with film grain"
```

## Troubleshooting

### OBS Can't Connect to Server

**Error:** "Failed to connect to server"

**Solutions:**
1. Verify you're using **OBS 30 or later** (WHIP support required)
2. Check the WHIP URL is correct (no typos)
3. Ensure **Bearer Token** field is left **blank**
4. Verify your internet connection
5. Try stopping and restarting the stream session

### Stream Starts But No Playback

**Symptoms:** OBS shows streaming, but playback URL shows loading/error

**Solutions:**
1. Check stream status: `npm run status`
2. Wait 10-15 seconds for initialization
3. Verify WHIP URL is correct in OBS
4. Check Daydream API status

### Poor Quality / Lag

**Solutions:**
1. Lower your OBS output resolution to 720p
2. Reduce bitrate to 2500 Kbps
3. Use hardware encoder (NVENC/QuickSync)
4. Check your upload speed (need at least 5 Mbps)
5. Close other bandwidth-heavy applications

### "API Error 401"

**Issue:** Authentication failed

**Solutions:**
1. Verify `.env` file exists with correct `DAYDREAM_KEY`
2. Check if your API key has expired
3. Ensure no extra spaces in the key

### Session Gets Terminated Unexpectedly

**Solutions:**
1. Check your Daydream account quota/limits
2. Verify stable internet connection
3. Streams auto-expire after inactivity - this is normal behavior
4. Check API status at Daydream

## Advanced: Multiple Streams

You can run multiple streams simultaneously:

```bash
# Terminal 1: Start first stream
node start-obs-stream.js "Cyberpunk city"

# Note the session ID and stream key

# Terminal 2: Create second stream
node start-obs-stream.js "Fantasy forest"

# Configure different OBS profiles for each stream
```

Each stream needs its own:
- Session ID
- WHIP URL
- OBS profile (or separate OBS instance)

## Integration with Claude Desktop

With the MCP server running, you can also control streams via Claude:

1. Connect Claude Desktop to `http://localhost:3000/mcp`
2. Ask Claude to:
   - "Check my stream status"
   - "Update my stream prompt to show a sunset"
   - "Stop my current stream"

Claude can use the MCP tools directly!

## API Reference

The scripts wrap these Daydream API endpoints:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/v1/streams` | POST | Create stream session with WHIP URL |
| `/v1/streams/{id}` | GET | Get stream status and details |
| `/v1/streams/{id}` | PATCH | Update stream parameters (prompt, etc.) |
| `/v1/streams/{id}` | DELETE | Stop stream (may return 405 - streams auto-expire) |

**API Documentation:** [docs.daydream.live](https://docs.daydream.live)

## Tips for Best Results

1. **Lighting:** Good lighting in your source video = better AI results
2. **Movement:** Smooth camera movement works better than jerky motion
3. **Prompt Quality:** Be specific and descriptive in your prompts
4. **Test First:** Test your setup with a 30-second stream before going live
5. **Backup Plan:** Always have a non-AI backup stream ready
6. **Monitor Performance:** Keep an eye on `check-status.js` output

## Support

- **MCP Server Issues:** Check `server.log` in the project directory
- **API Issues:** Contact Daydream support
- **OBS Issues:** Visit OBS Forums or r/obs

## Next Steps

- Experiment with different prompts
- Try different pipelines: `pip_SD-turbo` (fast), `pip_SDXL-turbo`, `pip_SD15`
- Adjust `num_inference_steps` for quality vs speed tradeoff
- Build custom integrations using the MCP tools
- Read the compliance docs: [API-COMPLIANCE.md](./API-COMPLIANCE.md)

Happy streaming! 🎬✨
