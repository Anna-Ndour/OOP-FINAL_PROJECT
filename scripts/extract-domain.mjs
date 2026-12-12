// One-off utility: extracts the original OOP classes from the group's reference
// document (code_sequence.md, the superset of code_class.md) into src/.
// The source markdown is never modified.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = process.cwd();
const source = readFileSync(join(root, 'code_sequence.md'), 'utf8');
const pattern = /^## \d+\. (src\/[^\s`]+)\s*\n\s*```ts\n([\s\S]*?)\n```/gm;
let match;
let count = 0;
while ((match = pattern.exec(source)) !== null) {
  const target = join(root, match[1]);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, match[2].replace(/\r\n/g, '\n') + '\n', 'utf8');
  console.log('extracted', match[1]);
  count++;
}
console.log('Total classes extracted:', count);
