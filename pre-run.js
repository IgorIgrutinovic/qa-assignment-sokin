import fs from 'fs/promises';

for (const folder of ['playwright-report', 'test-results']) {
  await fs.rm(folder, { recursive: true, force: true });
  console.log(`Removed: ${folder}`);
}