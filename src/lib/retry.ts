import { log } from './logger.js';

/**
 * Retry configuration
 */
export interface RetryConfig {
  maxRetries: number;
  baseDelay: number; // milliseconds
  maxDelay: number; // milliseconds
  backoffMultiplier: number;
  retryableStatusCodes?: number[];
}

const DEFAULT_CONFIG: RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
  backoffMultiplier: 2,
  retryableStatusCodes: [408, 429, 500, 502, 503, 504]
};

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Calculate delay with exponential backoff
 */
function calculateDelay(attempt: number, config: RetryConfig): number {
  const delay = config.baseDelay * Math.pow(config.backoffMultiplier, attempt);
  return Math.min(delay, config.maxDelay);
}

/**
 * Check if error is retryable
 */
function isRetryable(error: any, config: RetryConfig): boolean {
  // Network errors are retryable
  if (error.code === 'NETWORK_ERROR') {
    return true;
  }
  
  // Check error message for NON-retryable validation errors
  // Even if they come with 500 status, validation errors shouldn't be retried
  const message = error.message?.toLowerCase() || '';
  const nonRetryablePatterns = [
    'validation failed',
    'pipeline parameters validation',
    't_index_list',
    'parameter validation',
    'invalid parameter'
  ];
  
  if (nonRetryablePatterns.some(pattern => message.includes(pattern))) {
    return false; // Don't retry validation errors
  }
  
  // Check if HTTP status is retryable
  if (error.httpStatus && config.retryableStatusCodes) {
    return config.retryableStatusCodes.includes(error.httpStatus);
  }
  
  // Check if error has retryable flag (explicit takes precedence)
  if (error.retryable !== undefined) {
    return error.retryable;
  }
  
  // Check error message for known retryable patterns
  const retryablePatterns = [
    'timeout',
    'network',
    'econnreset',
    'enotfound',
    'econnrefused',
    'etimedout',
    'rate limit',
    '500',
    '502',
    '503',
    '504'
  ];
  
  return retryablePatterns.some(pattern => message.includes(pattern));
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  config: Partial<RetryConfig> = {},
  context?: { requestId?: string; operation?: string }
): Promise<T> {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  let lastError: any;
  
  for (let attempt = 0; attempt <= finalConfig.maxRetries; attempt++) {
    try {
      // First attempt or retry
      if (attempt > 0) {
        const delay = calculateDelay(attempt - 1, finalConfig);
        
        log.info('Retrying operation', {
          requestId: context?.requestId,
          operation: context?.operation,
          attempt,
          maxRetries: finalConfig.maxRetries,
          delay: `${delay}ms`
        });
        
        await sleep(delay);
      }
      
      return await fn();
      
    } catch (error: any) {
      lastError = error;
      
      // Check if we should retry
      if (attempt < finalConfig.maxRetries && isRetryable(error, finalConfig)) {
        log.warn('Operation failed, will retry', {
          requestId: context?.requestId,
          operation: context?.operation,
          attempt,
          error: error.message,
          retryable: true
        });
        continue;
      }
      
      // Not retryable or out of retries
      log.error('Operation failed', {
        requestId: context?.requestId,
        operation: context?.operation,
        attempt,
        maxRetries: finalConfig.maxRetries,
        error: error.message,
        retryable: isRetryable(error, finalConfig)
      });
      
      throw error;
    }
  }
  
  throw lastError;
}

/**
 * Create a retryable version of a function
 */
export function retryable<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  config?: Partial<RetryConfig>
): (...args: T) => Promise<R> {
  return async (...args: T) => {
    return retry(() => fn(...args), config);
  };
}

