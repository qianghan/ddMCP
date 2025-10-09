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
    version: '0.1.0',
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
        description: 'Start a new Daydream AI stream with specified pipeline and prompt. Returns WHIP URL for OBS streaming.',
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
        name: 'update_prompt',
        description: 'Update the prompt and parameters for an active stream session. IMPORTANT: Requires session_id.',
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
