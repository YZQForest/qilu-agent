import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const release = path.join(root, '.vps-release');
const build = spawnSync(process.execPath, ['node_modules/vinext/dist/cli.js', 'build'], {
  cwd: root,
  env: { ...process.env, QILU_DEPLOY_TARGET: 'node' },
  stdio: 'inherit',
});
if (build.status !== 0) process.exit(build.status || 1);
rmSync(release, { recursive: true, force: true });
mkdirSync(release, { recursive: true });
for (const folder of ['dist', 'public']) {
  cpSync(path.join(root, folder), path.join(release, folder), { recursive: true });
}
// Vinext ships its runtime dependencies inside its own package. React and
// React DOM are the external SSR dependencies in this project's build.
for (const dependency of ['vinext', 'react', 'react-dom', 'scheduler']) {
  cpSync(
    path.join(root, 'node_modules', dependency),
    path.join(release, 'node_modules', dependency),
    {
      recursive: true,
      dereference: true,
    },
  );
}
for (const file of ['server.mjs', 'Dockerfile']) {
  cpSync(path.join(root, 'deploy/vps', file), path.join(release, file));
}
writeFileSync(
  path.join(release, 'package.json'),
  JSON.stringify({ name: 'qilu-vps-runtime', private: true, type: 'module' }),
);
const archive = path.join(root, 'qilu-vps-release.tar.gz');
const result = spawnSync(
  'tar',
  [...(process.platform === 'darwin' ? ['--no-xattrs'] : []), '-czf', archive, '-C', release, '.'],
  {
    stdio: 'inherit',
    env: { ...process.env, COPYFILE_DISABLE: '1' },
  },
);
if (result.status !== 0) process.exit(result.status || 1);
console.log(`VPS runtime archive: ${archive}`);
