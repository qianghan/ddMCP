import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { log } from './lib/logger.js';
import { formatErrorForUser } from './lib/errors.js';
import {
  handleStartStream,
  handleStartStreamAdvanced,
  handleUpdatePrompt,
  handleUpdatePromptAdvanced,
  handleGetStatus,
  handleStopStream
} from './lib/handlers.js';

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

  try {
    let result;
    
    switch (name) {
      case 'start_stream':
        result = await handleStartStream(args);
        break;

      case 'start_stream_advanced':
        result = await handleStartStreamAdvanced(args);
        break;

      case 'update_prompt':
        result = await handleUpdatePrompt(args);
        break;

      case 'update_prompt_advanced':
        result = await handleUpdatePromptAdvanced(args);
        break;

      case 'get_status':
        result = await handleGetStatus(args);
        break;

      case 'stop_stream':
        result = await handleStopStream(args);
        break;

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: 'text',
          text: result.text
        }
      ]
    };
  } catch (error: any) {
    // Format error for user
    const errorMessage = formatErrorForUser(error);
    
    return {
      content: [
        {
          type: 'text',
          text: errorMessage
        }
      ],
      isError: true
    };
  }
});

// Connect using stdio transport
async function main() {
  log.info('Starting Daydream MCP Server (stdio)', {
    version: '0.2.1',
    node_version: process.version,
    debug: process.env.DEBUG === 'true'
  });
  
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  log.info('Daydream MCP Server connected and ready', {
    transport: 'stdio',
    daydream_url: process.env.DAYDREAM_URL || 'https://api.daydream.live',
    has_api_key: !!process.env.DAYDREAM_KEY
  });
  
  console.error('Daydream MCP Server (stdio) ready for Claude Desktop');
}

main().catch((error) => {
  log.error('Failed to start server', error);
  console.error(error);
  process.exit(1);
});
