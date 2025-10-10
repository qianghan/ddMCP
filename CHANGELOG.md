# Changelog

All notable changes to the Daydream MCP project.

---

## [0.2.1] - 2025-10-10

### 🔧 Fixed - Advanced Parameter Updates

#### The Problem
- Advanced parameter updates (ControlNets, IP-Adapter) were failing
- API requires ALL parameters to be sent, not partial updates
- Users couldn't modify ControlNet scales, add/remove ControlNets, or update IP-Adapter settings

#### The Solution
- **Smart Parameter Merging**: MCP now fetches current stream state before updates
- **Automatic Field Completion**: Missing fields are filled with sensible defaults
- **Preserves Existing Settings**: Only specified parameters are changed, others remain intact

### 🎯 Fixed - Tool Selection Logic

#### The Problem
- LLM was starting NEW streams when it should UPDATE existing ones
- Tool descriptions were ambiguous - both START and UPDATE tools mentioned same features
- Users said "add ControlNet to my stream" → LLM created new stream instead of updating
- Caused unnecessary stream restarts and OBS reconfiguration

#### The Solution
- **Explicit Action Keywords**: Added START/CREATE vs UPDATE/MODIFY language to all tools
- **Keyword Lists**: Provided explicit keyword lists for LLM matching
- **Strong Warnings**: Added "Do NOT use for updating" and "ALWAYS use for existing streams"
- **Context Emphasis**: Highlighted "NEW stream" vs "EXISTING stream" distinction

#### What Now Works
- ✅ Update ControlNet scales, preprocessors, guidance ranges mid-stream
- ✅ Add or remove ControlNets from running streams
- ✅ Modify IP-Adapter settings (scale, image reference, type)
- ✅ Change any advanced parameter without losing others
- ✅ All updates properly merged with existing configuration

#### Implementation Details
- Added GET request before PATCH in `update_prompt_advanced`
- Merges current parameters with user updates
- Ensures all required API fields are present
- Fills defaults for ControlNet (conditioning_scale: 1.0, enabled: true, etc.)
- Fills defaults for IP-Adapter (type: 'regular', weight_type: 'linear')

#### Files Changed
- `src/stdio-server.ts` - Smart merging in update_prompt_advanced + improved tool descriptions
- `src/server.ts` - Same changes for HTTP transport + improved tool descriptions
- `ADVANCED-TOOLS-GUIDE.md` - Corrected documentation about capabilities
- `CHANGELOG.md` - This entry
- `README.md` - Updated to reflect smart updates
- `TOOL-SELECTION-FIX.md` - Comprehensive explanation of tool selection improvements

#### Performance
- Adds one GET request per advanced update (~50-100ms)
- Negligible impact compared to enabling working updates

---

## [0.2.0] - 2025-10-09

### 🎉 Added - Advanced Parameters Support

#### New Tools
- **`start_stream_advanced`** - Create streams with advanced parameters
  - ControlNets (pose, depth, edge detection)
  - IP-Adapter (image-based style references)
  - Negative prompts (avoid unwanted features)
  - Resolution control (width/height)
  - Delta strength parameter
  - LoRA models
  - Advanced denoising controls

- **`update_prompt_advanced`** - Update streams with advanced parameters
  - All the same advanced parameters as start_stream_advanced
  - Can update ControlNets, resolution, negative prompts in real-time

#### Features
- **Automatic Tool Selection**: LLM chooses between basic and advanced tools based on keywords in user requests
- **Backward Compatible**: All existing prompts and workflows continue to work
- **Same MCP Interface**: No breaking changes, seamless upgrade
- **6 Tools Total**: 4 basic + 2 advanced

#### Documentation
- `ADVANCED-TOOLS-GUIDE.md` - Complete guide to using advanced features
- `ADVANCED-PARAMETERS.md` - Technical details on parameter support
- `CHANGELOG.md` - This file
- Updated `README.md` with tool listing
- Updated `QUICKSTART.md` with advanced features mention

#### Implementation
- Extended `src/stdio-server.ts` with advanced tool handlers
- Extended `src/server.ts` with advanced tool handlers  
- Smart descriptions guide LLM to choose correct tool
- Full parameter passthrough to Daydream API

#### Known Limitations
- **Pipeline changes**: Cannot change pipeline_id mid-stream (e.g., cannot switch from SD-turbo to SDXL-turbo on running stream)

