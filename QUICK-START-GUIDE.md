# Quick Start Guide - Using the Daydream MCP

**Version:** 0.2.1  
**Last Updated:** October 10, 2025

---

## 🎯 **Understanding the Tools**

The MCP provides **6 tools** organized in pairs:

### **For Creating NEW Streams:**
1. `start_stream` - Simple new stream (basic parameters)
2. `start_stream_advanced` - Advanced new stream (ControlNets, IP-Adapter, etc.)

### **For Updating EXISTING Streams:**
3. `update_prompt` - Update existing stream (basic parameters)
4. `update_prompt_advanced` - Update existing stream (advanced parameters)

### **For Managing Streams:**
5. `get_status` - Check stream details
6. `stop_stream` - Stop stream

---

## 📖 **Usage Examples**

### **Creating a New Stream**

#### **Simple:**
```
"Start a new stream with cyberpunk aesthetic"
→ Uses: start_stream
```

#### **Advanced:**
```
"Create a new stream with:
 - SDXL-turbo pipeline
 - Prompt: professional portrait
 - Depth ControlNet at scale 0.7
 - Negative prompt: blurry, distorted"
→ Uses: start_stream_advanced
```

---

### **Updating an Existing Stream**

#### **Simple Update:**
```
"Update the stream to watercolor style"
→ Uses: update_prompt
```

#### **Advanced Update:**
```
"Add depth ControlNet to my stream with scale 0.7"
→ Uses: update_prompt_advanced
```

```
"Change ControlNet scale to 0.8"
→ Uses: update_prompt_advanced
```

```
"Update negative prompt to: blur, low quality"
→ Uses: update_prompt_advanced
```

---

## 🔑 **Key Phrases**

### **To CREATE a New Stream:**
Use these words:
- ✅ "Start"
- ✅ "Create"  
- ✅ "New stream"
- ✅ "Begin"

**Examples:**
```
"Start a stream..."
"Create a new stream..."
"Begin streaming with..."
```

### **To UPDATE Existing Stream:**
Use these words:
- ✅ "Update"
- ✅ "Change"
- ✅ "Modify"
- ✅ "Add to"
- ✅ "Adjust"
- ✅ "Set"

**Examples:**
```
"Update my stream..."
"Change the stream to..."
"Add ControlNet to the stream..."
"Adjust the ControlNet scale..."
```

---

## ⚠️ **Common Pitfalls**

### **❌ Don't Say:**
```
"Add ControlNet" (then start new stream)
```
**Why:** This will UPDATE your existing stream, not create a new one.

**If you want a new stream, say:**
```
"Start a NEW stream with ControlNet"
```

---

### **❌ Don't Say:**
```
"Start the stream with higher quality"  
```
(When you already have a stream running)

**Why:** This will create a NEW stream instead of updating.

**Say instead:**
```
"Update the stream to higher quality"
or
"Change quality to 75 inference steps"
```

---

## 🎨 **Complete Workflow Example**

### **1. Start Stream:**
```
User: "Start a new stream with SDXL-turbo and prompt: cyberpunk city"

AI: ✅ Stream started!
    Session ID: str_abc123xyz
    WHIP URL: wss://...
    Playback URL: https://lvpr.tv/?v=...
```

### **2. Update with Advanced Features:**
```
User: "Add depth ControlNet with scale 0.7"

AI: ✅ Advanced parameters updated for stream str_abc123xyz
    ControlNets updated (1 total)
    
    Note: All existing parameters were preserved and merged with your updates.
```

### **3. Adjust Settings:**
```
User: "Change ControlNet scale to 0.8"

AI: ✅ Advanced parameters updated for stream str_abc123xyz
    ControlNets updated (1 total)
```

### **4. Add More Features:**
```
User: "Add negative prompt: blurry, low quality, distorted"

AI: ✅ Advanced parameters updated for stream str_abc123xyz
    Negative prompt updated
```

