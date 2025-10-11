/**
 * Custom error classes for better error handling and user feedback
 */

export class MCPError extends Error {
  constructor(
    message: string,
    public code: string,
    public requestId?: string,
    public suggestion?: string,
    public retryable: boolean = false,
    public httpStatus?: number
  ) {
    super(message);
    this.name = 'MCPError';
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      requestId: this.requestId,
      suggestion: this.suggestion,
      retryable: this.retryable,
      httpStatus: this.httpStatus
    };
  }
}

export class AuthenticationError extends MCPError {
  constructor(requestId?: string, details?: string) {
    super(
      'Authentication failed',
      'AUTH_ERROR',
      requestId,
      'Check your DAYDREAM_KEY in .env file. Get a key at: https://daydream.live',
      false,
      401
    );
    
    if (details) {
      this.message += `: ${details}`;
    }
  }
}

export class RateLimitError extends MCPError {
  constructor(requestId?: string, retryAfter?: number) {
    const suggestion = retryAfter
      ? `Wait ${retryAfter} seconds before retrying`
      : 'Wait a moment before retrying. Consider reducing request frequency.';
    
    super(
      'Rate limit exceeded',
      'RATE_LIMIT',
      requestId,
      suggestion,
      true,
      429
    );
  }
}

export class ResourceNotFoundError extends MCPError {
  constructor(resourceType: string, resourceId: string, requestId?: string) {
    const message = `${resourceType} not found: ${resourceId}`;
    let suggestion: string;
    
    if (resourceType === 'Stream') {
      suggestion = 'If just created, wait 10-30 seconds for initialization. ' +
                  'If old stream, it may have expired (streams auto-expire after inactivity).';
    } else {
      suggestion = `Check that the ${resourceType.toLowerCase()} ID is correct.`;
    }
    
    super(
      message,
      'NOT_FOUND',
      requestId,
      suggestion,
      false,
      404
    );
  }
}

export class ValidationError extends MCPError {
  constructor(
    message: string,
    public errors: Array<{field: string; issue: string; value?: any}>,
    requestId?: string
  ) {
    const errorList = errors.map(e => 
      `  - ${e.field}: ${e.issue}${e.value !== undefined ? ` (got ${JSON.stringify(e.value)})` : ''}`
    ).join('\n');
    
    const fullMessage = `${message}:\n${errorList}\n\nFix these issues and try again.`;
    
    super(
      fullMessage,
      'VALIDATION_ERROR',
      requestId,
      'Check parameter values and types',
      false,
      400
    );
  }
}

export class APIError extends MCPError {
  constructor(
    status: number,
    errorText: string,
    requestId?: string,
    details?: any
  ) {
    // Parse error text to extract meaningful message
    let message = `API error (${status}): ${errorText}`;
    let suggestion = getErrorSuggestion(status);
    
    // Check for validation errors in the response
    if (errorText.includes('validation failed') || errorText.includes('Pipeline parameters')) {
      suggestion = 'Parameter validation failed. This may be due to incompatible parameter combinations. ' +
                  'Try updating with fewer parameters or starting a new stream.';
      
      // Extract the specific validation error if available
      const validationMatch = errorText.match(/"error":"([^"]+)"/);
      if (validationMatch) {
        message = `API validation error: ${validationMatch[1]}`;
      }
    }
    
    const retryable = status >= 500 || status === 408 || status === 429;
    
    super(
      message,
      'API_ERROR',
      requestId,
      suggestion,
      retryable,
      status
    );
    
    if (details) {
      (this as any).details = details;
    }
  }
}

export class NetworkError extends MCPError {
  constructor(originalError: Error, requestId?: string) {
    super(
      `Network error: ${originalError.message}`,
      'NETWORK_ERROR',
      requestId,
      'Check your internet connection. If the problem persists, the API may be down.',
      true
    );
  }
}

/**
 * Get user-friendly error suggestions based on HTTP status code
 */
function getErrorSuggestion(status: number): string {
  switch (status) {
    case 400:
      return 'Check your request parameters. Some values may be invalid.';
    case 401:
      return 'Check your DAYDREAM_KEY in .env file. Get a key at: https://daydream.live';
    case 403:
      return 'Your API key may not have permission for this action. Check your account status.';
    case 404:
      return 'Resource not found. Check the session ID or wait if just created.';
    case 408:
      return 'Request timeout. Try again.';
    case 429:
      return 'Rate limit exceeded. Wait a moment before retrying.';
    case 500:
      return 'Server error. This is a temporary issue. Try again in a moment.';
    case 502:
    case 503:
    case 504:
      return 'Service temporarily unavailable. Try again in a moment.';
    default:
      return 'An unexpected error occurred. Check the logs for more details.';
  }
}

/**
 * Parse API error and create appropriate error instance
 */
export function parseAPIError(
  status: number,
  errorText: string,
  requestId?: string
): MCPError {
  // Parse JSON error if available
  let errorData: any = errorText;
  try {
    errorData = JSON.parse(errorText);
  } catch {
    // Not JSON, use as-is
  }

  // Create specific error types
  if (status === 401 || status === 403) {
    return new AuthenticationError(requestId, errorText);
  }
  
  if (status === 429) {
    const retryAfter = errorData?.retry_after || errorData?.retryAfter;
    return new RateLimitError(requestId, retryAfter);
  }
  
  if (status === 404) {
    // Try to extract resource info from error
    return new ResourceNotFoundError('Resource', 'unknown', requestId);
  }
  
  return new APIError(status, errorText, requestId, errorData);
}

/**
 * Format error for user display
 */
export function formatErrorForUser(error: any, requestId?: string): string {
  if (error instanceof MCPError) {
    let msg = `❌ ${error.message}`;
    
    if (error.suggestion) {
      msg += `\n\n💡 Suggestion: ${error.suggestion}`;
    }
    
    if (error.requestId) {
      msg += `\n\n🔍 Request ID: ${error.requestId}`;
    }
    
    return msg;
  }
  
  // Unknown error type
  let msg = `❌ Error: ${error.message || error}`;
  
  if (requestId) {
    msg += `\n\n🔍 Request ID: ${requestId}`;
  }
  
  return msg;
}

