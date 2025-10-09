# Advanced Daydream API Parameters Support

## Current Status: Limited Support

### ❌ **Currently NOT Supported:**

The MCP currently only exposes **basic parameters**:
- ✅ `pipeline_id` - Model selection
- ✅ `prompt` - Text description  
- ✅ `num_inference_steps` - Quality/speed
- ✅ `seed` - Reproducibility
- ✅ `guidance_scale` - Prompt adherence

### ❌ **Advanced Parameters NOT Yet Exposed:**

According to the Daydream API, these advanced parameters exist but are **not yet available** in our MCP tools:

**ControlNets:**
- Multiple ControlNet models
- Conditioning scales
- Preprocessors (pose, depth, canny, etc.)
- Control guidance start/end

**IP-Adapter:**
- Image prompts
- Style reference images
- Adapter strength

**Advanced Settings:**
- `delta` - Strength parameter
- `width` / `height` - Resolution control
- `lora_dict` - LoRA models
- `lcm_lora_id` - LCM LoRA selection
- `acceleration` - TensorRT optimization
- `do_add_noise` - Noise injection
- `t_index_list` - Specific timesteps
- `negative_prompt` - What to avoid
- `use_denoising_batch` - Batch processing
- `normalize_seed_weights` - Weight normalization
- And many more...

---

## 🔧 **Why Not Supported Yet?**

### Reasons:

1. **Complexity** - 30+ advanced parameters
2. **User Experience** - Most users only need basic params
3. **API Changes** - Advanced params may change frequently
4. **Testing** - Each parameter needs validation
5. **Documentation** - Requires extensive docs

### Current Design Philosophy:

**80/20 Rule:**
- 80% of use cases need: pipeline, prompt, inference steps
- 20% of use cases need: advanced parameters

We focused on the 80% first.

---

## ✅ **NOW SUPPORTED! (Updated: October 9, 2025)**

### Advanced Tools Added

We've added `start_stream_advanced` and `update_prompt_advanced` that support:

✅ **Negative prompts** - Avoid unwanted features
✅ **Resolution control** - width/height
✅ **ControlNets** - Pose, depth, edge detection
✅ **IP-Adapter** - Image style references
✅ **Delta** - Strength parameter
✅ **LoRA models** - Custom models
✅ **Advanced denoising** - LCM LoRA, noise control

**The LLM automatically chooses the right tool based on what you ask for!**

See: `ADVANCED-TOOLS-GUIDE.md` for complete examples and usage.

---

## ✅ **What You CAN ALSO Do**

### Alternative: Use Terminal Commands Directly

You can still access ALL Daydream API parameters by calling the API directly:

```bash
# Create stream with advanced parameters
curl -X POST https://api.daydream.live/v1/streams \
  -H "Authorization: Bearer $DAYDREAM_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "pipeline_id": "pip_SDXL-turbo",
    "params": {
      "prompt": "cyberpunk city",
      "num_inference_steps": 50,
      "guidance_scale": 7.5,
      "negative_prompt": "blurry, low quality",
      "width": 768,
      "height": 768,
      "delta": 0.7,
      "controlnets": [
        {
          "enabled": true,
          "model_id": "thibaud/controlnet-sd21-canny-diffusers",
          "conditioning_scale": 0.8
        }
      ]
    }
  }'
```

---

## 🚀 **Roadmap: Adding Advanced Parameters**

### Phase 1: High-Priority Parameters (Next Update)

```typescript
// start_stream will support:
{
  pipeline_id: string
  params: {
    prompt: string
    negative_prompt: string        // NEW
    num_inference_steps: number
    guidance_scale: number
    seed: number
    width: number                   // NEW
    height: number                  // NEW
    delta: number                   // NEW
  }
}
```

### Phase 2: ControlNets Support

```typescript
{
  controlnets: [
    {
      enabled: boolean
      model_id: string              // NEW
      conditioning_scale: number    // NEW
      preprocessor: string          // NEW
    }
  ]
}
```

### Phase 3: IP-Adapter & LoRA

```typescript
{
  ip_adapter: {                     // NEW
    enabled: boolean
    scale: number
    image_url: string
  },
  lora_dict: {                      // NEW
    model_name: string
    scale: number
  }
}
```

---

## 💡 **Request for Advanced Parameters**

If you need specific advanced parameters now, I can extend the MCP to support them!

### What I Need to Know:

1. **Which parameters do you need most?**
   - ControlNets?
   - IP-Adapter?
   - Resolution control?
   - Negative prompts?
   - All of them?

2. **Your use case?**
   - More control over output
   - Specific artistic effects
   - Performance optimization
   - Research/experimentation

### I Can Add:

Let me know which parameters you want, and I'll extend both servers (`server.ts` and `stdio-server.ts`) to support them with proper schemas and validation.

---

## 🔍 **Current Parameter Coverage**

| Category | Parameters | MCP Support | Coverage |
|----------|------------|-------------|----------|
| **Basic** | pipeline_id, prompt | ✅ Yes | 100% |
| **Quality** | num_inference_steps, guidance_scale | ✅ Yes | 100% |
| **Reproducibility** | seed | ✅ Yes | 100% |
| **Resolution** | width, height | ❌ No | 0% |
| **Refinement** | negative_prompt, delta | ❌ No | 0% |
| **ControlNets** | 5+ ControlNet models | ❌ No | 0% |
| **IP-Adapter** | Image conditioning | ❌ No | 0% |
| **LoRA** | Custom models | ❌ No | 0% |
| **Advanced** | 20+ technical params | ❌ No | 0% |

**Overall Coverage:** ~20% of Daydream API parameters

---

## 🎯 **Should I Add Advanced Parameters?**

### Pros of Adding:

✅ Full control over Daydream features
✅ Power users can fine-tune everything
✅ Match Daydream API capabilities 1:1
✅ Enable advanced workflows

### Cons of Adding:

❌ More complex for beginners
❌ Longer schema definitions
❌ More validation needed
❌ More documentation to write

### My Recommendation:

**Add them as optional "advanced mode":**

```typescript
// Simple mode (current)
{
  prompt: "cyberpunk city"
}

// Advanced mode (proposed)
{
  prompt: "cyberpunk city",
  advanced: {
    negative_prompt: "blurry",
    controlnets: [...],
    ip_adapter: {...}
  }
}
```

---

## 🚀 **Next Steps**

### Option 1: I Can Add Them Now

Tell me which parameters you want, and I'll:
1. Extend the MCP tool schemas
2. Add validation
3. Update documentation
4. Test with Daydream API
5. Update all client configs

### Option 2: Keep It Simple for Now

Most users are happy with:
- Pipeline selection (model)
- Prompt (style)
- Inference steps (quality)

Advanced users can use direct API calls or Python SDK.

### Option 3: Create Advanced Tools

Add separate MCP tools:
- `start_stream` (simple, current)
- `start_stream_advanced` (all parameters)
- `update_prompt` (simple, current)
- `update_prompt_advanced` (all parameters)

---

## 📝 **What Would You Like?**

Let me know if you want me to:

1. ✅ **Add all advanced parameters** to existing tools
2. ✅ **Create separate advanced tools**
3. ✅ **Add specific parameters only** (tell me which ones)
4. ✅ **Keep current simple version** (for ease of use)

I can implement any of these options quickly!

---

**Current Answer:** ❌ No, advanced parameters (ControlNets, IP-Adapter, etc.) are **not yet supported**. But I can add them if you need them! Just let me know which ones are most important for your use case.


