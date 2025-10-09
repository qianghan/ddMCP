# MCP Tool Parameters Guide

Complete reference for what parameters each tool accepts.

---

## 🎬 **start_stream** - Create New Stream

### ✅ **Accepts Pipeline/Model Selection**

**Yes!** You can specify which AI model (pipeline) to use when creating a stream.

### Parameters:

| Parameter | Type | Required? | Description | Example Values |
|-----------|------|-----------|-------------|----------------|
| `pipeline_id` | string | No (defaults to pip_SD-turbo) | AI model to use | `pip_SD-turbo`, `pip_SDXL-turbo`, `pip_SD15` |
| `prompt` | string | No | Text description for AI | `"cyberpunk city with neon lights"` |
| `num_inference_steps` | number | No | Quality vs speed (1-100) | `50` (higher = better quality, slower) |
| `seed` | number | No | For reproducible results | `42` |
| `guidance_scale` | number | No | How closely to follow prompt | `7.5` |

### Example Prompts for Claude/ChatGPT:

**Basic (uses default pip_SD-turbo):**
```
Start a Daydream stream with prompt: cyberpunk city with neon lights
```

**Specify model/pipeline:**
```
Start a Daydream stream using pipeline pip_SDXL-turbo with prompt: 
Van Gogh oil painting style
```

**With all options:**
```
Start a stream with:
- Pipeline: pip_SDXL-turbo
- Prompt: magical forest with glowing mushrooms
- Inference steps: 50
- Seed: 42
- Guidance scale: 7.5
```

### Available Pipelines:

| Pipeline ID | Description | Speed | Quality |
|-------------|-------------|-------|---------|
| `pip_SD-turbo` | Stable Diffusion Turbo | ⚡ Fastest | ⭐⭐⭐ Good |
| `pip_SDXL-turbo` | SDXL Turbo | ⚡⚡ Fast | ⭐⭐⭐⭐ Better |
| `pip_SD15` | Stable Diffusion 1.5 | ⚡⚡⚡ Slower | ⭐⭐⭐⭐⭐ Best |

**Default:** `pip_SD-turbo` (best balance of speed and quality)

---

## 🔄 **update_prompt** - Update Existing Stream

### ❌ **Does NOT Accept Pipeline/Model Changes**

**No!** You **cannot** change the pipeline/model after a stream is created. This is a Daydream API limitation.

### Parameters:

| Parameter | Type | Required? | Description | Can Change? |
|-----------|------|-----------|-------------|-------------|
| `session_id` | string | ✅ **YES** | Stream session ID | N/A (identifier) |
| `prompt` | string | No | New text description | ✅ Yes |
| `num_inference_steps` | number | No | Quality vs speed (1-100) | ✅ Yes |
| `seed` | number | No | Random seed | ✅ Yes |
| `guidance_scale` | number | No | Prompt adherence | ✅ Yes |
| `pipeline_id` | - | - | **NOT SUPPORTED** | ❌ **No** |

### What You CAN Update:

✅ **Prompt** - Change the artistic style/description
✅ **Inference steps** - Adjust quality vs speed
✅ **Seed** - Change randomness
✅ **Guidance scale** - How strictly to follow prompt

### What You CANNOT Update:

❌ **Pipeline/Model** - Fixed at creation time
❌ **Input source** - Fixed at creation time

### Example Prompts for Claude/ChatGPT:

**Update prompt only:**
```
Update session str_abc123 with prompt: watercolor painting style
```

**Update multiple parameters:**
```
Update session str_abc123 with:
- Prompt: cyberpunk aesthetic with neon lights
- Inference steps: 75
- Seed: 123
```

**What WON'T work:**
```
Update session str_abc123 to use pipeline pip_SDXL-turbo  ❌
(Can't change pipeline after creation)
```

---

## 📊 **get_status** - Check Stream Info

### Parameters:

| Parameter | Type | Required? | Description |
|-----------|------|-----------|-------------|
| `session_id` | string | ✅ **YES** | Stream session ID |

### Example Prompts:

```
Check status for session str_abc123
```

```
What's the playback URL for session str_abc123?
```

### Returns:

- Session ID
- **Pipeline ID** (the model being used)
- WHIP URL (for OBS)
- Playback URL (to watch)
- Playback ID

**Note:** The status response shows which pipeline is being used, but you can't change it.

---

## 🛑 **stop_stream** - Stop Stream

### Parameters:

| Parameter | Type | Required? | Description |
|-----------|------|-----------|-------------|
| `session_id` | string | ✅ **YES** | Stream session ID |

### Example Prompts:

```
Stop stream session str_abc123
```

---

## 🎯 **Summary: Model/Pipeline Support**

### ✅ **When Creating (start_stream):**

**YES** - You can specify the model/pipeline:

