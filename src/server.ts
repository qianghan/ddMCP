import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import express from 'express';
import { z } from 'zod';

// Helper function to make authenticated requests to Daydream API
async function ddFetch(path: string, init?: RequestInit): Promise<any> {
  const base = process.env.DAYDREAM_URL ?? 'https://api.daydream.live';
  const url = `${base}${path}`;
  
  const headers: Record<string, string> = {
    'Authorization': `Bearer ${process.env.DAYDREAM_KEY}`,
    ...(init?.headers as Record<string, string> || {})
  };
  
  if (init?.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  
  const response = await fetch(url, {
    ...init,
    headers
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Daydream API error (${response.status}): ${errorText || response.statusText}`);
  }
  
  return response.json();
}

// Zod schemas for input/output validation
const StartInput = z.object({
  pipeline_id: z.string().default('pip_SD-turbo'),
  params: z.object({
    prompt: z.string().optional(),
    num_inference_steps: z.number().int().min(1).max(100).optional(),
    seed: z.number().int().optional(),
    guidance_scale: z.number().optional()
  }).optional()
});

const StartOutput = z.object({
  session_id: z.string(),
  whip_url: z.string().url(),
  playback_url: z.string().url(),
  output_playback_id: z.string()
});

const UpdateInput = z.object({
  session_id: z.string(),
  params: z.object({
    prompt: z.string().optional(),
    num_inference_steps: z.number().int().optional(),
    seed: z.number().int().optional(),
    guidance_scale: z.number().optional()
  })
});

const UpdateOutput = z.object({
  ok: z.boolean()
});

const StatusInput = z.object({
  session_id: z.string()
});

const StatusOutput = z.object({
  id: z.string(),
  pipeline_id: z.string(),
  status: z.string().optional(),
  whip_url: z.string().url().optional(),
  output_playback_id: z.string().optional(),
  playback_url: z.string().url().optional()
}).passthrough();

const StopInput = z.object({
  session_id: z.string()
});

const StopOutput = z.object({
  terminated: z.boolean()
});

// Create MCP server
const server = new McpServer({
  name: 'daydream-mcp',
  version: '0.2.1'
});

// Tool 1: start_stream (basic)
server.registerTool(
  'start_stream',
  {
    title: 'Start Stream',
    description: 'START/CREATE a NEW Daydream AI stream with basic parameters (pipeline, prompt, quality). Use when user wants to START/CREATE a NEW stream with simple parameters. Keywords: "start", "create", "new stream", "begin". If user mentions advanced features (ControlNets, IP-Adapter, negative prompts, resolution), use start_stream_advanced instead. Do NOT use for updating existing streams.',
    inputSchema: {
      type: 'object',
      properties: {
        pipeline_id: { 
          type: 'string', 
          default: 'pip_SD-turbo',
          description: 'Pipeline ID (e.g., pip_SD-turbo, pip_SDXL-turbo, pip_SD15)' 
        },
        prompt: { type: 'string', description: 'Text prompt for AI generation' },
        num_inference_steps: { type: 'number', minimum: 1, maximum: 100, description: 'Number of inference steps' },
        seed: { type: 'number', description: 'Random seed for reproducibility' },
        guidance_scale: { type: 'number', description: 'Guidance scale for generation' }
      },
      required: []
    },
    outputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string' },
        whip_url: { type: 'string', format: 'uri' },
        playback_url: { type: 'string', format: 'uri' },
        output_playback_id: { type: 'string' }
      },
      required: ['session_id', 'whip_url', 'playback_url', 'output_playback_id']
    }
  },
  async (args) => {
    // Build request body according to official API spec
    const requestBody: any = {
      pipeline_id: args.pipeline_id || 'pip_SD-turbo'
    };
    
    // Add params if any are provided
    const params: any = {};
    if (args.prompt) params.prompt = args.prompt;
    if (args.num_inference_steps) params.num_inference_steps = args.num_inference_steps;
    if (args.seed !== undefined) params.seed = args.seed;
    if (args.guidance_scale !== undefined) params.guidance_scale = args.guidance_scale;
    
    if (Object.keys(params).length > 0) {
      requestBody.params = params;
    }
    
    const response = await ddFetch('/v1/streams', {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });
    
    // Build playback URL from output_playback_id
    const playbackUrl = `https://lvpr.tv/?v=${response.output_playback_id}`;
    
    const output = StartOutput.parse({
      session_id: response.id,
      whip_url: response.whip_url,
      playback_url: playbackUrl,
      output_playback_id: response.output_playback_id
    });
    
    return {
      content: [
        {
          type: 'text',
          text: `Stream started successfully!\n\nSession ID: ${output.session_id}\nWHIP URL (for OBS): ${output.whip_url}\nPlayback URL: ${output.playback_url}\n\nFor OBS: Use WHIP service with the WHIP URL above.`
        }
      ],
      structuredContent: output
    };
  }
);

// Tool 1b: start_stream_advanced
server.registerTool(
  'start_stream_advanced',
  {
    title: 'Start Stream (Advanced)',
    description: 'START/CREATE a NEW Daydream AI stream with ADVANCED parameters. Use ONLY when user explicitly wants to START/CREATE/BEGIN a NEW stream with advanced features (ControlNets, IP-Adapter, negative prompts, resolution). Keywords: "start", "create", "new stream", "begin". Do NOT use for updating existing streams.',
    inputSchema: {
      type: 'object',
      properties: {
        pipeline_id: { type: 'string', description: 'Pipeline ID' },
        prompt: { type: 'string', description: 'Text prompt' },
        negative_prompt: { type: 'string', description: 'Negative prompt - what to avoid' },
        num_inference_steps: { type: 'number', description: 'Inference steps (1-100)' },
        guidance_scale: { type: 'number', description: 'Guidance scale' },
        seed: { type: 'number', description: 'Random seed' },
        width: { type: 'number', description: 'Width in pixels' },
        height: { type: 'number', description: 'Height in pixels' },
        delta: { type: 'number', description: 'Delta strength (0.0-1.0)' },
        controlnets: { 
          type: 'array', 
          description: 'ControlNet configurations',
          items: { type: 'object' }
        },
        ip_adapter: { type: 'object', description: 'IP-Adapter config' },
        lora_dict: { type: 'object', description: 'LoRA models' },
        use_lcm_lora: { type: 'boolean', description: 'Use LCM LoRA' },
        do_add_noise: { type: 'boolean', description: 'Add noise' }
      }
    },
    outputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string' },
        whip_url: { type: 'string', format: 'uri' },
        playback_url: { type: 'string', format: 'uri' },
        output_playback_id: { type: 'string' }
      }
    }
  },
  async (args) => {
    const requestBody: any = {
      pipeline_id: args.pipeline_id || 'pip_SD-turbo'
    };
    
    const params: any = {};
    if (args.prompt) params.prompt = args.prompt;
    if (args.negative_prompt) params.negative_prompt = args.negative_prompt;
    if (args.num_inference_steps) params.num_inference_steps = args.num_inference_steps;
    if (args.guidance_scale !== undefined) params.guidance_scale = args.guidance_scale;
    if (args.seed !== undefined) params.seed = args.seed;
    if (args.width) params.width = args.width;
    if (args.height) params.height = args.height;
    if (args.delta !== undefined) params.delta = args.delta;
    if (args.controlnets) params.controlnets = args.controlnets;
    if (args.ip_adapter) params.ip_adapter = args.ip_adapter;
    if (args.lora_dict) params.lora_dict = args.lora_dict;
    if (args.use_lcm_lora !== undefined) params.use_lcm_lora = args.use_lcm_lora;
    if (args.do_add_noise !== undefined) params.do_add_noise = args.do_add_noise;
    
    if (Object.keys(params).length > 0) {
      requestBody.params = params;
    }
    
    const response = await ddFetch('/v1/streams', {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });
    
    const playbackUrl = `https://lvpr.tv/?v=${response.output_playback_id}`;
    
    const output = StartOutput.parse({
      session_id: response.id,
      whip_url: response.whip_url,
      playback_url: playbackUrl,
      output_playback_id: response.output_playback_id
    });
    
    let advancedInfo = '';
    if (args.negative_prompt) advancedInfo += `\nNegative prompt: ${args.negative_prompt}`;
    if (args.width || args.height) advancedInfo += `\nResolution: ${args.width || 'auto'}x${args.height || 'auto'}`;
    if (args.controlnets) advancedInfo += `\nControlNets: ${args.controlnets.length} enabled`;
    
    return {
      content: [
        {
          type: 'text',
          text: `Advanced stream started!${advancedInfo}\n\nSession ID: ${output.session_id}\nWHIP URL: ${output.whip_url}\nPlayback URL: ${output.playback_url}`
        }
      ],
      structuredContent: output
    };
  }
);