### **5. Check Status:**
```
User: "What's the status?"

AI: Stream ID: str_abc123xyz
    Pipeline: pip_SDXL-turbo
    WHIP URL: wss://...
    Playback URL: https://lvpr.tv/?v=...
```

### **6. Stop When Done:**
```
User: "Stop the stream"

AI: ✅ Stream str_abc123xyz terminated successfully
```

---

## 🚀 **Advanced Usage**

### **Multiple ControlNets:**
```
"Start a stream with:
 - Pose ControlNet at scale 0.7
 - Edge detection at scale 0.5
 - Prompt: artistic portrait"
```

### **IP-Adapter:**
```
"Start stream with IP-Adapter using image: https://example.com/style.jpg"
```

Then update:
```
"Change IP-Adapter scale to 0.6"
```

### **Resolution Control:**
```
"Update stream to 1024x1024 resolution"
```

### **LoRA Models:**
```
"Add anime LoRA to the stream"
```

---

## 💡 **Pro Tips**

### **1. Be Explicit About Action:**
```
✅ "Start a new stream..."
✅ "Update my stream..."
✅ "Create a stream..."
✅ "Change the stream..."
```

### **2. Reference the Stream:**
When updating, mention "the stream", "my stream", "current stream":
```
✅ "Add ControlNet to my stream"
✅ "Update the stream's quality"
✅ "Change my stream's prompt"
```

### **3. Use Session IDs:**
For clarity, you can reference the session ID:
```
✅ "Update session str_abc123 with depth ControlNet"
```

### **4. Batch Updates:**
You can update multiple parameters at once:
```
"Update my stream with:
 - New prompt: dramatic portrait
 - Negative prompt: blurry
 - ControlNet scale: 0.8
 - Resolution: 768x768"
```

---

## 🔍 **Troubleshooting**

### **Problem: Stream keeps restarting**
**Cause:** Using "start" keywords when you mean "update"  
**Fix:** Use "update", "change", "modify" instead

### **Problem: Updates not working**
**Cause:** Not providing session_id or unclear stream reference  
**Fix:** Say "my stream", "the stream", or provide session_id

### **Problem: ControlNet not added**
**Cause:** Using basic update when advanced is needed  
**Fix:** Mention "ControlNet" explicitly - LLM will auto-select advanced tool

---

## 📊 **Decision Tree**

```
Do you have an existing stream?
├─ Yes → Want to modify it?
│   ├─ Yes → Use UPDATE phrases
│   │   ├─ Basic changes? → update_prompt (automatic)
│   │   └─ Advanced changes? → update_prompt_advanced (automatic)
│   └─ No → Want new stream?
│       └─ Yes → Use START phrases
│           ├─ Basic? → start_stream (automatic)
│           └─ Advanced? → start_stream_advanced (automatic)
└─ No → Use START phrases
    ├─ Basic? → start_stream (automatic)
    └─ Advanced? → start_stream_advanced (automatic)
```

**You just need to use the right action words - the MCP automatically chooses the right tool!**

---

## ✅ **Summary**

| Want to... | Say... | Tool Used |
|------------|--------|-----------|
| Create new basic stream | "Start stream with..." | start_stream |
| Create new advanced stream | "Start stream with ControlNet..." | start_stream_advanced |
| Update basic parameters | "Update stream to..." | update_prompt |
| Update advanced parameters | "Add ControlNet to stream..." | update_prompt_advanced |
| Check stream | "Get status" or "Show details" | get_status |
| End stream | "Stop stream" | stop_stream |

---

## 📖 **More Information**

- **ADVANCED-TOOLS-GUIDE.md** - Detailed guide for advanced features
- **TOOL-SELECTION-FIX.md** - Technical details on tool selection
- **CHANGELOG.md** - Version history and changes
- **README.md** - Project overview

---

**Remember:** The MCP is smart! Just use natural language with the right action words (START vs UPDATE), and it will figure out which tool to use automatically. 🎉

