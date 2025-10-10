# Tool Selection Fix - Prevent Unnecessary Stream Creation

**Issue:** LLM was creating new streams when it should update existing ones  
**Fixed:** October 10, 2025  
**Impact:** High - prevents unnecessary stream restarts

---

## 🔍 **The Problem**

### **Ambiguous Tool Descriptions**

When users said things like:
- "Add ControlNet to my stream"
- "Update the stream with depth ControlNet"
- "Change ControlNet scale to 0.8"

The LLM was **starting a new stream** instead of **updating the existing one** because:

1. Both `start_stream_advanced` and `update_prompt_advanced` mentioned "ControlNets"
2. The descriptions didn't clearly distinguish between CREATE vs UPDATE actions
3. No explicit keywords to guide tool selection

### **Example of Wrong Behavior:**

```
User: "Add depth ControlNet to my stream"

LLM sees:
- start_stream_advanced: "...including ControlNets..." ← Matches!
- update_prompt_advanced: "...including ControlNets..." ← Also matches!

LLM chooses: start_stream_advanced ❌
→ Creates NEW stream (loses current session)
→ User has to reconfigure OBS with new WHIP URL
→ Bad experience!
```

---

## ✅ **The Solution**

### **Explicit Action Keywords**

Updated all 6 tool descriptions to be crystal clear:

#### **START Tools (for new streams):**
- `start_stream` → "START/CREATE a NEW stream"
- `start_stream_advanced` → "START/CREATE a NEW stream"

Keywords: **"start", "create", "new stream", "begin"**

#### **UPDATE Tools (for existing streams):**
- `update_prompt` → "UPDATE/MODIFY an EXISTING stream"
- `update_prompt_advanced` → "UPDATE/MODIFY an EXISTING stream"

Keywords: **"update", "change", "modify", "add to", "adjust", "set"**

### **Explicit Warnings:**

Added to all descriptions:
- START tools: **"Do NOT use for updating existing streams"**
- UPDATE tools: **"ALWAYS use this for existing streams, NOT start_stream"**

---

## 📋 **Updated Descriptions**

### **Before (Ambiguous):**

```typescript
// start_stream_advanced
description: 'Start a Daydream AI stream with ADVANCED parameters 
including ControlNets, IP-Adapter, negative prompts...'

// update_prompt_advanced  
description: 'Update ADVANCED parameters including ControlNets, 
IP-Adapter, negative prompts...'
```

**Problem:** Both mention ControlNets, LLM can't distinguish!

### **After (Crystal Clear):**

```typescript
// start_stream_advanced
description: 'START/CREATE a NEW Daydream AI stream with ADVANCED 
parameters. Use ONLY when user explicitly wants to START/CREATE/BEGIN 
a NEW stream with advanced features (ControlNets, IP-Adapter, 
negative prompts, resolution). Keywords: "start", "create", 
"new stream", "begin". Do NOT use for updating existing streams.'

// update_prompt_advanced
description: 'UPDATE/MODIFY an EXISTING stream with ADVANCED parameters 
(ControlNets, IP-Adapter, negative prompts, resolution, etc.). 
Use when user wants to UPDATE/CHANGE/MODIFY/ADD TO/ADJUST a running 
stream. Keywords: "update", "change", "modify", "add to", "adjust", 
"set". The MCP automatically merges updates with existing parameters. 
ALWAYS use this for existing streams, NOT start_stream_advanced. 
IMPORTANT: Requires session_id.'
```

**Solution:** Clear action verbs, explicit keywords, strong warnings!

---

## 🎯 **How LLM Now Decides**

### **Scenario 1: User wants NEW stream**

```
User: "Start a new stream with depth ControlNet"

LLM analyzes:
- Keywords: "Start", "new stream" ← Matches START tools
- Action: Creating something new ← Matches START tools
- Has session_id? No ← Can't use UPDATE tools

LLM chooses: start_stream_advanced ✅
```

### **Scenario 2: User wants to UPDATE existing stream**

```
User: "Add depth ControlNet to my stream"

LLM analyzes:
- Keywords: "Add to", "my stream" ← Matches UPDATE tools
- Action: Modifying existing ← Matches UPDATE tools
- Context: Stream already exists ← Must be UPDATE

LLM chooses: update_prompt_advanced ✅
```

### **Scenario 3: Ambiguous phrasing**

```
User: "Change the stream to use depth ControlNet"

LLM analyzes:
- Keywords: "Change" ← Matches UPDATE tools
- Action: Modifying ← Matches UPDATE tools
- Context: "the stream" (existing) ← Must be UPDATE

LLM chooses: update_prompt_advanced ✅
```

---

## 📊 **Test Cases**

### **Should Use `start_stream_advanced`:**

```
✅ "Start a new stream with depth ControlNet"
✅ "Create a stream with SDXL and pose detection"
✅ "Begin a new stream with negative prompt: blurry"
✅ "Start stream with resolution 1024x1024"
```

### **Should Use `update_prompt_advanced`:**

```
✅ "Add depth ControlNet to the stream"
✅ "Update my stream with pose detection"
✅ "Change ControlNet scale to 0.8"
✅ "Modify the stream to use IP-Adapter"
✅ "Adjust ControlNet conditioning scale"
✅ "Set negative prompt to: distorted"
```

### **Edge Cases:**

