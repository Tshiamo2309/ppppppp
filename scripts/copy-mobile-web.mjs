import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const webDir = resolve(root, 'www');
const admin = process.argv.includes('--admin') || process.env.APP_TARGET === 'admin';

await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });

if (admin) {
  await cp(resolve(root, 'admin.html'), resolve(webDir, 'index.html'));
  await cp(resolve(root, 'assets'), resolve(webDir, 'assets'), { recursive: true });
  console.log('PowerPlay administration portal copied into www/ for Capacitor.');
} else {
  for (const file of ['index.html', 'home.html']) {
    await cp(resolve(root, file), resolve(webDir, file));
  }
  for (const folder of ['assets', 'grade-11', 'grade-12']) {
    await cp(resolve(root, folder), resolve(webDir, folder), { recursive: true });
  }
  console.log('PowerPlay learner portal copied into www/ for Capacitor.');
}
