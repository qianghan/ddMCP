# 🚀 Quick Start: OBS to Daydream AI Streaming

Get up and running in **2 minutes**!

## Step 1: Start the Stream

```bash
node start-obs-stream.js "Your AI prompt here"
```

**Example prompts:**
```bash
# Cyberpunk style
node start-obs-stream.js "Cyberpunk cityscape with neon lights"

# Artistic style
node start-obs-stream.js "Oil painting in the style of Van Gogh"

# Fantasy
node start-obs-stream.js "Magical fantasy world with glowing effects"

# Default (if you don't provide a prompt)
node start-obs-stream.js
```

## Step 2: Copy the Output

You'll see something like:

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

## Step 3: Configure OBS 30+

1. **Open OBS Studio** (version 30 or later required)
2. Click **Settings** (bottom right)
3. Go to **Stream** tab
4. Select **Service:** `WHIP`
5. **Server:** Paste the WHIP URL
6. **Bearer Token:** Leave blank
7. Click **OK**

⚠️ **Important:** WHIP protocol requires **OBS 30 or later**.

## Step 4: Start Streaming!

1. In OBS, click **Start Streaming**
2. Open the **Playback URL** in your browser
3. Watch your stream transform in real-time! ✨

## Bonus: Live Controls

### Watch your stream in browser:
```bash
npm run watch           # Opens https://lvpr.tv/?v=<your_playback_id>
```

### Get playback URL:
```bash
npm run playback        # Displays the auto-generated playback URL
```

### Change the AI style (without stopping):
```bash
npm run update "A sunset over mountains with golden light"
```

### Check how it's performing:
```bash
npm run status
```

### Stop when you're done:
```bash
npm run stop
```

## Tips for First-Time Users

1. **Test with your webcam first** - easier than screen capture
2. **Good lighting helps** - better input = better AI results
3. **Be specific in prompts** - "cyberpunk city at night with neon signs" > "cyberpunk"
4. **Wait 10-15 seconds** after starting stream for initialization
5. **Experiment with prompts** - you can change them live!

## Troubleshooting

### "Failed to connect"
- **Verify OBS 30+** is installed (WHIP support required)
- Check your internet connection
- Verify the WHIP URL has no typos
- Ensure **Bearer Token** field is **blank**

### "Stream shows but no AI transformation"
- Wait 15-20 seconds for processing to start
- Check status: `npm run status`
- Verify WHIP URL is correct in OBS

### Low quality / Lag
- Lower OBS output resolution to 720p
- Reduce bitrate to 2500 Kbps
- Use hardware encoder (NVENC/QuickSync)

## What's Actually Happening?

```
Your Camera/Screen → OBS (WHIP) → Daydream AI → Transformed Stream
                                        ↓
                                Playback URL (browser)
```

The Daydream AI processes your video in real-time using the WHIP protocol and transforms it based on your prompt!

## Next Steps

- Try different prompts (see [OBS-SETUP.md](./OBS-SETUP.md) for ideas)
- Adjust OBS settings for better quality
- Use with Claude Desktop for voice-controlled streaming
- Share your playback URL with friends!

**Full documentation:** [OBS-SETUP.md](./OBS-SETUP.md)

---

**Need help?** Check the logs: `cat server.log`