// Tool 2: update_prompt (basic)
server.registerTool(
  'update_prompt',
  {
    title: 'Update Stream Parameters',
    description: 'UPDATE/MODIFY an EXISTING stream with basic parameters (prompt, quality). Use when user wants to UPDATE/CHANGE a running stream with simple parameters. Keywords: "update", "change", "modify", "adjust". If user mentions advanced features (ControlNets, IP-Adapter, negative prompts, resolution), use update_prompt_advanced instead. ALWAYS use this for existing streams, NOT start_stream.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string', description: 'Session ID from start_stream' },
        prompt: { type: 'string', description: 'New text prompt' },
        num_inference_steps: { type: 'number', minimum: 1, maximum: 100, description: 'Number of inference steps' },
        seed: { type: 'number', description: 'Random seed' },
        guidance_scale: { type: 'number', description: 'Guidance scale' }
      },
      required: ['session_id']
    },
    outputSchema: {
      type: 'object',
      properties: {
        ok: { type: 'boolean' }
      },
      required: ['ok']
    }
  },
  async (args) => {
    const { session_id, ...params } = args;
    
    // Build params object with only provided fields
    const requestParams: any = {};
    if (params.prompt !== undefined) requestParams.prompt = params.prompt;
    if (params.num_inference_steps !== undefined) requestParams.num_inference_steps = params.num_inference_steps;
    if (params.seed !== undefined) requestParams.seed = params.seed;
    if (params.guidance_scale !== undefined) requestParams.guidance_scale = params.guidance_scale;
    
    // Use PATCH method per official API docs
    await ddFetch(`/v1/streams/${session_id}`, {
      method: 'PATCH',
      body: JSON.stringify({ params: requestParams })
    });
    
    const output = UpdateOutput.parse({ ok: true });
    
    return {
      content: [
        {
          type: 'text',
          text: `Stream parameters updated successfully for session ${session_id}`
        }
      ],
      structuredContent: output
    };
  }
);

