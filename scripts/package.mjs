import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const demo = path.join(root, 'Demo');
const target = path.join(demo, 'VGenToolNya-Chrome');
const output = path.join(root, '.output', 'chrome-mv3');
const json = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const pkg = await json(path.join(root, 'package.json'));
const identity = await json(path.join(root, 'extension-identity.json'));
const expectedManifest = pkg.version.split('-')[0] + '.' + pkg.config.manifestBuild;

async function validateBuild(directory) {
  const manifest = await json(path.join(directory, 'manifest.json'));
  const build = await json(path.join(directory, 'build-info.json'));
  if (manifest.manifest_version !== 3 || manifest.version !== expectedManifest ||
      manifest.version_name !== pkg.version || manifest.key !== identity.key ||
      build.manifestVersion !== manifest.version || build.version !== manifest.version_name) {
    throw new Error('Build version or extension identity does not match the project: ' + directory);
  }
  const entries = [manifest.background?.service_worker, manifest.options_ui?.page,
    ...manifest.content_scripts.flatMap(script => script.js)];
  for (const entry of entries) {
    if (!(await fs.stat(path.join(directory, entry))).isFile()) throw new Error('Missing build file: ' + entry);
  }
  return build;
}

async function exists(file) {
  try { await fs.lstat(file); return true; }
  catch (error) { if (error.code !== 'ENOENT') throw error; return false; }
}

async function syncDemo(source) {
  await validateBuild(source);
  await fs.mkdir(demo, {recursive: true});
  if (await fs.realpath(demo) !== path.join(await fs.realpath(root), 'Demo')) {
    throw new Error('Demo must be inside the project');
  }
  const stage = await fs.mkdtemp(path.join(demo, '.VGenToolNya-Chrome-'));
  const prepared = path.join(stage, 'next');
  const previous = path.join(stage, 'previous');
  let preserveStage = false;
  try {
    await fs.cp(source, prepared, {recursive: true});
    const build = await validateBuild(prepared);
    const hadPrevious = await exists(target);
    if (hadPrevious) await fs.rename(target, previous);
    try {
      await fs.rename(prepared, target);
    } catch (error) {
      if (hadPrevious) {
        try { await fs.rename(previous, target); }
        catch (restoreError) {
          preserveStage = true;
          throw new AggregateError([error, restoreError], 'Previous Demo retained at ' + previous);
        }
      }
      throw error;
    }
    await fs.copyFile(path.join(target, 'build-info.json'), path.join(demo, 'BUILD_INFO.json'));
    console.log(`Demo: ${build.version} (Chrome Manifest ${build.manifestVersion})`);
  } finally {
    if (!preserveStage) await fs.rm(stage, {recursive: true, force: true});
  }
}

function run(command, args) {
  execFileSync(command, args, {cwd: root, stdio: 'inherit'});
}

async function release() {
  const valid = directory => validateBuild(directory).then(() => true, () => false);
  if (!await valid(target)) {
    if (await valid(output)) await syncDemo(output);
    else run(process.execPath, [process.env.npm_execpath, 'run', 'build:demo']);
  }
  await validateBuild(target);
  run('python', ['scripts/package-zip.py']);
}

const [command = 'sync', source] = process.argv.slice(2);
if (command === 'sync') await syncDemo(source ? path.resolve(root, source) : output);
else if (command === 'release') await release();
else throw new Error('Expected sync or release');
