# Advanced Tools Guide

**Automatic tool selection with advanced parameter support**

---

## 🎯 **How It Works - Smart Tool Selection**

The LLM automatically chooses between simple and advanced tools based on what you ask for!

### **You Don't Need to Specify:**

❌ Don't say: "Use start_stream_advanced"
✅ Just say: "Start a stream with ControlNets"

**The LLM sees both tools and picks the right one based on keywords!**

---

## 🛠️ **Available Tools (6 Total)**

### **Basic Tools** (4 tools)
1. `start_stream` - Simple stream creation
2. `update_prompt` - Simple updates
3. `get_status` - Check stream
4. `stop_stream` - Stop stream

### **Advanced Tools** (2 new tools)
5. `start_stream_advanced` - With ControlNets, IP-Adapter, etc.
6. `update_prompt_advanced` - Update advanced parameters

---

## 🤖 **Automatic Selection Examples**

### **Simple Prompts → Uses Basic Tools**

```
"Start a stream with cyberpunk aesthetic"
→ LLM uses: start_stream ✅
```

```
"Update session str_abc123 to watercolor style"
→ LLM uses: update_prompt ✅
```

### **Advanced Prompts → Uses Advanced Tools**

```
"Start a stream with ControlNets for pose detection"
→ LLM uses: start_stream_advanced ✅
```

```
"Update session str_abc123 with negative prompt: blurry, low quality"
→ LLM uses: update_prompt_advanced ✅
```

```
"Create a stream at 768x768 resolution"
→ LLM uses: start_stream_advanced ✅
```

```
"Add IP-Adapter with this image reference: https://example.com/style.jpg"
→ LLM uses: start_stream_advanced or update_prompt_advanced ✅
```

---

## 📋 **Advanced Parameters Now Supported**

### **Resolution Control**
```
"Start a stream at 1024x1024 resolution with prompt: portrait"
```

Parameters: `width`, `height`

### **Negative Prompts**
```
"Create a stream with prompt: beautiful landscape 
and negative prompt: blurry, low quality, distorted"
```

Parameter: `negative_prompt`

### **ControlNets**
```
"Start a stream with pose detection ControlNet enabled"
```

Parameter: `controlnets` array

**Example ControlNet config:**
```json
{
  "controlnets": [
    {
      "enabled": true,
      "model_id": "thibaud/controlnet-sd21-openpose-diffusers",
      "preprocessor": "pose_tensorrt",
      "conditioning_scale": 0.7
    }
  ]
}
```

###**IP-Adapter (Image References)**
```
"Use this image as style reference: https://example.com/style.jpg"
```

Parameter: `ip_adapter`

**Example IP-Adapter config:**
```json
{
  "ip_adapter": {
    "enabled": true,
    "scale": 0.8,
    "image_url": "https://example.com/style.jpg"
  }
}
```

### **Delta (Strength)**
```
"Start a stream with delta strength 0.5 for subtler effect"
```

Parameter: `delta` (0.0-1.0)

### **LoRA Models**
```
"Use custom LoRA model for anime style"
```

Parameter: `lora_dict`

### **Denoising Control**
```
"Enable LCM LoRA for faster generation"
```

Parameters: `use_lcm_lora`, `do_add_noise`

---

## 💬 **Example Conversations**

### **Example 1: Simple Creation (Auto-uses basic tool)**

```
You: "Start a Daydream stream with prompt: cyberpunk city"

Claude: [Automatically calls start_stream - the simple version]
        ✅ Stream created!
        Session: str_abc123
```

### **Example 2: Advanced Creation (Auto-uses advanced tool)**

```
You: "Start a stream with:
     - Prompt: cyberpunk city
     - Negative prompt: blurry, low quality
     - Resolution: 768x768
     - Enable pose ControlNet"

Claude: [Automatically calls start_stream_advanced]
        ✅ Advanced stream created!
        Negative prompt: blurry, low quality
        Resolution: 768x768
        ControlNets: 1 enabled
        Session: str_xyz789
```

### **Example 3: Simple Update (Auto-uses basic tool)**

```
You: "Update session str_abc123 to watercolor painting"

Claude: [Automatically calls update_prompt]
        ✅ Stream updated!
```

### **Example 4: Advanced Update (Auto-uses advanced tool)**

```
You: "Update session str_abc123 with:
     - New negative prompt: avoid blur and distortion
     - Increase resolution to 1024x1024"

Claude: [Automatically calls update_prompt_advanced]
        ✅ Advanced parameters updated!
        Negative prompt updated
        Resolution updated
```

---

