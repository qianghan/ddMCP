/**
 * Shared tool handler implementations
 * Used by both stdio and HTTP transports
 */

import { log, generateRequestId } from './logger.js';
import { validators } from './validation.js';
import { createStream, updateStream, getStreamStatus, stopStream } from './api.js';

/**
 * Handler result type
 */
export interface HandlerResult {
  text: string;
  data?: any;
}

/**
 * Handle start_stream tool
 */
export async function handleStartStream(args: any): Promise<HandlerResult> {
  const requestId = generateRequestId();
  log.toolStart('start_stream', requestId, args);
  
  try {
    // Validate input
    const validated = validators.startStream(args, requestId);
    
    // Build request
    const params: any = {};
    if (validated.prompt) params.prompt = validated.prompt;
    if (validated.num_inference_steps) params.num_inference_steps = validated.num_inference_steps;
    if (validated.seed !== undefined) params.seed = validated.seed;
    if (validated.guidance_scale !== undefined) params.guidance_scale = validated.guidance_scale;
    
    // Create stream
    const response = await createStream(
      validated.pipeline_id || 'pip_SD-turbo',
      params
    );
    
    const playbackUrl = `https://lvpr.tv/?v=${response.output_playback_id}`;
    
    log.toolComplete('start_stream', requestId);
    
    return {
      text: `Stream started successfully!\n\nSession ID: ${response.id}\nWHIP URL (for OBS): ${response.whip_url}\nPlayback URL: ${playbackUrl}\n\nFor OBS 30+: Use WHIP service with the WHIP URL above.`,
      data: { ...response, playback_url: playbackUrl }
    };
  } catch (error: any) {
    log.toolError('start_stream', requestId, error);
    throw error;
  }
}

/**
 * Handle start_stream_advanced tool
 */
export async function handleStartStreamAdvanced(args: any): Promise<HandlerResult> {
  const requestId = generateRequestId();
  log.toolStart('start_stream_advanced', requestId, args);
  
  try {
    // Validate input
    const validated = validators.startStreamAdvanced(args, requestId);
    
    // Build complete params object
    const params: any = {};
    if (validated.prompt) params.prompt = validated.prompt;
    if (validated.negative_prompt) params.negative_prompt = validated.negative_prompt;
    if (validated.num_inference_steps) params.num_inference_steps = validated.num_inference_steps;
    if (validated.guidance_scale !== undefined) params.guidance_scale = validated.guidance_scale;
    if (validated.seed !== undefined) params.seed = validated.seed;
    if (validated.width) params.width = validated.width;
    if (validated.height) params.height = validated.height;
    if (validated.delta !== undefined) params.delta = validated.delta;
    if (validated.controlnets) params.controlnets = validated.controlnets;
    if (validated.ip_adapter) params.ip_adapter = validated.ip_adapter;
    if (validated.lora_dict) params.lora_dict = validated.lora_dict;
    if (validated.use_lcm_lora !== undefined) params.use_lcm_lora = validated.use_lcm_lora;
    if (validated.do_add_noise !== undefined) params.do_add_noise = validated.do_add_noise;
    
    // Create stream
    const response = await createStream(
      validated.pipeline_id || 'pip_SD-turbo',
      params
    );
    
    const playbackUrl = `https://lvpr.tv/?v=${response.output_playback_id}`;
    
    // Build feature summary
    let features = '';
    if (args.negative_prompt) features += `\nNegative prompt: ${args.negative_prompt}`;
    if (args.width || args.height) features += `\nResolution: ${args.width || 'auto'}x${args.height || 'auto'}`;
    if (args.controlnets) features += `\nControlNets: ${args.controlnets.length} enabled`;
    if (args.ip_adapter) features += `\nIP-Adapter: enabled`;
    
    log.toolComplete('start_stream_advanced', requestId);
    
    return {
      text: `Advanced stream started successfully!${features}\n\nSession ID: ${response.id}\nWHIP URL (for OBS): ${response.whip_url}\nPlayback URL: ${playbackUrl}\n\nFor OBS 30+: Use WHIP service with the WHIP URL above.`,
      data: { ...response, playback_url: playbackUrl }
    };
  } catch (error: any) {
    log.toolError('start_stream_advanced', requestId, error);
    throw error;
  }
}

