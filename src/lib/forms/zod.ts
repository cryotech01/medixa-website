import { z } from 'zod';

// Without this, Zod tries `eval` to run faster, which our Content-Security-Policy blocks and reports. Import `z` from
// here, never from 'zod' (ESLint checks it), so that no schema is made before this ran.
z.config({ jitless: true });

export { z };