// Tool 2b: update_prompt_advanced
server.registerTool(
  'update_prompt_advanced',
  {
    title: 'Update Stream Parameters (Advanced)',
    description: 'UPDATE/MODIFY an EXISTING stream with ADVANCED parameters (ControlNets, IP-Adapter, negative prompts, resolution, etc.). Use when user wants to UPDATE/CHANGE/MODIFY/ADD TO/ADJUST a running stream. Keywords: "update", "change", "modify", "add to", "adjust", "set". The MCP automatically merges updates with existing parameters. ALWAYS use this for existing streams, NOT start_stream_advanced.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string', description: 'Session ID (required)' },
        prompt: { type: 'string', description: 'Text prompt' },
        negative_prompt: { type: 'string', description: 'Negative prompt' },
        num_inference_steps: { type: 'number', description: 'Inference steps' },
        guidance_scale: { type: 'number', description: 'Guidance scale' },
        seed: { type: 'number', description: 'Random seed' },
        width: { type: 'number', description: 'Width in pixels' },
        height: { type: 'number', description: 'Height in pixels' },
        delta: { type: 'number', description: 'Delta strength' },
        controlnets: { type: 'array', description: 'ControlNet configs' },
        ip_adapter: { type: 'object', description: 'IP-Adapter config' },
        lora_dict: { type: 'object', description: 'LoRA models' }
      },
      required: ['session_id']
    },
    outputSchema: {
      type: 'object',
      properties: {
        ok: { type: 'boolean' }
      }
    }
  },
  async (args) => {
    const { session_id, ...params } = args;
    
    // CRITICAL: The Daydream API requires ALL parameters to be sent for advanced updates
    // We must first GET the current stream state, then merge with new parameters
    
    // Step 1: Get current stream state
    const currentStream = await ddFetch(`/v1/streams/${session_id}`);
    const currentParams = currentStream.params || {};
    
    // Step 2: Build complete params object by merging current + new
    const requestParams: any = { ...currentParams };
    
    // Update with new values (only if provided)
    if (params.prompt !== undefined) requestParams.prompt = params.prompt;
    if (params.negative_prompt !== undefined) requestParams.negative_prompt = params.negative_prompt;
    if (params.num_inference_steps !== undefined) requestParams.num_inference_steps = params.num_inference_steps;
    if (params.guidance_scale !== undefined) requestParams.guidance_scale = params.guidance_scale;
    if (params.seed !== undefined) requestParams.seed = params.seed;
    if (params.width !== undefined) requestParams.width = params.width;
    if (params.height !== undefined) requestParams.height = params.height;
    if (params.delta !== undefined) requestParams.delta = params.delta;
    
    // For complex objects (ControlNets, IP-Adapter, LoRA), we need special handling
    
    // ControlNets: Merge or replace based on what user provides
    if (params.controlnets !== undefined) {
      // User is providing new ControlNet config - ensure all required fields are present
      requestParams.controlnets = params.controlnets.map((cn: any) => ({
        model_id: cn.model_id,
        conditioning_scale: cn.conditioning_scale ?? 1.0,
        preprocessor: cn.preprocessor || '',
        preprocessor_params: cn.preprocessor_params || {},
        enabled: cn.enabled ?? true,
        control_guidance_start: cn.control_guidance_start ?? 0.0,
        control_guidance_end: cn.control_guidance_end ?? 1.0
      }));
    }
    
    // IP-Adapter: Merge with existing config
    if (params.ip_adapter !== undefined) {
      requestParams.ip_adapter = {
        ...(currentParams.ip_adapter || {}),
        ...params.ip_adapter
      };
      // Ensure all required IP-Adapter fields are present
      if (!requestParams.ip_adapter.type) requestParams.ip_adapter.type = 'regular';
      if (!requestParams.ip_adapter.weight_type) requestParams.ip_adapter.weight_type = 'linear';
    }
    
    // LoRA: Replace entirely if provided
    if (params.lora_dict !== undefined) {
      requestParams.lora_dict = params.lora_dict;
    }
    
    if (params.use_lcm_lora !== undefined) requestParams.use_lcm_lora = params.use_lcm_lora;
    if (params.do_add_noise !== undefined) requestParams.do_add_noise = params.do_add_noise;
    
    // Step 3: Send complete parameter set to API
    await ddFetch(`/v1/streams/${session_id}`, {
      method: 'PATCH',
      body: JSON.stringify({ params: requestParams })
    });
    
    const output = UpdateOutput.parse({ ok: true });
    
    let advancedInfo = '';
    if (params.prompt !== undefined) advancedInfo += '\nPrompt updated';
    if (params.negative_prompt !== undefined) advancedInfo += '\nNegative prompt updated';
    if (params.width !== undefined || params.height !== undefined) advancedInfo += '\nResolution updated';
    if (params.controlnets !== undefined) advancedInfo += `\nControlNets updated (${params.controlnets.length} total)`;
    if (params.ip_adapter !== undefined) advancedInfo += '\nIP-Adapter updated';
    if (params.delta !== undefined) advancedInfo += '\nDelta updated';
    
    return {
      content: [
        {
          type: 'text',
          text: `Advanced parameters updated for stream ${session_id}${advancedInfo}\n\nNote: All existing parameters were preserved and merged with your updates.`
        }
      ],
      structuredContent: output
    };
  }
);

