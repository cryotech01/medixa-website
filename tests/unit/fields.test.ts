import { describe, expect, it } from 'vitest';

import { anyCode, secondFactor } from '@/lib/forms/fields';

describe('the code asked for before a sensitive change', () => {
  it.each(['123456', '123 456', 'AB12-CD34-EF56', 'ab12 cd34 ef56'])('accepts %s', (value) => {
    expect(anyCode.safeParse(value).success).toBe(true);
  });

  it.each(['', '12345', 'hello'])('refuses %j', (value) => {
    expect(anyCode.safeParse(value).success).toBe(false);
  });

  it('is sent under the name of its kind', () => {
    expect(secondFactor('123 456')).toEqual({ code: '123456' });
    expect(secondFactor('ab12-cd34-ef56')).toEqual({ recoveryCode: 'ab12-cd34-ef56' });
    expect(secondFactor(undefined)).toEqual({});
  });
});