## 🎨 **Supported Advanced Use Cases**

### **1. Pose-Guided Generation**
```
"Start a stream with OpenPose ControlNet to match human poses"
```

**What it does:** Detects human poses in your video and maintains them in the AI output

### **2. Edge-Guided Generation**
```
"Create a stream with Canny edge detection to preserve shapes"
```

**What it does:** Detects edges and ensures AI output follows the same structure

### **3. Depth-Guided Generation**
```
"Start with depth ControlNet to maintain 3D structure"
```

**What it does:** Preserves depth information for realistic 3D consistency

### **4. Style Transfer with IP-Adapter**
```
"Use this image for style reference: [URL] and apply to my stream"
```

**What it does:** Takes style from reference image and applies to your video

### **5. High-Resolution Output**
```
"Create a 1024x1024 high-resolution stream"
```

**What it does:** Generates at higher resolution (slower but better quality)

### **6. Quality Control with Negative Prompts**
```
"Stream with negative prompt: blurry, low quality, distorted, artifacts"
```

**What it does:** AI actively avoids these unwanted features

---

## 📊 **Tool Selection Logic**

The LLM sees these descriptions and automatically chooses:

### **Use start_stream (basic) when:**
- Simple prompt only
- Just want to change style
- Basic quality adjustments
- No mention of advanced features

### **Use start_stream_advanced when user mentions:**
- ❗ "ControlNet" or "pose detection" or "edge detection"
- ❗ "IP-Adapter" or "image reference" or "style reference"
- ❗ "negative prompt" or "avoid blur"
- ❗ "resolution" or "768x768" or "1024x1024"
- ❗ "delta" or "strength parameter"
- ❗ "LoRA" or "custom model"

**Same logic for update_prompt vs update_prompt_advanced**

---

## ✅ **Backward Compatibility**

### **Old Prompts Still Work:**

```
"Start a stream with cyberpunk aesthetic"
→ Works exactly as before ✅
```

```
"Update session str_abc123 to watercolor"
→ Works exactly as before ✅
```

### **New Advanced Prompts:**

```
"Start a stream with ControlNets and negative prompt"
→ Uses new advanced tool automatically ✅
```

**Your existing workflows are not affected!**

---

## 🧪 **Testing**

### Test Simple Tool:
```
"Start a Daydream stream with prompt: test scene"
```

Should use `start_stream` (basic)

### Test Advanced Tool:
```
"Start a stream with negative prompt: blur and 768x768 resolution"
```

Should use `start_stream_advanced`

### Check Which Tool Was Used:

Claude/ChatGPT will usually indicate in the response, or you can ask:
```
"Which tool did you just use?"
```

---

## 📚 **Complete Parameter Reference**

### **Basic Parameters** (both tools)
- `pipeline_id` - Model selection
- `prompt` - Style description
- `num_inference_steps` - Quality (1-100)
- `seed` - Reproducibility
- `guidance_scale` - Prompt adherence

### **Advanced Parameters** (advanced tools only)
- `negative_prompt` - What to avoid
- `width` / `height` - Resolution
- `delta` - Strength (0.0-1.0)
- `controlnets` - Array of ControlNet configs
  - `enabled` - On/off
  - `model_id` - Which ControlNet model
  - `preprocessor` - Detection method
  - `conditioning_scale` - Influence strength
- `ip_adapter` - Image-based style reference
  - `enabled` - On/off
  - `scale` - Influence strength
  - `image_url` - Reference image
- `lora_dict` - Custom LoRA models
- `use_lcm_lora` - LCM LoRA for speed
- `do_add_noise` - Noise injection

---

## 🎯 **When to Use Each**

### **Use Basic Tools When:**
- Just changing prompt/style
- Simple quality adjustments
- Quick experimentation
- Don't need fine control

### **Use Advanced Tools When (Automatic):**
- Need pose/edge/depth control
- Want to avoid specific artifacts
- Need specific resolution
- Using image style references
- Fine-tuning generation process
- Research/professional work

**The LLM decides for you based on what you mention!**

---

## 💡 **Pro Tips**

### **Tip 1: Mention Keywords**

Want advanced features? Just mention them:
```
"negative prompt"
"ControlNet"  
"IP-Adapter"
"resolution 768x768"
```

LLM will automatically use advanced tool!

### **Tip 2: Keep It Simple When Possible**

Basic tools are faster and simpler:
```
"cyberpunk aesthetic" 
→ Uses basic tool ✅ (faster)
```

Only add advanced params when you need them:
```
"cyberpunk with negative prompt: blur"
→ Uses advanced tool ✅ (when needed)
```

