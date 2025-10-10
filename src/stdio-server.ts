import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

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

// Create server
const server = new Server(
  {
    name: 'daydream-mcp',
    version: '0.2.1',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'start_stream',
        description: 'START/CREATE a NEW Daydream AI stream with basic parameters (pipeline, prompt, quality). Use when user wants to START/CREATE a NEW stream with simple parameters. Keywords: "start", "create", "new stream", "begin". If user mentions advanced features (ControlNets, IP-Adapter, negative prompts, resolution), use start_stream_advanced instead. Do NOT use for updating existing streams.',
        inputSchema: {
          type: 'object',
          properties: {
            pipeline_id: {
              type: 'string',
              description: 'Pipeline ID (pip_SD-turbo, pip_SDXL-turbo, pip_SD15). Defaults to pip_SD-turbo.'
            },
            prompt: {
              type: 'string',
              description: 'Text prompt for AI generation'
            },
            num_inference_steps: {
              type: 'number',
              description: 'Number of inference steps (1-100)'
            },
            seed: {
              type: 'number',
              description: 'Random seed for reproducibility'
            },
            guidance_scale: {
              type: 'number',
              description: 'Guidance scale for generation'
            }
          }
        }
      },
      {
        name: 'start_stream_advanced',
        description: 'START/CREATE a NEW Daydream AI stream with ADVANCED parameters. Use ONLY when user explicitly wants to START/CREATE/BEGIN a NEW stream with advanced features (ControlNets, IP-Adapter, negative prompts, resolution). Keywords: "start", "create", "new stream", "begin". Do NOT use for updating existing streams.',
        inputSchema: {
          type: 'object',
          properties: {
            pipeline_id: {
              type: 'string',
              description: 'Pipeline ID (pip_SD-turbo, pip_SDXL-turbo, pip_SD15)'
            },
            prompt: {
              type: 'string',
              description: 'Text prompt for AI generation'
            },
            negative_prompt: {
              type: 'string',
              description: 'Negative prompt - what to avoid (e.g., "blurry, low quality, distorted")'
            },
            num_inference_steps: {
              type: 'number',
              description: 'Number of inference steps (1-100)'
            },
            guidance_scale: {
              type: 'number',
              description: 'Guidance scale for generation'
            },
            seed: {
              type: 'number',
              description: 'Random seed for reproducibility'
            },
            width: {
              type: 'number',
              description: 'Output width in pixels (e.g., 512, 768, 1024)'
            },
            height: {
              type: 'number',
              description: 'Output height in pixels (e.g., 512, 768, 1024)'
            },
            delta: {
              type: 'number',
              description: 'Delta strength parameter (0.0-1.0, default 0.7)'
            },
            controlnets: {
              type: 'array',
              description: 'Array of ControlNet configurations for pose, depth, edge detection, etc.',
              items: {
                type: 'object',
                properties: {
                  enabled: { type: 'boolean' },
                  model_id: { type: 'string' },
                  preprocessor: { type: 'string' },
                  conditioning_scale: { type: 'number' }
                }
              }
            },
            ip_adapter: {
              type: 'object',
              description: 'IP-Adapter for image-based style reference',
              properties: {
                enabled: { type: 'boolean' },
                scale: { type: 'number' },
                image_url: { type: 'string' }
              }
            },
            lora_dict: {
              type: 'object',
              description: 'LoRA model configuration'
            },
            use_lcm_lora: {
              type: 'boolean',
              description: 'Use LCM LoRA for faster generation'
            },
            do_add_noise: {
              type: 'boolean',
              description: 'Add noise during generation'
            }
          }
        }
      },
      {
        name: 'update_prompt',
        description: 'UPDATE/MODIFY an EXISTING stream with basic parameters (prompt, quality). Use when user wants to UPDATE/CHANGE a running stream with simple parameters. Keywords: "update", "change", "modify", "adjust". If user mentions advanced features (ControlNets, IP-Adapter, negative prompts, resolution), use update_prompt_advanced instead. ALWAYS use this for existing streams, NOT start_stream. IMPORTANT: Requires session_id.',
        inputSchema: {
          type: 'object',
          properties: {
            session_id: {
              type: 'string',
              description: 'Stream session ID (required, e.g., str_abc123xyz)'
            },
            prompt: {
              type: 'string',
              description: 'New text prompt'
            },
            num_inference_steps: {
              type: 'number',
              description: 'Number of inference steps (1-100)'
            },
            seed: {
              type: 'number',
              description: 'Random seed'
            },
            guidance_scale: {
              type: 'number',
              description: 'Guidance scale'
            }
          },
          required: ['session_id']
        }
      },
      {
        name: 'update_prompt_advanced',
        description: 'UPDATE/MODIFY an EXISTING stream with ADVANCED parameters (ControlNets, IP-Adapter, negative prompts, resolution, etc.). Use when user wants to UPDATE/CHANGE/MODIFY/ADD TO/ADJUST a running stream. Keywords: "update", "change", "modify", "add to", "adjust", "set". The MCP automatically merges updates with existing parameters. ALWAYS use this for existing streams, NOT start_stream_advanced. IMPORTANT: Requires session_id.',
        inputSchema: {
          type: 'object',
          properties: {
            session_id: {
              type: 'string',
              description: 'Stream session ID (required)'
            },
            prompt: {
              type: 'string',
              description: 'New text prompt'
            },
            negative_prompt: {
              type: 'string',
              description: 'Negative prompt - what to avoid'
            },
            num_inference_steps: {
              type: 'number',
              description: 'Number of inference steps (1-100)'
            },
            guidance_scale: {
              type: 'number',
              description: 'Guidance scale'
            },
            seed: {
              type: 'number',
              description: 'Random seed'
            },
            width: {
              type: 'number',
              description: 'Output width in pixels'
            },
            height: {
              type: 'number',
              description: 'Output height in pixels'
            },
            delta: {
              type: 'number',
              description: 'Delta strength parameter (0.0-1.0)'
            },
            controlnets: {
              type: 'array',
              description: 'ControlNet configurations',
              items: { type: 'object' }
            },
            ip_adapter: {
              type: 'object',
              description: 'IP-Adapter configuration'
            },
            lora_dict: {
              type: 'object',
              description: 'LoRA model configuration'
            }
          },
          required: ['session_id']
        }
      },
      {
        name: 'get_status',
        description: 'Get current status, WHIP URL, and playback URL for a stream session. IMPORTANT: Requires session_id.',
        inputSchema: {
          type: 'object',
          properties: {
            session_id: {
              type: 'string',
              description: 'Stream session ID (required, e.g., str_abc123xyz)'
            }
          },
          required: ['session_id']
        }
      },
      {
        name: 'stop_stream',
        description: 'Stop/terminate an active stream session. IMPORTANT: Requires session_id. Note: Streams may auto-expire.',
        inputSchema: {
          type: 'object',
          properties: {
            session_id: {
              type: 'string',
              description: 'Stream session ID (required, e.g., str_abc123xyz)'
            }
          },
          required: ['session_id']
        }
      }
    ]
  };
});