// Tool 3: get_status
server.registerTool(
  'get_status',
  {
    title: 'Get Stream Status',
    description: 'Get the current status and details for a stream session',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string', description: 'Session ID from start_stream' }
      },
      required: ['session_id']
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        pipeline_id: { type: 'string' },
        status: { type: 'string' },
        whip_url: { type: 'string', format: 'uri' },
        output_playback_id: { type: 'string' },
        playback_url: { type: 'string', format: 'uri' }
      },
      required: ['id', 'pipeline_id']
    }
  },
  async (args) => {
    const input = StatusInput.parse(args);
    const response = await ddFetch(`/v1/streams/${input.session_id}`);
    
    // Build playback URL if we have output_playback_id
    if (response.output_playback_id && !response.playback_url) {
      response.playback_url = `https://lvpr.tv/?v=${response.output_playback_id}`;
    }
    
    const output = StatusOutput.parse(response);
    
    let statusText = `Stream ID: ${output.id}\nPipeline: ${output.pipeline_id}`;
    if (output.status) statusText += `\nStatus: ${output.status}`;
    if (output.whip_url) statusText += `\nWHIP URL: ${output.whip_url}`;
    if (output.playback_url) statusText += `\nPlayback URL: ${output.playback_url}`;
    if (output.output_playback_id) statusText += `\nPlayback ID: ${output.output_playback_id}`;
    
    return {
      content: [
        {
          type: 'text',
          text: statusText
        }
      ],
      structuredContent: output
    };
  }
);

