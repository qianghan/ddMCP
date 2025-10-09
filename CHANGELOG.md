# Changelog

All notable changes to the Daydream MCP project.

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
- **ControlNets**: Can only be set during stream creation, NOT mid-stream updates
  - Reason: Daydream API limitation - ControlNets require pipeline reinitialization
  - Workaround: Stop current stream and start new one with desired ControlNets
- **Pipeline changes**: Cannot change pipeline_id mid-stream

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


