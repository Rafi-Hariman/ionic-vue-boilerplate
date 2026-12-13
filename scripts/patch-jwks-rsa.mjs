import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

// Vercel starts Node with --no-experimental-require-module. Keep jose 6,
// loading it asynchronously inside the already asynchronous key resolver.
// Remove this workaround when jwks-rsa ships the equivalent upstream fix.
const require = createRequire(import.meta.url);
const entry = require.resolve('jwks-rsa');
const original = "const jose = require('jose');";
const patches = [
  {
    path: 'utils.js',
    before: 'async function retrieveSigningKeys(jwks) {',
    after: "async function retrieveSigningKeys(jwks) {\n  const jose = await import('jose');",
  },
  {
    path: 'integrations/passport.js',
    before: 'return function secretProvider(req, rawJwtToken, cb) {\n    let decoded;\n    try {',
    after:
      "return async function secretProvider(req, rawJwtToken, cb) {\n    let decoded;\n    try {\n      const jose = await import('jose');",
  },
];
for (const patch of patches) {
  const file = join(dirname(entry), patch.path);
  const source = readFileSync(file, 'utf8');
  if (source.includes(original) && source.includes(patch.before)) {
    writeFileSync(file, source.replace(original + '\n', '').replace(patch.before, patch.after));
  } else if (!source.includes(patch.after) || source.includes(original)) {
    throw new Error('jwks-rsa changed: review the Vercel ESM compatibility patch before deploying.');
  }
}
console.log('jwks-rsa: asynchronous jose import verified.');
