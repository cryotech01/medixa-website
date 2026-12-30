import { describe, expect, it } from 'vitest';

import { ApiError, errorMessage, toApiError } from '@/lib/api/errors';

const response = (headers: Record<string, string> = {}) => new Response(null, { status: 429, headers });

describe('errorMessage', () => {
  it('says when to try again', () => {
    const error = (seconds: string) =>
      toApiError({ error: { code: 'RATE_LIMITED' } }, response({ 'Retry-After': seconds }));
    expect(errorMessage(error('30'))).toBe('Too many attempts. Please try again in a minute.');
    expect(errorMessage(error('840'))).toBe('Too many attempts. Please try again in 14 minutes.');
    expect(errorMessage(error('3600'))).toBe('Too many attempts. Please try again in an hour.');
    expect(errorMessage(new ApiError('RATE_LIMITED', 429))).toBe('Too many attempts. Please try again later.');
    expect(errorMessage(new ApiError('QUOTA_EXCEEDED', 429))).toContain('after midnight');
  });

  it('gives an unknown error its reference, and never shows a code', () => {
    const text = errorMessage(toApiError({ error: { code: 'INTERNAL_ERROR', requestId: 'req-7' } }, response()));
    expect(text).toContain('req-7');
    expect(text).not.toContain('INTERNAL_ERROR');
  });

  it('treats an answer that is not from the API as a network problem', () => {
    expect(toApiError('<html>Bad gateway</html>', response()).code).toBe('NETWORK');
    expect(toApiError(undefined, response()).code).toBe('NETWORK');
  });
});
