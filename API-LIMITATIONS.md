# Daydream API Limitations

This document clarifies what parameters can and cannot be modified on running streams.

---

## ⚠️ **Critical Limitation: ControlNets**

### **ControlNets CANNOT Be Updated Mid-Stream**

**The Problem:**
- Once a stream is running, the Daydream API does not allow ControlNet modifications
- This includes: adding, removing, or changing ControlNet parameters

**Why:**
- ControlNets fundamentally alter the diffusion pipeline
- Changing them requires reinitializing the entire model
- This would cause stream interruption and quality issues

**Workaround:**
```bash
# ❌ This will FAIL:
"Update stream str_abc123 to add depth ControlNet"
→ API returns error: ControlNets cannot be modified

# ✅ This WORKS:
1. "Stop stream str_abc123"
2. "Start new stream with depth ControlNet at scale 0.7"
```

---

## ✅ **What CAN Be Updated Mid-Stream**

These parameters can be safely modified on running streams:

| Parameter | Description | Notes |
|-----------|-------------|-------|
| `prompt` | Text description | Changes style in real-time |
| `negative_prompt` | What to avoid | Helps refine output quality |
| `num_inference_steps` | Quality setting | May affect performance |
| `guidance_scale` | Prompt adherence | Adjusts how closely it follows prompt |
| `seed` | Random seed | Changes variation |
| `delta` | Strength (0.0-1.0) | Affects transformation intensity |
| `ip_adapter` | Image style reference | Can change reference image |
| `lora_dict` | LoRA models | Switch custom models |
| `width` / `height` | Resolution | May cause brief glitch |
| `use_lcm_lora` | Fast generation | Toggle acceleration |
| `do_add_noise` | Noise injection | Affects output variance |

---

## ❌ **What CANNOT Be Updated Mid-Stream**

These can only be set during initial stream creation:

| Parameter | Reason |
|-----------|--------|
| `controlnets` | Requires pipeline reinitialization |
| `pipeline_id` | Model cannot be swapped mid-stream |

---

## 📋 **Practical Examples**

### **Example 1: Successful Update**
```
User: "Update stream str_abc123 to add negative prompt: blurry, distorted"
AI: ✅ Updated successfully!
```

**Why it works:** Negative prompts can be changed mid-stream.

---

### **Example 2: Failed Update**
```
User: "Update stream str_abc123 to add pose ControlNet"
AI: ❌ Failed - ControlNets cannot be updated mid-stream
```

**Why it fails:** ControlNets can only be set at creation.

**Fix:**
```
User: "Stop stream str_abc123 and start a new one with:
      - Prompt: professional portrait
      - Pose ControlNet at scale 0.7"
      
AI: ✅ New stream created with ControlNet!
    Session: str_xyz789
```

---

### **Example 3: Changing ControlNet Settings**
```
# ❌ Cannot do this:
"Change the depth ControlNet scale from 0.5 to 0.8"

# ✅ Must do this instead:
"Stop current stream and start new one with depth ControlNet at scale 0.8"
```

---

## 🔄 **Workflow for ControlNet Changes**

If you need to change ControlNet configuration:

1. **Save your current settings**
   ```
   Current: Session str_abc123
   - Pipeline: pip_SDXL-turbo
   - Prompt: "cyberpunk city"
   - ControlNet: tile at scale 0.5
   ```

2. **Stop the stream**
   ```
   "Stop stream str_abc123"
   ```

3. **Start new stream with desired ControlNets**
   ```
   "Start new stream with:
    - Pipeline: pip_SDXL-turbo  
    - Prompt: cyberpunk city
    - Depth ControlNet at scale 0.7
    - Tile ControlNet at scale 0.5"
   ```

4. **Configure OBS with new WHIP URL**
   - Copy the new WHIP URL
   - Update OBS Stream settings
   - Restart streaming

---

## 💡 **Best Practices**

### **1. Plan ControlNets at Start**

**Good approach:**
```
"Start stream with:
 - SDXL-turbo
 - Prompt: portrait
 - Pose ControlNet at 0.7
 - Edge detection at 0.5"
```

Choose all ControlNets you might need upfront to avoid restarts.

### **2. Use Updates for Style Tweaks**

**During stream:**
```
"Update to dramatic lighting"
"Add negative prompt: blur"
"Change seed to 42"
```

These changes work seamlessly without interruption.

### **3. Restart Only for Major Changes**

**When to restart:**
- Need to add/remove ControlNets
- Need to change ControlNet parameters
- Need to switch pipeline model

**When to update:**
- Tweaking prompt/style
- Adjusting quality settings
- Changing filters (negative prompt)

---

## 🎯 **Summary Table**

| Action | Mid-Stream Update | Requires Restart |
|--------|-------------------|------------------|
| Change prompt | ✅ Yes | ❌ No |
| Add negative prompt | ✅ Yes | ❌ No |
| Change quality | ✅ Yes | ❌ No |
| Change resolution | ✅ Yes* | ❌ No |
| Update IP-Adapter | ✅ Yes | ❌ No |
| Add ControlNet | ❌ No | ✅ Yes |
| Remove ControlNet | ❌ No | ✅ Yes |
| Change ControlNet scale | ❌ No | ✅ Yes |
| Change pipeline | ❌ No | ✅ Yes |

\* Resolution changes may cause brief visual glitch

---

## 🔍 **Technical Details**

### **Why ControlNets Are Special**

ControlNets are different from other parameters because they:

1. **Modify Model Architecture**
   - Add additional neural network layers
   - Inject spatial conditioning at multiple depths
   - Require significant memory allocation

2. **Process Input Frames**
   - Run preprocessors (pose detection, edge detection, etc.)
   - Generate conditioning maps
   - Merge with base model predictions

3. **Affect Pipeline State**
   - Cannot be hot-swapped without reinitialization
   - Changing them mid-stream would break internal state
   - Would require dropping frames during transition

### **Why Other Parameters Can Update**

Parameters like `prompt`, `negative_prompt`, `guidance_scale`, etc.:
- Don't modify model architecture
- Only affect the text conditioning
- Can be changed frame-to-frame without issues
- Implemented as simple value updates in the inference loop

---

## 📖 **Related Documentation**

- `ADVANCED-TOOLS-GUIDE.md` - How to use advanced features
- `ADVANCED-PARAMETERS.md` - Complete parameter reference  
- `CHANGELOG.md` - Version history and known issues
- `QUICKSTART.md` - Getting started guide

---

**Last Updated:** October 9, 2025  
**Version:** 0.2.0  
**Status:** Confirmed limitation via API testing

