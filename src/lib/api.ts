import 'dotenv/config';
import { log, generateRequestId } from './logger.js';
import { parseAPIError, NetworkError } from './errors.js';
import { retry } from './retry.js';

/**
 * Enhanced Daydream API client with logging, error handling, and retry logic
 */

const DAYDREAM_URL = process.env.DAYDREAM_URL || 'https://api.daydream.live';
const DAYDREAM_KEY = process.env.DAYDREAM_KEY;

if (!DAYDREAM_KEY) {
  throw new Error('DAYDREAM_KEY is required in environment variables');
}

/**
 * Make an authenticated request to the Daydream API
 * Includes automatic retry, logging, and error handling
 */
export async function ddFetch(path: string, init?: RequestInit): Promise<any> {
  const requestId = generateRequestId();
  const method = init?.method || 'GET';
  
  // Log request
  log.apiRequest(requestId, method, path, {
    hasBody: !!init?.body,
    bodySize: init?.body ? JSON.stringify(init.body).length : 0
  });

  // Execute with retry logic
  return retry(
    async () => {
      const url = `${DAYDREAM_URL}${path}`;
      const startTime = Date.now();
      
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${DAYDREAM_KEY}`,
        ...(init?.headers as Record<string, string> || {})
      };
      
      if (init?.body && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
      }
      
      try {
        const response = await fetch(url, {
          ...init,
          headers
        });
        
        const duration = Date.now() - startTime;
        
        if (!response.ok) {
          const errorText = await response.text();
          
          // Log error
          log.apiError(requestId, response.status, errorText, {
            method,
            path,
            duration
          });
          
          // Parse and throw appropriate error
          throw parseAPIError(response.status, errorText, requestId);
        }
        
        // Log success
        log.apiResponse(requestId, response.status, duration, {
          method,
          path
        });
        
        return response.json();
        
      } catch (error: any) {
        // Handle network errors
        if (!error.code) {
          const duration = Date.now() - startTime;
          log.apiError(requestId, 0, error.message, {
            method,
            path,
            duration,
            type: 'network_error'
          });
          
          throw new NetworkError(error, requestId);
        }
        
        // Re-throw parsed errors
        throw error;
      }
    },
    {
      maxRetries: 3,
      baseDelay: 1000,
      maxDelay: 10000
    },
    {
      requestId,
      operation: `${method} ${path}`
    }
  );
}

/**
 * Create a new stream
 */
export async function createStream(pipeline_id: string, params: any) {
  return ddFetch('/v1/streams', {
    method: 'POST',
    body: JSON.stringify({
      pipeline_id,
      params
    })
  });
}

/**
 * Update a stream
 */
export async function updateStream(sessionId: string, params: any) {
  return ddFetch(`/v1/streams/${sessionId}`, {
    method: 'PATCH',
    body: JSON.stringify({ params })
  });
}

/**
 * Get stream status
 */
export async function getStreamStatus(sessionId: string) {
  return ddFetch(`/v1/streams/${sessionId}`);
}

/**
 * Stop a stream
 */
export async function stopStream(sessionId: string) {
  return ddFetch(`/v1/streams/${sessionId}`, {
    method: 'DELETE'
  });
}

