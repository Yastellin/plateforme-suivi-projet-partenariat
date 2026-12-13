import { createRequire } from 'node:module';
import { expect, it } from 'vitest';
const require = createRequire(import.meta.url);
const { checks } = require('../../docs/audits/verify-typography-contrast.cjs') as {
  checks: { mode: string; foreground: string; background: string; ratio: number }[];
};
it.each(checks)('contraste texte normal >= 4.5:1 : $mode $foreground / $background', ({ ratio }) => {
  expect(ratio).toBeGreaterThanOrEqual(4.5);
});