/**
 * Handle update_prompt tool
 */
export async function handleUpdatePrompt(args: any): Promise<HandlerResult> {
  const requestId = generateRequestId();
  log.toolStart('update_prompt', requestId, args);
  
  try {
    // Validate input
    const validated = validators.updatePrompt(args, requestId);
    
    // Build params
    const params: any = {};
    if (validated.prompt) params.prompt = validated.prompt;
    if (validated.num_inference_steps) params.num_inference_steps = validated.num_inference_steps;
    if (validated.seed !== undefined) params.seed = validated.seed;
    if (validated.guidance_scale !== undefined) params.guidance_scale = validated.guidance_scale;
    
    // Update stream
    await updateStream(validated.session_id, params);
    
    log.toolComplete('update_prompt', requestId);
    
    return {
      text: `Stream ${validated.session_id} updated successfully`
    };
  } catch (error: any) {
    log.toolError('update_prompt', requestId, error);
    throw error;
  }
}

/**
 * Handle update_prompt_advanced tool
 */
export async function handleUpdatePromptAdvanced(args: any): Promise<HandlerResult> {
  const requestId = generateRequestId();
  log.toolStart('update_prompt_advanced', requestId, args);
  
  try {
    // Validate input
    const validated = validators.updatePromptAdvanced(args, requestId);
    const sessionId = validated.session_id;
    
    // CRITICAL: Get current stream state for merging
    const currentStream = await getStreamStatus(sessionId);
    const currentParams = currentStream.params || {};
    
    // List of internal parameters that should NOT be merged
    // These are managed by the API pipeline and can cause validation errors
    const internalParams = [
      't_index_list',           // Internal timestep indices
      'sigmas',                 // Internal noise schedule
      'timesteps',              // Internal timesteps
      'latents',                // Internal latent state
      'scheduler_state',        // Internal scheduler state
      'pipeline_state',         // Internal pipeline state
      'internal_state'          // Any other internal state
    ];
    
    // Build params by selectively merging only user-controllable parameters
    const params: any = {};
    
    // Copy safe user-controllable params from current state
    const safeParams = [
      'prompt', 'negative_prompt', 'num_inference_steps', 'guidance_scale',
      'seed', 'width', 'height', 'delta', 'controlnets', 'ip_adapter',
      'lora_dict', 'use_lcm_lora', 'do_add_noise'
    ];
    
    for (const key of safeParams) {
      if (currentParams[key] !== undefined) {
        params[key] = currentParams[key];
      }
    }
    
    // Update with new values (these override the merged values)
    if (validated.prompt !== undefined) params.prompt = validated.prompt;
    if (validated.negative_prompt !== undefined) params.negative_prompt = validated.negative_prompt;
    if (validated.num_inference_steps !== undefined) params.num_inference_steps = validated.num_inference_steps;
    if (validated.guidance_scale !== undefined) params.guidance_scale = validated.guidance_scale;
    if (validated.seed !== undefined) params.seed = validated.seed;
    if (validated.width !== undefined) params.width = validated.width;
    if (validated.height !== undefined) params.height = validated.height;
    if (validated.delta !== undefined) params.delta = validated.delta;
    
    // ControlNets: ensure all required fields
    if (validated.controlnets !== undefined) {
      params.controlnets = validated.controlnets.map((cn: any) => ({
        model_id: cn.model_id,
        conditioning_scale: cn.conditioning_scale ?? 1.0,
        preprocessor: cn.preprocessor || '',
        preprocessor_params: cn.preprocessor_params || {},
        enabled: cn.enabled ?? true,
        control_guidance_start: cn.control_guidance_start ?? 0.0,
        control_guidance_end: cn.control_guidance_end ?? 1.0
      }));
    }
    
    // IP-Adapter: merge with existing
    if (validated.ip_adapter !== undefined) {
      params.ip_adapter = {
        ...(currentParams.ip_adapter || {}),
        ...validated.ip_adapter
      };
      if (!params.ip_adapter.type) params.ip_adapter.type = 'regular';
      if (!params.ip_adapter.weight_type) params.ip_adapter.weight_type = 'linear';
    }
    
    // LoRA: replace entirely
    if (validated.lora_dict !== undefined) params.lora_dict = validated.lora_dict;
    if (validated.use_lcm_lora !== undefined) params.use_lcm_lora = validated.use_lcm_lora;
    if (validated.do_add_noise !== undefined) params.do_add_noise = validated.do_add_noise;
    
    // Update stream
    await updateStream(sessionId, params);
    
    // Build update summary
    let updates = '';
    if (validated.prompt !== undefined) updates += `\nPrompt updated`;
    if (validated.negative_prompt !== undefined) updates += `\nNegative prompt updated`;
    if (validated.width !== undefined || validated.height !== undefined) updates += `\nResolution updated`;
    if (validated.controlnets !== undefined) updates += `\nControlNets updated (${validated.controlnets.length} total)`;
    if (validated.ip_adapter !== undefined) updates += `\nIP-Adapter updated`;
    if (validated.delta !== undefined) updates += `\nDelta updated`;
    
    log.toolComplete('update_prompt_advanced', requestId);
    
    return {
      text: `Advanced parameters updated for stream ${sessionId}${updates}\n\nNote: All existing parameters were preserved and merged with your updates.`
    };
  } catch (error: any) {
    log.toolError('update_prompt_advanced', requestId, error);
    throw error;
  }
}

