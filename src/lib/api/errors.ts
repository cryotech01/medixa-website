/** Errors of the API (design §12): one class, and one place for the words people read. */
export interface ErrorDetail {
  path: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    /** A code from the API standards §3, or `NETWORK` when no usable answer arrived. */
    readonly code: string,
    readonly status = 0,
    readonly details: readonly ErrorDetail[] = [],
    readonly requestId?: string,
    /** Seconds, from the Retry-After header. */
    readonly retryAfter?: number,
  ) {
    super(code);
  }
}

/** Turns the body and headers of a failed response into an ApiError. */
export function toApiError(body: unknown, response: Response): ApiError {
  const error = (body as { error?: { code?: unknown; details?: ErrorDetail[]; requestId?: string } } | undefined)
    ?.error;
  const retryAfter = Number(response.headers.get('Retry-After'));
  return new ApiError(
    typeof error?.code === 'string' ? error.code : 'NETWORK',
    response.status,
    error?.details,
    error?.requestId ?? response.headers.get('X-Request-Id') ?? undefined,
    retryAfter > 0 ? retryAfter : undefined,
  );
}

const messages: Record<string, string> = {
  NETWORK: 'We could not reach DOTMEDIXA. Check your internet connection and try again.',
  SERVICE_UNAVAILABLE: 'DOTMEDIXA is not available at the moment. Please try again in a few minutes.',
  VALIDATION_ERROR: 'Please check the details you entered.',
  INVALID_CREDENTIALS: 'The email address or password is not correct.',
  CAPTCHA_REQUIRED: 'Please complete the security check, then try again.',
  ACCOUNT_SUSPENDED: 'This account is suspended. Write to support@dotmedixa.com for help.',
  ACCOUNT_DEACTIVATED: 'This account is closed. Write to support@dotmedixa.com for help.',
  EMAIL_NOT_VERIFIED: 'Confirm your email address first.',
  NOT_FOUND: 'This no longer exists, or it is not yours.',
  CONFLICT: 'Something changed in the meantime. Reload the page and try again.',
  INVALID_STATE_TRANSITION: 'This is not possible any more. Reload the page to see how things are now.',
  STAFF_ROLE_CONFLICT: 'This account belongs to the DOTMEDIXA team, so it cannot do this.',
  REAUTH_REQUIRED: 'Two-factor sign-in is on for this account. Reload the page, then try again.',
  PAYLOAD_TOO_LARGE: 'This file is too large.',
  UNSUPPORTED_FILE_TYPE: 'This kind of file cannot be used.',
  MALWARE_DETECTED: 'The virus check refused this file. Upload a clean copy.',
  CONTACT_DETAILS_NOT_ALLOWED: 'Remove phone numbers, email addresses and links.',
  VERIFICATION_ALREADY_OPEN: 'You already have an open request for this. Reload the page to continue it.',
  FORBIDDEN: 'You may not do this. Reload the page to see what you can do now.',
  OPEN_JOB_LIMIT_REACHED:
    'Until your organization is verified, it can have only a few open jobs. Ask to be verified, or cancel an open job.',
  SELECTION_CONFLICT: 'Someone was already chosen for this job. Reload the page to see who.',
  PROFESSIONAL_NOT_ELIGIBLE: 'This person cannot take the job at the moment. Please choose someone else.',
  PROFESSIONAL_NOT_VERIFIED: 'You can do this once our team has verified you as a service engineer.',
  RESPONSE_ALREADY_EXISTS: 'You have already responded to this job. You find it under “Responses”.',
  THREAD_CLOSED: 'These messages are closed. You can still read them.',
  THREAD_LIMIT_REACHED: 'These messages have reached their limit. You can still read them.',
  NOT_TAKEN_WINDOW_EXPIRED: 'This was possible for 48 hours after the introduction. Reload the page to go on.',
  LAST_ORG_ADMIN: 'An organization needs at least one active admin. Make someone else an admin first.',
  ROLE_SELF_MODIFICATION: 'You cannot change your own role or suspend yourself. Ask another admin.',
  PROFESSIONAL_SUSPENDED: 'Your professional profile is suspended, so it cannot be changed.',
  MFA_INVALID_CODE: 'That code is not correct, or it was already used. Enter the newest code.',
  MFA_CHALLENGE_EXPIRED: 'That took too long, or there were too many attempts. Please sign in again.',
  MFA_LOCKED: 'Too many wrong codes. For your safety, two-factor sign-in is locked for a while.',
};

function waitTime(seconds: number): string {
  if (seconds < 60) return 'in a minute';
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return `in ${minutes} minutes`;
  const hours = Math.ceil(minutes / 60);
  return hours === 1 ? 'in an hour' : `in ${hours} hours`;
}

/** The sentence to show for any failure. Unknown errors carry the request id, so support can find them in the logs. */
export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Something went wrong. Please try again.';
  // Only the engineer's job list and job pages have a quota, and it starts again at midnight in India.
  if (error.code === 'QUOTA_EXCEEDED') {
    return 'You have reached the number of jobs you can look at in one day. You can look at more after midnight.';
  }
  if (error.code === 'RATE_LIMITED') {
    return `Too many attempts. Please try again ${error.retryAfter ? waitTime(error.retryAfter) : 'later'}.`;
  }
  const known = messages[error.code];
  if (known) return known;
  return `Something went wrong. Please try again.${error.requestId ? ` If it keeps happening, send this reference to support: ${error.requestId}` : ''}`;
}