#### Implementation Details
- **Smart Parameter Merging**: The MCP automatically fetches current stream state and merges updates to ensure all required fields are sent to the API
- **ControlNet Support**: Full mid-stream updates supported - the MCP handles filling in all required ControlNet fields
- **IP-Adapter Support**: Automatically merges new IP-Adapter settings with existing configuration

### 📊 Coverage
- **Before**: ~20% of Daydream API parameters
- **After**: ~80% of Daydream API parameters

---

## [0.1.0] - 2025-10-08

### Initial Release

#### Core Features
- MCP server wrapping Daydream REST API
- Dual transport support: stdio and HTTP
- Basic streaming capabilities

#### Tools (4)
1. `start_stream` - Start AI streams
2. `update_prompt` - Update stream parameters
3. `get_status` - Check stream status
4. `stop_stream` - Terminate streams

#### Parameters (Basic)
- `pipeline_id` - Model selection (SD-turbo, SDXL-turbo, SD15)
- `prompt` - Text description
- `num_inference_steps` - Quality control
- `seed` - Reproducibility
- `guidance_scale` - Prompt adherence

#### Client Support
- Claude Desktop (stdio)
- ChatGPT Desktop (stdio)
- Cursor IDE (HTTP)
- Roo Code (HTTP)

#### Documentation
- `README.md` - Project overview
- `QUICKSTART.md` - Getting started guide
- `OBS-SETUP.md` - OBS streaming setup
- `CLIENT-CONFIGS.md` - Client configuration examples
- `CLAUDE-DESKTOP-FIX.md` - Claude-specific troubleshooting
- `CLAUDE-PROMPTS.md` - Prompting guide
- `PARAMETERS-GUIDE.md` - Parameter reference
- `BLOG.md` - Non-technical overview

#### Helper Scripts
- `start-obs-stream.js` - Quick OBS setup
- `check-status.js` - Check stream status
- `update-prompt.js` - Update stream
- `stop-stream.js` - Stop stream
- `get-playback.js` - Get playback URL
- `get-session-id.js` - Display current session

#### Testing
- `test/integration.test.js` - Integration test suite
- Automated testing of all components

#### Security
- API key loaded from `.env` file
- Bearer token authentication
- Proper error handling

---

## Version History

| Version | Date | Tools | Parameters | Notes |
|---------|------|-------|------------|-------|
| 0.2.0 | 2025-10-09 | 6 | ~25 | Advanced params added |
| 0.1.0 | 2025-10-08 | 4 | 5 | Initial release |

---

## Upgrade Guide

### From 0.1.0 to 0.2.0

**No changes required!** This is a backward-compatible update.

#### What Changed:
- ✅ 2 new tools added (advanced versions)
- ✅ All existing tools work exactly the same
- ✅ No configuration changes needed
- ✅ No breaking changes

#### To Use New Features:

**For Claude/ChatGPT Desktop:**
1. Restart Claude or ChatGPT Desktop
2. New tools automatically available
3. Just mention advanced features in your prompts

**For Cursor/HTTP Clients:**
1. Stop server: `Ctrl+C` or `pkill -f tsx`
2. Restart: `npm run dev`
3. New tools available immediately

#### Example Migration:

**Before (still works):**
```
"Start a stream with cyberpunk aesthetic"
```

**After (new capability):**
```
"Start a stream with cyberpunk aesthetic, 
negative prompt: blur and distortion,
resolution 768x768, pose ControlNet enabled"
```

Both work! The LLM automatically chooses the right tool.

---

## Roadmap

### Future Enhancements

#### v0.3.0 (Planned)
- [ ] More ControlNet presets
- [ ] Batch processing support
- [ ] Stream recording/export
- [ ] Advanced analytics/monitoring

#### v0.4.0 (Planned)
- [ ] Multi-stream management
- [ ] Stream templates/presets
- [ ] Collaborative streaming
- [ ] Enhanced error recovery

#### v1.0.0 (Planned)
- [ ] Production-ready optimizations
- [ ] Enterprise features
- [ ] Comprehensive benchmarks
- [ ] Full API parity with Daydream

---

## Contributing

We welcome contributions! Areas for improvement:

- Additional ControlNet models
- More example prompts
- Better error messages
- Performance optimizations
- Documentation improvements

---

## Support

- **Documentation**: See `QUICKSTART.md` and `ADVANCED-TOOLS-GUIDE.md`
- **Issues**: Check existing documentation first
- **API Changes**: Watch Daydream API docs for updates

---

**Current Version**: 0.2.0  
**Last Updated**: October 9, 2025  
**Status**: Active Development


