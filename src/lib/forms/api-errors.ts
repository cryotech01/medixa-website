import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { ApiError, errorMessage } from '@/lib/api/errors';

const FIELD_ERRORS = ['VALIDATION_ERROR', 'CONTACT_DETAILS_NOT_ALLOWED'];

/**
 * Puts the API's field messages on the fields of a form (design D9). `fields` maps the API's field names to the form's.
 * Returns the message for the whole form, when something is left that belongs to no field.
 */
export function showApiErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: Record<string, Path<T>>,
): string | undefined {
  if (!(error instanceof ApiError) || !FIELD_ERRORS.includes(error.code)) return errorMessage(error);
  let shown = 0;
  for (const { path, message } of error.details) {
    const text = error.code === 'VALIDATION_ERROR' ? message : errorMessage(error);
    // `specializations.2` belongs to the field `specializations`.
    const field = fields[path] ?? fields[path.replace(/\.\d+$/, '')];
    if (!field) continue;
    setError(field, { message: text }, { shouldFocus: shown === 0 });
    shown += 1;
  }
  return shown > 0 && shown === error.details.length ? undefined : errorMessage(error);
}