// Tool 4: stop_stream
server.registerTool(
  'stop_stream',
  {
    title: 'Stop Stream',
    description: 'Attempt to stop/terminate an active stream session. Note: Daydream streams may auto-expire; manual deletion may not be supported by the API.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string', description: 'Session ID from start_stream' }
      },
      required: ['session_id']
    },
    outputSchema: {
      type: 'object',
      properties: {
        terminated: { type: 'boolean' },
        message: { type: 'string' }
      },
      required: ['terminated']
    }
  },
  async (args) => {
    const input = StopInput.parse(args);
    
    try {
      await ddFetch(`/v1/streams/${input.session_id}`, {
        method: 'DELETE'
      });
      
      const output = { terminated: true, message: 'Stream terminated successfully' };
      
      return {
        content: [
          {
            type: 'text',
            text: `Stream ${input.session_id} terminated successfully`
          }
        ],
        structuredContent: output
      };
    } catch (error: any) {
      // Handle 405 Method Not Allowed - API may not support deletion
      if (error.message.includes('405')) {
        const output = { 
          terminated: false, 
          message: 'Stream deletion not supported by API. Streams auto-expire after inactivity. Simply stop streaming in OBS.'
        };
        
        return {
          content: [
            {
              type: 'text',
              text: `Note: Manual stream deletion is not supported by the Daydream API.\n\nStreams automatically expire after inactivity. To end your stream:\n1. Stop streaming in OBS\n2. The stream will auto-expire\n\nSession ID: ${input.session_id}`
            }
          ],
          structuredContent: output
        };
      }
      throw error;
    }
  }
);

// Express app setup
const app = express();
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ ok: true });
});

// MCP endpoint with Streamable HTTP transport
app.post('/mcp', async (req, res) => {
  const transport = new StreamableHTTPServerTransport('/mcp', req, res);
  await server.connect(transport);
  
  // Clean up on response close
  res.on('close', () => {
    server.close().catch(console.error);
  });
});

// Start server
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 Daydream MCP Server running!`);
  console.log(`\n   MCP Endpoint: http://localhost:${PORT}/mcp`);
  console.log(`   Health Check: http://localhost:${PORT}/health`);
  console.log(`\n   Ready for Claude Desktop connection!\n`);
});
