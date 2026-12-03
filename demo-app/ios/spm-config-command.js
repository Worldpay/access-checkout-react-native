// Config command for `react-native spm` (setup-apple-spm) in the demo app.
//
// `generate-spm-autolinking-config` needs the RN CLI config to contain
// `project.ios.sourceDir`. The demo app builds with Swift Package Manager and has
// no Podfile, and CLI versions before 21 only report `project.ios` when a Podfile
// exists ("the only file that we can assume to exist on disk is Podfile"), so they
// return `project.ios = null` and `spm update` fails with:
//   "CLI config did not provide project.ios.sourceDir"
//
// This runs the real CLI config and, only when `project.ios` is missing, adds this
// folder as the iOS source dir. It is pinned in the Xcode project's
// `.spm-injected.json` (`configCommand`), so it is used by `spm update` and by the
// build-time sync without needing any environment variable. To (re)pin it:
//   npx react-native spm update --config-command '["node","ios/spm-config-command.js"]'
const { execSync } = require('child_process');
const path = require('path');

const iosDir = __dirname;
const projectRoot = path.dirname(iosDir);

const cfg = JSON.parse(
  execSync('npx react-native config', {
    cwd: projectRoot,
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
  }).toString()
);

cfg.project = cfg.project || {};
if (!cfg.project.ios || !cfg.project.ios.sourceDir) {
  cfg.project.ios = { sourceDir: iosDir };
}

process.stdout.write(JSON.stringify(cfg));
