# Basic Usage Guide

**Learn how to control Daydream streams with natural language.**

---

## Understanding the Workflow

1. **START** a stream → Get session ID & playback URL
2. **UPDATE** the stream → Change parameters mid-stream
3. **CHECK** status → Get URLs and info
4. **STOP** when done → End the stream

---

## Creating Your First Stream

### **Simple Stream:**
```
"Start a new stream with cyberpunk aesthetic"
```

**Response:**
```
✅ Stream started successfully!
   Session ID: str_abc123xyz
   WHIP URL: https://...
   Playback URL: https://lvpr.tv/?v=xxxxx
```

### **With Specific Parameters:**
```
"Start a stream with:
 - SDXL-turbo pipeline
 - Prompt: professional portrait
 - 50 inference steps for high quality"
```

---

## Updating Streams

### **Change Style:**
```
"Update the stream to watercolor painting style"
```

### **Adjust Quality:**
```
"Increase inference steps to 75 for better quality"
```

### **Change Multiple Things:**
```
"Update my stream with:
 - New prompt: dramatic sunset landscape
 - Higher quality (75 steps)
 - Random seed for variety"
```

---

## Checking Stream Status

```
"What's the status of my stream?"

"Get the playback URL"

"Show me stream details"
```

**Response includes:**
- Session ID
- WHIP URL (for OBS)
- Playback URL
- Current parameters

---

## Stopping Streams

```
"Stop the stream"

"End the current stream"
```

**Note:** Streams also auto-expire after inactivity.

---

## Key Phrases

### **To CREATE a new stream:**
Use these words:
- ✅ "Start"
- ✅ "Create"
- ✅ "New stream"
- ✅ "Begin"

### **To UPDATE existing stream:**
Use these words:
- ✅ "Update"
- ✅ "Change"
- ✅ "Modify"
- ✅ "Adjust"
- ✅ "Set"

**Important:** The AI automatically chooses the right tool based on your words!

---

## Common Workflows

### **Workflow 1: Quick Test**
```
1. "Start a test stream with anime style"
2. "Update to more vibrant colors"
3. "Stop the stream"
```

### **Workflow 2: Iterate on Style**
```
1. "Start stream with portrait style"
2. "Make it more dramatic"
3. "Add softer lighting"
4. "Increase detail quality"
5. "Perfect! Keep this running"
```

### **Workflow 3: OBS Integration**
```
1. "Start a stream for OBS with cyberpunk city"
2. Copy WHIP URL to OBS
3. Start streaming in OBS
4. "Update to different time of day"
5. See changes live in playback
```

---

## Examples by Use Case

### **Webcam Transform:**
```
"Start a stream that makes me look like an anime character"
```

### **Screen Recording:**
```
"Create a stream that turns my screen into watercolor art"
```

### **Art Generation:**
```
"Start stream with: dramatic landscape, golden hour lighting, cinematic"
```

### **Style Exploration:**
```
1. "Start with realistic portrait style"
2. "Update to oil painting"
3. "Now try pencil sketch"
4. "Back to photorealistic"
```

---

## Pipeline Options

You can specify different AI models:

### **SD-turbo** (Default)
```
"Start a stream with SD-turbo"
```
- **Speed:** Fast
- **Quality:** Good
- **Best for:** Real-time, quick iterations

### **SDXL-turbo**
```
"Start a stream with SDXL-turbo for higher quality"
```
- **Speed:** Medium
- **Quality:** Excellent
- **Best for:** High-quality output, detailed work

### **SD15**
```
"Start a stream with SD15"
```
- **Speed:** Medium
- **Quality:** Good
- **Best for:** Stable, reliable results

---

## Quality Settings

### **Inference Steps:**
```
"Use 10 steps for fast processing"   # Fast, lower quality
"Use 50 steps for balanced quality"  # Balanced
"Use 100 steps for maximum quality"  # Slow, highest quality
```

### **Guidance Scale:**
```
"Set guidance scale to 5"   # Subtle adherence to prompt
"Use guidance scale 10"     # Strong adherence to prompt
```

### **Seed:**
```
"Use seed 42 for reproducibility"  # Same seed = same results
"Random seed for variety"           # Different each time
```

---

## Tips & Best Practices

### **1. Be Specific with Prompts**
❌ "Make it cool"
✅ "Update to cyberpunk aesthetic with neon lights and rain"

### **2. Iterate Gradually**
```
1. Start simple: "Portrait style"
2. Add details: "Add dramatic lighting"
3. Refine: "Softer shadows"
4. Polish: "Increase sharpness slightly"
```

### **3. Use Reference Context**
```
"Update the stream..." (refers to current stream)
"Change my stream..."  (refers to current stream)
```

### **4. Batch Updates**
Instead of multiple commands, do it at once:
```
❌ "Update prompt"
❌ "Update quality"  
❌ "Update seed"

✅ "Update with: new prompt, 75 steps, seed 42"
```

---

## Troubleshooting

### **"Stream not found"**
- Wait 10-30 seconds after creating (needs to initialize)
- Check you're using correct session ID
- Stream may have expired (inactive > 30 min)

### **"No active stream"**
- Create a stream first: `"Start a new stream..."`
- Check if previous stream was stopped

### **"Update not applying"**
- Wait a moment for changes to propagate
- Check playback URL to see actual output
- Some changes take 5-10 seconds to show

---

## Next Steps

Ready for more advanced features?

- **[Advanced Features Guide](./advanced-features.md)** - ControlNets, IP-Adapter, etc.
- **[OBS Streaming Guide](./obs-streaming.md)** - Stream from OBS 30+
- **[Parameter Reference](../reference/parameters.md)** - All available parameters

---

**Questions?** Check the [Troubleshooting Guide](../troubleshooting/common-issues.md)

