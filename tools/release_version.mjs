// The version number of a run (#1029): what the phone apps are called, and the check that stops a mistyped release tag.
// The job "version" of deploy.yml, ios-beta.yml and android-beta.yml runs it before anything is built.
//   - started from a tag (a published release, or a hand run on one): the tag must be exactly v<number>.<number>.<number>
//   - started from a branch or a pull request: the highest version among the repository's tags
//   node tools/release_version.mjs    prints the version (run by hand: that of the newest tag)
import { appendFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const N = '(0|[1-9]\\d{0,5})';
const EXACT = new RegExp(`^v${N}\\.${N}\\.${N}$`);
// releases published before the check: v.1.3.0 and V1.2.3 count when looking for the newest, but are refused as a new tag
const OLD_SPELLINGS = new RegExp(`^v\\.?${N}\\.${N}\\.${N}$`, 'i');

const numbers = (tag, pattern) => tag.match(pattern)?.slice(1).map(Number);

/** The version in a release tag, or an error that says what to do. */
export function versionOfTag(tag) {
  const version = numbers(tag, EXACT);
  if (!version) {
    throw new Error(`The tag ${JSON.stringify(tag)} is not a version. It must be a small v and three numbers with dots between them, for example v1.4.0. `
      + 'Nothing was built or put live. Delete this release and its tag on GitHub, then publish it again with the right tag.');
  }
  return version.join('.');
}

/** The highest version among the tags, whatever their order or date; other tags are left out. */
export function newestVersion(tags) {
  const versions = tags.map((t) => numbers(t, OLD_SPELLINGS)).filter(Boolean)
    .sort((a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2]);
  if (!versions.length) throw new Error('No version tag (such as v1.4.0) was found, so the app version is not known.');
  return versions[0].join('.');
}

// asked of GitHub, because the checkout of a workflow run holds no tags
const remoteTags = () => execFileSync('git', ['ls-remote', '--tags', '--refs', 'origin'], { encoding: 'utf8' })
  .split('\n').filter(Boolean).map((line) => line.split('\trefs/tags/')[1]);

/** The version for a run started from `ref` (GITHUB_REF). */
export const versionFor = (ref, tags = remoteTags) => (ref.startsWith('refs/tags/') ? versionOfTag(ref.slice('refs/tags/'.length)) : newestVersion(tags()));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { GITHUB_REF = '', GITHUB_OUTPUT } = process.env;
  try {
    const version = versionFor(GITHUB_REF);
    console.log(`Version ${version} (${GITHUB_REF.startsWith('refs/tags/') ? 'from the release tag' : 'from the newest version tag'})`);
    if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `version=${version}\n`);
  } catch (e) {
    console.log(`::error title=No version::${e.message}`);
    process.exitCode = 1;
  }
}
