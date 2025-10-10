import { z } from 'zod';
import { ValidationError } from './errors.js';

/**
 * Zod schemas for parameter validation
 */

// ControlNet schema
export const ControlNetSchema = z.object({
  model_id: z.string().min(1, 'ControlNet model_id cannot be empty'),
  conditioning_scale: z.number().min(0).max(2).optional()
    .describe('Conditioning scale must be between 0 and 2'),
  preprocessor: z.string().optional(),
  preprocessor_params: z.record(z.any()).optional(),
  enabled: z.boolean().optional(),
  control_guidance_start: z.number().min(0).max(1).optional()
    .describe('Control guidance start must be between 0 and 1'),
  control_guidance_end: z.number().min(0).max(1).optional()
    .describe('Control guidance end must be between 0 and 1')
});

// IP-Adapter schema
export const IPAdapterSchema = z.object({
  enabled: z.boolean().optional(),
  scale: z.number().min(0).max(1).optional()
    .describe('IP-Adapter scale must be between 0 and 1'),
  type: z.enum(['regular', 'plus']).optional(),
  weight_type: z.enum(['linear', 'original']).optional()
});

// Stream parameters schema (for creation)
export const StreamParamsSchema = z.object({
  prompt: z.string().optional(),
  negative_prompt: z.string().optional(),
  num_inference_steps: z.number().int().min(1).max(100).optional()
    .describe('Inference steps must be between 1 and 100'),
  guidance_scale: z.number().min(0).max(20).optional()
    .describe('Guidance scale must be between 0 and 20'),
  seed: z.number().int().optional(),
  width: z.number().int().multipleOf(8).min(64).max(2048).optional()
    .describe('Width must be divisible by 8 and between 64-2048'),
  height: z.number().int().multipleOf(8).min(64).max(2048).optional()
    .describe('Height must be divisible by 8 and between 64-2048'),
  delta: z.number().min(0).max(1).optional()
    .describe('Delta must be between 0 and 1'),
  controlnets: z.array(ControlNetSchema).optional(),
  ip_adapter: IPAdapterSchema.optional(),
  lora_dict: z.record(z.any()).optional(),
  use_lcm_lora: z.boolean().optional(),
  do_add_noise: z.boolean().optional()
});

// Start stream input schema
export const StartStreamSchema = z.object({
  pipeline_id: z.enum(['pip_SD-turbo', 'pip_SDXL-turbo', 'pip_SD15']).optional(),
  prompt: z.string().optional(),
  num_inference_steps: z.number().int().min(1).max(100).optional(),
  seed: z.number().int().optional(),
  guidance_scale: z.number().min(0).max(20).optional()
});

// Start stream advanced input schema
export const StartStreamAdvancedSchema = z.object({
  pipeline_id: z.enum(['pip_SD-turbo', 'pip_SDXL-turbo', 'pip_SD15']).optional(),
}).merge(StreamParamsSchema);

// Update prompt schema
export const UpdatePromptSchema = z.object({
  session_id: z.string().min(1, 'session_id is required'),
  prompt: z.string().optional(),
  num_inference_steps: z.number().int().min(1).max(100).optional(),
  seed: z.number().int().optional(),
  guidance_scale: z.number().min(0).max(20).optional()
});

// Update prompt advanced schema
export const UpdatePromptAdvancedSchema = z.object({
  session_id: z.string().min(1, 'session_id is required')
}).merge(StreamParamsSchema);

// Get status schema
export const GetStatusSchema = z.object({
  session_id: z.string().min(1, 'session_id is required')
});

// Stop stream schema
export const StopStreamSchema = z.object({
  session_id: z.string().min(1, 'session_id is required')
});

/**
 * Validate input against a schema
 */
export function validate<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
  requestId?: string
): T {
  const result = schema.safeParse(data);
  
  if (!result.success) {
    const errors = result.error.errors.map(err => ({
      field: err.path.join('.'),
      issue: err.message,
      value: err.path.length > 0 ? getNestedValue(data, err.path) : data
    }));
    
    throw new ValidationError('Invalid parameters', errors, requestId);
  }
  
  return result.data;
}

/**
 * Get nested value from object by path
 */
function getNestedValue(obj: any, path: (string | number)[]): any {
  return path.reduce((current, key) => {
    return current?.[key];
  }, obj);
}

/**
 * Validation helpers for common patterns
 */
export const validators = {
  /**
   * Validate start_stream arguments
   */
  startStream(args: unknown, requestId?: string) {
    return validate(StartStreamSchema, args, requestId);
  },

  /**
   * Validate start_stream_advanced arguments
   */
  startStreamAdvanced(args: unknown, requestId?: string) {
    return validate(StartStreamAdvancedSchema, args, requestId);
  },

  /**
   * Validate update_prompt arguments
   */
  updatePrompt(args: unknown, requestId?: string) {
    return validate(UpdatePromptSchema, args, requestId);
  },

  /**
   * Validate update_prompt_advanced arguments
   */
  updatePromptAdvanced(args: unknown, requestId?: string) {
    return validate(UpdatePromptAdvancedSchema, args, requestId);
  },

  /**
   * Validate get_status arguments
   */
  getStatus(args: unknown, requestId?: string) {
    return validate(GetStatusSchema, args, requestId);
  },

  /**
   * Validate stop_stream arguments
   */
  stopStream(args: unknown, requestId?: string) {
    return validate(StopStreamSchema, args, requestId);
  }
};