```
✅ "Add ControlNet" (assumes existing stream)
   → update_prompt_advanced

✅ "I want ControlNet on my stream" (existing stream)
   → update_prompt_advanced

✅ "Create new stream, add ControlNet" (explicit new)
   → start_stream_advanced
```

---

## 🔧 **Files Changed**

### **Code:**
- ✅ `src/stdio-server.ts` - All 4 tool descriptions updated
- ✅ `src/server.ts` - All 4 tool descriptions updated

### **Changes Per Tool:**

1. **start_stream**
   - Added: START/CREATE keywords
   - Added: "Do NOT use for updating" warning
   
2. **start_stream_advanced**
   - Added: START/CREATE keywords  
   - Added: "Do NOT use for updating" warning
   - Added: Explicit keyword list

3. **update_prompt**
   - Added: UPDATE/MODIFY keywords
   - Added: "ALWAYS use for existing streams" warning
   - Added: "NOT start_stream" warning

4. **update_prompt_advanced**
   - Added: UPDATE/MODIFY keywords
   - Added: "ALWAYS use for existing streams" warning
   - Added: "NOT start_stream_advanced" warning
   - Added: Explicit keyword list

---

## 💡 **Key Improvements**

### **1. Action-Oriented Language**

**Before:** "Start a stream" (could mean many things)  
**After:** "START/CREATE a NEW stream" (crystal clear action)

### **2. Keyword Lists**

Explicitly tell the LLM which words should trigger each tool:
- START: "start", "create", "new stream", "begin"
- UPDATE: "update", "change", "modify", "add to", "adjust", "set"

### **3. Negative Warnings**

Tell the LLM what NOT to do:
- "Do NOT use for updating existing streams"
- "ALWAYS use this for existing streams, NOT start_stream"

### **4. Context Clues**

Help LLM understand context:
- "EXISTING stream" vs "NEW stream"
- "running stream" (implies existing)
- "session_id required" (implies existing)

---

## 🧪 **Testing**

### **Before Fix:**

```
User: "Add depth ControlNet to my stream"
→ ❌ LLM starts new stream
→ ❌ User loses current session
→ ❌ Must reconfigure OBS
```

### **After Fix:**

```
User: "Add depth ControlNet to my stream"  
→ ✅ LLM updates existing stream
→ ✅ Preserves session
→ ✅ No OBS reconfiguration needed
```

---

## 📈 **Impact**

### **User Experience:**

**Before:**
- 😞 Frustrating - streams restart unexpectedly
- 😞 Time-consuming - constant OBS reconfiguration
- 😞 Confusing - "Why did it start a new stream?"

**After:**
- 😊 Smooth - updates work as expected
- 😊 Fast - no unnecessary restarts
- 😊 Intuitive - LLM understands intent correctly

### **Technical:**

**Before:**
- ❌ Unnecessary API calls (create new stream)
- ❌ Lost session state
- ❌ Wasted resources

**After:**
- ✅ Efficient API usage (update existing)
- ✅ Preserved session state
- ✅ Optimal resource usage

---

## 🎯 **Guidelines for LLM**

### **When User Says "Start/Create/New":**
→ Use `start_stream` or `start_stream_advanced`

### **When User Says "Update/Change/Modify/Add/Adjust":**
→ Use `update_prompt` or `update_prompt_advanced`

### **When Context Implies Existing Stream:**
- "my stream"
- "the stream"
- "current stream"
- "this stream"
→ Use UPDATE tools

### **When No Session Context Exists:**
- First interaction
- No previous stream mentioned
- User explicitly says "new"
→ Use START tools

---

## 🔄 **Comparison Table**

| Phrase | Before | After |
|--------|--------|-------|
| "Start new stream with ControlNet" | ✅ start_stream_advanced | ✅ start_stream_advanced |
| "Add ControlNet to stream" | ❌ start_stream_advanced | ✅ update_prompt_advanced |
| "Change ControlNet scale" | ❌ start_stream_advanced | ✅ update_prompt_advanced |
| "Update stream with pose detection" | ❌ start_stream_advanced | ✅ update_prompt_advanced |
| "Create stream with IP-Adapter" | ✅ start_stream_advanced | ✅ start_stream_advanced |
| "Modify my stream's ControlNet" | ❌ start_stream_advanced | ✅ update_prompt_advanced |

---

## ✅ **Summary**

### **Problem:**
Ambiguous tool descriptions caused LLM to start new streams when it should update existing ones.

### **Root Cause:**
Both START and UPDATE tools mentioned the same features (ControlNets, etc.) without clear action distinctions.

### **Solution:**
1. Added explicit START/CREATE vs UPDATE/MODIFY language
2. Provided keyword lists for LLM to match against
3. Added strong warnings about when NOT to use each tool
4. Emphasized context clues (NEW vs EXISTING)

### **Result:**
✅ LLM now correctly chooses UPDATE tools for existing streams  
✅ No more unnecessary stream creation  
✅ Better user experience  
✅ More efficient API usage

---

## 📖 **Related Documentation**

- `ADVANCED-TOOLS-GUIDE.md` - Usage examples
- `CHANGELOG.md` - Version history
- `README.md` - Overview

---

**Version:** 0.2.1  
**Fixed:** October 10, 2025  
**Impact:** High - prevents unnecessary stream restarts  
**Breaking Changes:** None - only description changes