```
Start a stream using pipeline pip_SDXL-turbo with prompt: your style here
```

Available models:
- `pip_SD-turbo` (default, fastest)
- `pip_SDXL-turbo` (better quality)
- `pip_SD15` (best quality, slower)

### ❌ **When Updating (update_prompt):**

**NO** - You cannot change the model/pipeline:

```
Update session str_abc123 to use pip_SDXL-turbo  ❌ Won't work
```

**Why?** The Daydream API doesn't support changing pipelines for active streams. You must create a new stream if you want a different model.

---

## 🔄 **Workaround: Switch Models**

If you want to change models, create a new stream:

### Example Workflow:

```
You: "I have session str_abc123 with SD-turbo, but I want better 
     quality. Can we switch to SDXL-turbo?"

Claude: I can't change the pipeline for an existing stream, but I can 
        create a new stream with SDXL-turbo for you.
        
You: "Yes, please create a new one with the same prompt but SDXL"

Claude: [Calls start_stream with pipeline_id: pip_SDXL-turbo]
        ✅ New stream created!
        Session ID: str_newstream456
        Pipeline: pip_SDXL-turbo
        
You: "Great! Now stop the old stream str_abc123"

Claude: [Calls stop_stream]
        ✅ Old stream stopped
```

---

## 💡 **Best Practices**

### Choose Your Pipeline at Start

Think about your needs:

**For fastest processing (live streaming):**
```
Start a stream with pipeline pip_SD-turbo and prompt: cyberpunk city
```

**For better quality (recorded content):**
```
Start a stream with pipeline pip_SDXL-turbo and prompt: artistic portrait
```

**For best quality (high-end production):**
```
Start a stream with pipeline pip_SD15 and prompt: cinematic masterpiece
```

### Can't Decide? Use Default

If you don't specify, it uses `pip_SD-turbo` which is a good balance.

```
Start a stream with prompt: your style here
(Uses pip_SD-turbo automatically)
```

---

## 📋 **Parameter Quick Reference**

### start_stream
```
✅ pipeline_id (choose model)
✅ prompt
✅ num_inference_steps
✅ seed
✅ guidance_scale
```

### update_prompt
```
✅ session_id (required)
✅ prompt
✅ num_inference_steps
✅ seed
✅ guidance_scale
❌ pipeline_id (can't change model)
```

### get_status
```
✅ session_id (required)
```

### stop_stream
```
✅ session_id (required)
```

---

## 🎨 **Real-World Examples**

### Example 1: High-Quality Artistic Stream

```
You: "Start a stream with SDXL-turbo pipeline for best quality, 
     with prompt: impressionist oil painting in the style of Monet, 
     with 75 inference steps"

AI: [Creates stream with pip_SDXL-turbo, prompt, steps: 75]
    ✅ High-quality stream created!
```

### Example 2: Fast Live Streaming

```
You: "Start a fast stream for live gaming with prompt: 
     epic fantasy game world"

AI: [Uses default pip_SD-turbo]
    ✅ Fast stream ready for live use!
```

### Example 3: Adjusting Quality Mid-Stream

```
You: "Update session str_abc123 to use more inference steps 
     for better quality"

AI: [Updates num_inference_steps to 75]
    ✅ Quality increased!
    
    Note: The pipeline remains the same (can't change that)
```

---

## ⚠️ **Important Limitations**

### What You CANNOT Do:

1. ❌ **Change pipeline/model** after stream creation
   - Must create new stream with different pipeline
   
2. ❌ **Change input source** after creation
   - Stream is tied to its WHIP URL

3. ❌ **Merge multiple streams**
   - Each stream is independent

### What You CAN Do:

1. ✅ **Change prompt** anytime
2. ✅ **Adjust quality settings** anytime
3. ✅ **Create multiple streams** with different pipelines
4. ✅ **Switch between streams** by stopping one and starting another

---

## 🚀 **Terminal Commands with Pipeline Selection**

```bash
# Create stream with specific pipeline
node start-obs-stream.js "Your prompt"
# Currently uses pip_SD-turbo (default)

# To use different pipeline, you'd need to modify the script
# Or use Claude/ChatGPT to call start_stream with pipeline_id
```

**Note:** The `start-obs-stream.js` script currently uses the default pipeline. To use different pipelines, prompt your AI assistant directly.

---

## 📚 **Related Documentation**

- **API Compliance:** `API-COMPLIANCE.md` - Official Daydream API parameters
- **Prompting Guide:** `CLAUDE-PROMPTS.md` - How to phrase requests
- **Commands:** `COMMANDS.md` - Terminal command reference

---

**Summary:**
- ✅ **start_stream**: Accepts `pipeline_id` to choose model
- ❌ **update_prompt**: Does NOT accept `pipeline_id` (can't change model)
- 💡 **To switch models**: Create a new stream with different pipeline_id
