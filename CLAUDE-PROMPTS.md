# Claude Desktop Prompt Guide

**IMPORTANT:** Always include the session ID when asking Claude about your streams!

---

## 🔑 **Get Your Session ID First**

In your terminal:
```bash
npm run session
```

This shows your current session ID like: `str_abc123xyz`

**Copy this ID** - you'll need it for every Claude prompt about your stream.

---

## ✅ **Correct Way to Prompt Claude**

### **Check Stream Status**
```
Check status for session str_611s5jwgELbuUiQC
```

### **Get Playback URL**
```
Get the playback URL for session str_611s5jwgELbuUiQC
```

### **Update Prompt**
```
Update session str_611s5jwgELbuUiQC with prompt: watercolor painting style
```

### **Stop Stream**
```
Stop stream session str_611s5jwgELbuUiQC
```

---

## ❌ **What NOT to Say**

These won't work because Claude doesn't know which session:

```
❌ "Check my stream"
❌ "What's my stream status?"
❌ "Update my stream to cyberpunk"
❌ "Show me the playback URL"
```

**Why?** Claude can't access `.current-session.json` automatically. You must provide the session ID!

---

## 🎯 **Complete Workflow Example**

### Terminal:
```bash
# 1. Create stream
node start-obs-stream.js "Cyberpunk city"

# Output shows:
# Session ID: str_abc123xyz
# WHIP URL: https://...
# Playback URL: https://lvpr.tv/?v=...

# 2. Get session ID anytime
npm run session

# Copy the session ID
```

### Claude Desktop:
```
You: "Check status for session str_abc123xyz"

Claude: [Calls get_status with your session ID]
        ✅ Stream is active!
        Session ID: str_abc123xyz
        Pipeline: pip_SD-turbo
        WHIP URL: https://ai.livepeer.com/...
        Playback URL: https://lvpr.tv/?v=xyz789

You: "Update session str_abc123xyz with prompt: watercolor painting"

Claude: [Calls update_prompt]
        ✅ Stream updated to watercolor painting style!

You: "What's the playback URL for str_abc123xyz?"

Claude: [Calls get_status]
        The playback URL is: https://lvpr.tv/?v=xyz789
```

---

## 💡 **Template Prompts (Copy & Paste)**

Replace `str_YOUR_SESSION_ID` with your actual session ID from `npm run session`:

### Check Status
```
Check status for session str_YOUR_SESSION_ID
```

### Get URLs
```
What's the playback URL and WHIP URL for session str_YOUR_SESSION_ID?
```

### Update Style
```
Update session str_YOUR_SESSION_ID with prompt: [your new style here]
```

### Multiple Operations
```
For session str_YOUR_SESSION_ID:
1. Check the status
2. Show me the playback URL
3. Update it to look like a Studio Ghibli movie
```

---

## 🔄 **Why This Happens**

**How it works:**
1. You create stream in **Terminal** → saves to `.current-session.json`
2. Claude runs in **separate process** → can't access that file
3. You must **tell Claude the session ID** explicitly

**Think of it like this:**
- Terminal tools (`npm run status`) = Can read `.current-session.json` ✅
- Claude Desktop = Needs you to provide session ID ❌ (can't read local files)

---

## 🎯 **Best Practice**

### Option 1: Keep Session ID Handy
```bash
# Terminal
npm run session

# Copy output, then tell Claude:
"My session is str_abc123xyz. Check its status."
```

### Option 2: Start Fresh with Claude
```
Claude: "Start a new Daydream stream with prompt: test scene"

Claude: [Returns session ID in response]
        Session ID: str_newid123
        
You: "Great! Now check status for session str_newid123"
```

---

## 📋 **Quick Fix for Your Current Stream**

Your session ID is: **`str_611s5jwgELbuUiQC`**

Tell Claude:
```
Check status for session str_611s5jwgELbuUiQC
```

Or:
```
Get playback URL for session str_611s5jwgELbuUiQC
```

Or:
```
Update session str_611s5jwgELbuUiQC with prompt: watercolor painting style
```

---

## 🔍 **Verify Tools Work**

Test with Claude:
```
List the available Daydream tools and their parameters
```

Claude should show that `get_status`, `update_prompt`, and `stop_stream` all require a `session_id` parameter.

---

**The key:** Always include the session ID when talking to Claude about your streams! 🔑
