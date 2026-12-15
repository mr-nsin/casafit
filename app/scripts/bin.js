// Runs a tool from node_modules with the current Node, without `npx` or the .bin shims.
// Since the Node 26 update on Windows `npx` resolves the Expo and Jest launchers to the wrong folder
// ("Cannot find module ...\expo\bin\cli"), so the npm scripts call this instead.
//   node scripts/bin.js expo start --dev-client
//   node scripts/bin.js jest src/ui
//   node scripts/bin.js eslint .
//   node scripts/bin.js tsc --noEmit
const { spawnSync } = require('child_process');
const path = require('path');

const TOOLS = {
  expo: ['expo', 'bin/cli'],
  jest: ['jest', 'bin/jest.js'],
  eslint: ['eslint', 'bin/eslint.js'],
  tsc: ['typescript', 'bin/tsc'],
};

/** Absolute path of a tool's JavaScript entry point, found the way Node would import it. */
function entry(tool) {
  const spec = TOOLS[tool];
  if (!spec) throw new Error(`Unknown tool "${tool}". Known: ${Object.keys(TOOLS).join(', ')}`);
  const pkgJson = require.resolve(`${spec[0]}/package.json`, { paths: [process.cwd(), __dirname] });
  return path.join(path.dirname(pkgJson), spec[1]);
}

/** Runs a tool and returns its exit status. */
function run(tool, args, env) {
  const r = spawnSync(process.execPath, [entry(tool), ...args], { stdio: 'inherit', env: env ?? process.env });
  return r.status ?? 1;
}

module.exports = { entry, run };

if (require.main === module) {
  const [tool, ...args] = process.argv.slice(2);
  if (!tool) {
    console.error('usage: node scripts/bin.js <expo|jest|eslint|tsc> [args]');
    process.exit(2);
  }
  process.exit(run(tool, args));
}
