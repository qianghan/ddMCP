# ControlNet Update Limitation - Documentation Fix

**Date:** October 9, 2025  
**Issue:** ControlNets cannot be updated mid-stream (Daydream API limitation)  
**Status:** ✅ Documentation updated to reflect reality

---

## 🔍 **What Was Wrong**

The MCP documentation implied that ControlNets could be updated mid-stream using `update_prompt_advanced`. This was **incorrect**.

### **The Reality:**
- ✅ ControlNets CAN be set during initial stream creation (`start_stream_advanced`)
- ❌ ControlNets CANNOT be modified on running streams (`update_prompt_advanced`)
- This is a **Daydream API limitation**, not an MCP implementation issue

---

## 📝 **Files Updated**

### **1. ADVANCED-TOOLS-GUIDE.md**
- ✅ Added section: "⚠️ Important API Limitations"
- ✅ Clarified what CAN and CANNOT be updated mid-stream
- ✅ Added examples showing correct workflow
- ✅ Explained why ControlNets can't be updated (pipeline reinitialization)

### **2. src/stdio-server.ts**
- ✅ Updated `update_prompt_advanced` description
- ✅ Added clear warning: "ControlNets CANNOT be updated mid-stream"
- ✅ Specified what IS supported: negative prompts, resolution, IP-Adapter, etc.

### **3. src/server.ts**
- ✅ Updated `update_prompt_advanced` description  
- ✅ Added same warning about ControlNet limitation
- ✅ Clarified supported vs unsupported parameters

### **4. CHANGELOG.md**
- ✅ Added "Known Limitations" section to v0.2.0
- ✅ Documented ControlNet limitation
- ✅ Explained workaround (stop and restart)

### **5. API-LIMITATIONS.md** (NEW)
- ✅ Created comprehensive reference document
- ✅ Lists all parameters: updatable vs creation-only
- ✅ Provides practical examples and workflows
- ✅ Explains technical reasons for limitations
- ✅ Includes best practices and summary tables

### **6. README.md**
- ✅ Added warning about ControlNet limitation
- ✅ Links to API-LIMITATIONS.md for details

---

## 🎯 **What Users Need to Know**

### **✅ CAN Update Mid-Stream:**
- Prompt changes
- Negative prompts
- Quality settings (inference steps, guidance scale)
- Resolution (may cause brief glitch)
- IP-Adapter references
- LoRA models
- Delta strength
- Seed values

### **❌ CANNOT Update Mid-Stream:**
- ControlNets (add/remove/modify)
- Pipeline model (SD vs SDXL)

---

## 🔄 **Correct Workflow**

### **To Change ControlNets:**

**❌ Old (incorrect) assumption:**
```
"Update stream to add depth ControlNet"
```

**✅ New (correct) workflow:**
```
1. "Stop stream str_abc123"
2. "Start new stream with:
    - Prompt: [your prompt]
    - Depth ControlNet at scale 0.7"
3. Update OBS with new WHIP URL
```

---

## 💡 **Why This Matters**

### **Technical Reason:**
ControlNets fundamentally modify the diffusion pipeline by:
- Adding neural network layers
- Processing input frames with preprocessors
- Injecting spatial conditioning throughout the model

Changing them mid-stream would require:
- Deallocating and reallocating model layers
- Reinitializing pipeline state
- Potentially dropping frames during transition

The Daydream API prioritizes **stream stability** over dynamic ControlNet changes.

---

## 📊 **Impact on MCP**

### **MCP Code:**
- ✅ No code changes needed
- ✅ MCP already correctly passes ControlNets to API
- ✅ The limitation is in the Daydream API itself

### **MCP Documentation:**
- ✅ Now accurately reflects API capabilities
- ✅ Warns users about limitations upfront
- ✅ Provides clear workarounds

---

## 🚀 **Next Steps for Users**

1. **Read the updated documentation:**
   - `API-LIMITATIONS.md` - Complete reference
   - `ADVANCED-TOOLS-GUIDE.md` - Usage examples

2. **Plan ControlNets at stream creation:**
   - Choose all needed ControlNets upfront
   - Avoid mid-stream changes

3. **Use updates for other parameters:**
   - Prompt changes work great mid-stream
   - Negative prompts, quality settings, etc. all work

4. **Restart when ControlNets need changing:**
   - Stop current stream
   - Start new stream with desired ControlNets
   - Update OBS configuration

---

## 📖 **Documentation Hierarchy**

```
README.md
  ├─ Quick overview + warning about ControlNets
  └─ Links to detailed docs

API-LIMITATIONS.md (NEW)
  ├─ Comprehensive reference
  ├─ What can/cannot be updated
  ├─ Examples and workflows
  └─ Technical explanations

ADVANCED-TOOLS-GUIDE.md
  ├─ How to use advanced features
  ├─ API limitations section
  └─ Practical examples

CHANGELOG.md
  └─ Known limitations in v0.2.0
```

---

## ✅ **Resolution**

**Problem:** Documentation incorrectly implied ControlNets could be updated mid-stream

**Solution:** 
1. ✅ Updated all documentation to reflect API reality
2. ✅ Added clear warnings in tool descriptions
3. ✅ Created comprehensive API-LIMITATIONS.md
4. ✅ Provided correct workflows and workarounds

**Status:** Documentation now accurate and user-friendly!

---

**Credit:** Thank you to the user who discovered and reported this limitation through real-world testing! 🙏

---

**Files Modified:**
- `ADVANCED-TOOLS-GUIDE.md`
- `src/stdio-server.ts`
- `src/server.ts`
- `CHANGELOG.md`
- `README.md`

**Files Created:**
- `API-LIMITATIONS.md` ⭐
- `CONTROLNET-UPDATE-FIX.md` (this file)

**No Code Bugs:** The MCP implementation was always correct. Only documentation needed fixing.