/**
 * Handle get_status tool
 */
export async function handleGetStatus(args: any): Promise<HandlerResult> {
  const requestId = generateRequestId();
  log.toolStart('get_status', requestId, args);
  
  try {
    // Validate input
    const validated = validators.getStatus(args, requestId);
    
    // Get status
    const response = await getStreamStatus(validated.session_id);
    
    const playbackUrl = response.playback_url || `https://lvpr.tv/?v=${response.output_playback_id}`;
    
    // Build status text
    let statusText = `Stream ID: ${response.id}\nPipeline: ${response.pipeline_id}`;
    if (response.whip_url) statusText += `\nWHIP URL: ${response.whip_url}`;
    if (playbackUrl) statusText += `\nPlayback URL: ${playbackUrl}`;
    if (response.output_playback_id) statusText += `\nPlayback ID: ${response.output_playback_id}`;
    
    log.toolComplete('get_status', requestId);
    
    return {
      text: statusText,
      data: { ...response, playback_url: playbackUrl }
    };
  } catch (error: any) {
    log.toolError('get_status', requestId, error);
    throw error;
  }
}

/**
 * Handle stop_stream tool
 */
export async function handleStopStream(args: any): Promise<HandlerResult> {
  const requestId = generateRequestId();
  log.toolStart('stop_stream', requestId, args);
  
  try {
    // Validate input
    const validated = validators.stopStream(args, requestId);
    
    try {
      // Try to stop stream
      await stopStream(validated.session_id);
      
      log.toolComplete('stop_stream', requestId);
      
      return {
        text: `Stream ${validated.session_id} terminated successfully`
      };
    } catch (error: any) {
      // Handle 405 Method Not Allowed (API doesn't support delete)
      if (error.message && error.message.includes('405')) {
        log.info('Stream deletion not supported, auto-expire instead', { requestId });
        
        return {
          text: `Note: Manual stream deletion is not supported by the Daydream API.\n\nStreams automatically expire after inactivity. To end your stream:\n1. Stop streaming in OBS\n2. The stream will auto-expire\n\nSession ID: ${validated.session_id}`
        };
      }
      
      throw error;
    }
  } catch (error: any) {
    log.toolError('stop_stream', requestId, error);
    throw error;
  }
}