// Call tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'start_stream': {
      const requestBody: any = {
        pipeline_id: args.pipeline_id || 'pip_SD-turbo'
      };
      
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
      
      const playbackUrl = `https://lvpr.tv/?v=${response.output_playback_id}`;
      
      return {
        content: [
          {
            type: 'text',
            text: `Stream started successfully!\n\nSession ID: ${response.id}\nWHIP URL (for OBS): ${response.whip_url}\nPlayback URL: ${playbackUrl}\n\nFor OBS 30+: Use WHIP service with the WHIP URL above.`
          }
        ]
      };
    }

    case 'start_stream_advanced': {
      const requestBody: any = {
        pipeline_id: args.pipeline_id || 'pip_SD-turbo'
      };
      
      // Build comprehensive params object with all advanced parameters
      const params: any = {};
      
      // Basic parameters
      if (args.prompt) params.prompt = args.prompt;
      if (args.negative_prompt) params.negative_prompt = args.negative_prompt;
      if (args.num_inference_steps) params.num_inference_steps = args.num_inference_steps;
      if (args.guidance_scale !== undefined) params.guidance_scale = args.guidance_scale;
      if (args.seed !== undefined) params.seed = args.seed;
      
      // Resolution
      if (args.width) params.width = args.width;
      if (args.height) params.height = args.height;
      
      // Advanced parameters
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
      
      let advancedFeatures = '';
      if (args.negative_prompt) advancedFeatures += `\nNegative prompt: ${args.negative_prompt}`;
      if (args.width || args.height) advancedFeatures += `\nResolution: ${args.width || 'auto'}x${args.height || 'auto'}`;
      if (args.controlnets) advancedFeatures += `\nControlNets: ${args.controlnets.length} enabled`;
      if (args.ip_adapter) advancedFeatures += `\nIP-Adapter: enabled`;
      
      return {
        content: [
          {
            type: 'text',
            text: `Advanced stream started successfully!${advancedFeatures}\n\nSession ID: ${response.id}\nWHIP URL (for OBS): ${response.whip_url}\nPlayback URL: ${playbackUrl}\n\nFor OBS 30+: Use WHIP service with the WHIP URL above.`
          }
        ]
      };
    }

    case 'update_prompt': {
      if (!args.session_id) {
        throw new Error('session_id is required');
      }
      
      const { session_id, ...params } = args;
      const requestParams: any = {};
      if (params.prompt) requestParams.prompt = params.prompt;
      if (params.num_inference_steps) requestParams.num_inference_steps = params.num_inference_steps;
      if (params.seed !== undefined) requestParams.seed = params.seed;
      if (params.guidance_scale !== undefined) requestParams.guidance_scale = params.guidance_scale;
      
      await ddFetch(`/v1/streams/${session_id}`, {
        method: 'PATCH',
        body: JSON.stringify({ params: requestParams })
      });
      
      return {
        content: [
          {
            type: 'text',
            text: `Stream ${session_id} updated successfully`
          }
        ]
      };
    }

    case 'update_prompt_advanced': {
      if (!args.session_id) {
        throw new Error('session_id is required');
      }
      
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
      
      let updatedFeatures = '';
      if (params.prompt !== undefined) updatedFeatures += `\nPrompt updated`;
      if (params.negative_prompt !== undefined) updatedFeatures += `\nNegative prompt updated`;
      if (params.width !== undefined || params.height !== undefined) updatedFeatures += `\nResolution updated`;
      if (params.controlnets !== undefined) updatedFeatures += `\nControlNets updated (${params.controlnets.length} total)`;
      if (params.ip_adapter !== undefined) updatedFeatures += `\nIP-Adapter updated`;
      if (params.delta !== undefined) updatedFeatures += `\nDelta updated`;
      
      return {
        content: [
          {
            type: 'text',
            text: `Advanced parameters updated for stream ${session_id}${updatedFeatures}\n\nNote: All existing parameters were preserved and merged with your updates.`
          }
        ]
      };
    }

    case 'get_status': {
      if (!args.session_id) {
        throw new Error('session_id is required');
      }
      
      const response = await ddFetch(`/v1/streams/${args.session_id}`);
      
      const playbackUrl = response.playback_url || `https://lvpr.tv/?v=${response.output_playback_id}`;
      
      let statusText = `Stream ID: ${response.id}\nPipeline: ${response.pipeline_id}`;
      if (response.whip_url) statusText += `\nWHIP URL: ${response.whip_url}`;
      if (playbackUrl) statusText += `\nPlayback URL: ${playbackUrl}`;
      if (response.output_playback_id) statusText += `\nPlayback ID: ${response.output_playback_id}`;
      
      return {
        content: [
          {
            type: 'text',
            text: statusText
          }
        ]
      };
    }

    case 'stop_stream': {
      if (!args.session_id) {
        throw new Error('session_id is required');
      }
      
      try {
        await ddFetch(`/v1/streams/${args.session_id}`, {
          method: 'DELETE'
        });
        
        return {
          content: [
            {
              type: 'text',
              text: `Stream ${args.session_id} terminated successfully`
            }
          ]
        };
      } catch (error: any) {
        if (error.message.includes('405')) {
          return {
            content: [
              {
                type: 'text',
                text: `Note: Manual stream deletion is not supported by the Daydream API.\n\nStreams automatically expire after inactivity. To end your stream:\n1. Stop streaming in OBS\n2. The stream will auto-expire\n\nSession ID: ${args.session_id}`
              }
            ]
          };
        }
        throw error;
      }
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// Connect using stdio transport
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Daydream MCP Server (stdio) ready for Claude Desktop');
}

main().catch(console.error);