### **Tip 3: Combine Features**

```
"Start a stream with:
 - Prompt: portrait
 - Negative prompt: distorted face
 - Pose ControlNet enabled
 - Resolution: 1024x1024"
```

LLM will call `start_stream_advanced` with all parameters!

---

## 📖 **Complete Example**

### **Simple Workflow:**
```
You: "Start a stream with anime style"
AI: [Uses start_stream]
    ✅ Simple stream created

You: "Update session str_abc123 to more vibrant colors"
AI: [Uses update_prompt]
    ✅ Updated
```

### **Advanced Workflow:**
```
You: "Start a stream with:
     - SDXL-turbo pipeline
     - Prompt: professional portrait
     - Negative prompt: blur, low quality, distortion
     - Resolution: 768x768
     - Pose ControlNet for body tracking
     - Delta: 0.6 for subtler effect"

AI: [Uses start_stream_advanced automatically]
    ✅ Advanced stream created!
    Negative prompt: blur, low quality, distortion
    Resolution: 768x768
    ControlNets: 1 enabled
    Session: str_advanced123

You: "Now update the prompt to dramatic lighting"

AI: [Uses update_prompt_advanced]
    ✅ Advanced parameters updated!
    Prompt updated
```

---

## ✅ **Mid-Stream Updates: How It Works**

### **Smart Parameter Merging**

The MCP uses an intelligent update system:

1. **GET current stream state** - Retrieves all existing parameters
2. **MERGE your updates** - Combines new values with existing ones
3. **SEND complete parameters** - Ensures API gets all required fields

This means you can update **ANY advanced parameter** mid-stream, including:
- ✅ ControlNets (add, remove, modify)
- ✅ IP-Adapter settings
- ✅ Negative prompts
- ✅ Resolution
- ✅ LoRA models
- ✅ All other advanced parameters

**Example:**
```
# ✅ This WORKS:
"Update stream str_abc123 to change depth ControlNet scale to 0.8"

# How it works internally:
1. MCP fetches current stream (has existing ControlNet config)
2. Updates just the scale value: 0.5 → 0.8
3. Sends complete ControlNet config with all fields to API
4. ✅ Update successful!
```

### **Why This Matters:**

The Daydream API requires **ALL parameters** to be sent for advanced updates. If you only send partial data, the update fails.

**Before (❌ Failed):**
```json
// Only sending the changed value
{"controlnets": [{"conditioning_scale": 0.8}]}
→ API rejects: missing required fields
```

**After (✅ Works):**
```json
// MCP automatically provides all fields
{
  "controlnets": [{
    "model_id": "thibaud/controlnet-sd21-depth-diffusers",
    "conditioning_scale": 0.8,  // Your update
    "preprocessor": "depth_tensorrt",  // From existing config
    "enabled": true,  // From existing config
    "control_guidance_start": 0.0,  // From existing config
    "control_guidance_end": 1.0  // From existing config
  }]
}
→ ✅ Update successful!
```

### **What You Need to Provide:**

**Minimal example:**
```
"Update stream to add pose ControlNet with model thibaud/controlnet-sd21-openpose-diffusers"
```

The MCP automatically fills in defaults for missing fields:
- `conditioning_scale`: 1.0
- `enabled`: true
- `control_guidance_start`: 0.0
- `control_guidance_end`: 1.0
- `preprocessor`: '' (empty)

### **Limitations:**

❌ **These CANNOT be updated mid-stream:**
- `pipeline_id` - Cannot change model (SD vs SDXL) mid-stream

✅ **Everything else CAN be updated:**
- ControlNets, IP-Adapter, prompts, resolution, quality settings, etc.

---

## ✅ **Summary**

- **6 tools total** (4 basic + 2 advanced)
- **Automatic selection** - LLM chooses based on your words
- **Same interface** - Just talk naturally
- **Backward compatible** - Old prompts still work
- **Full Daydream API access** - All advanced features available

**You never need to specify which tool to use - the LLM is smart enough to figure it out!** 🧠

---

## 🔄 **Restart Required**

To use the new advanced tools:

```bash
# If using Claude/ChatGPT (stdio)
# Just restart Claude/ChatGPT Desktop

# If using Cursor/Roo (HTTP)
# Restart the server:
pkill -f "tsx.*server.ts"
npm run dev
```

Then test:
```
"Start a stream with negative prompt: blur and resolution 768x768"
```

Should automatically use advanced tool! ✅

---

**Created:** October 9, 2025  
**Tools:** 6 (4 basic + 2 advanced)  
**Selection:** Automatic based on keywords

