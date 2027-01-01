// The spare Mac of the iPhone build (#1076). When GitHub had no Mac for the job "build" of ios-beta.yml, the same workflow is
// started again, once, on the spare. Never after a job that started: it may already have sent the app to TestFlight.
//   node tools/ios_mac.mjs          after "build": starts the spare run if there was no Mac
//   node tools/ios_mac.mjs again    in "build", when somebody runs it again: stops if a spare run already has this build
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { client } from './usage/github.mjs';

// An Intel Mac, because the arm64 ones (xcode-27, macos-26) run short together. It still builds the arm64 iPhone app.
// Before April 2027 this image must have the iOS 27 SDK, or the spare must go: Apple then refuses other uploads (#453).
// GitHub offers Xcode 27 on arm64 only (2026-12-30), and has said Intel Macs end with its macOS 15 image, in autumn 2027.
export const SPARE = 'macos-26-intel';

const WORKFLOW = '/actions/workflows/ios-beta.yml';
const waitedInVain = (job) => job.conclusion === 'cancelled' && !job.runner_id && !job.steps?.length;

/** What to do after this job. A hand cancel and a newer build taking its place leave the same job, so GitHub's own message decides. */
export function afterBuild(job, messages) {
  const [mac] = job.labels;
  if (!waitedInVain(job) || !messages.some((m) => /not acquired by runner/i.test(m))) {
    return { spare: false, line: 'The job "build" did not stop for want of a Mac, so no other build is started. Its own page says what happened.' };
  }
  if (mac !== SPARE) return { spare: true, mac };
  return { spare: false, failed: true, line: `::error title=No free Mac::GitHub had no free ${mac} Mac. Nothing was built and nothing went to TestFlight. Press "Re-run failed jobs" on this run later.` };
}

const TRIES = 21, PAUSE = 10_000;   // over 3 minutes, inside the 5 the job has

/** What to do, once GitHub has closed the job's record and said why it ended. Never a guess: without a known reason this fails. */
export async function look(gh, { run, attempt, wait = sleep }) {
  for (let tries = 1; ; tries++) {
    const { jobs } = await gh('GET', `/actions/runs/${run}/attempts/${attempt}/jobs?per_page=100`);
    const job = jobs.find((j) => j.name === 'build');
    if (!job) throw new Error('this run has no job "build"');
    if (job.status === 'completed') {
      if (!waitedInVain(job)) return afterBuild(job, []);
      const messages = (await gh('GET', `/check-runs/${job.id}/annotations`)).map((a) => a.message);
      if (messages.some((m) => /not acquired by runner|cancel/i.test(m))) return afterBuild(job, messages);
    }
    if (tries === TRIES) throw new Error('GitHub gave no reason after 3 minutes');
    await wait(PAUSE);
  }
}

/** The run on the spare Mac that this run started, whatever became of it. It is known by its name: "run-name" in ios-beta.yml. */
async function spareRun(gh, { run, sha }) {
  const { workflow_runs: runs } = await gh('GET', `${WORKFLOW}/runs?event=workflow_dispatch&head_sha=${sha}&per_page=100`);
  return runs.find((r) => r.display_title === `iPhone beta on the spare Mac, for run ${run}`);
}

/** Starts the workflow on the spare Mac for the same commit. `ref` is GITHUB_REF; a moved branch or tag is not built. */
async function startSpare(gh, { run, sha, ref, title }) {
  const name = ref.replace(/^refs\/(heads|tags)\//, '');
  const now = (await gh('GET', `/commits/${ref.replace(/^refs\//, '')}`)).sha;
  if (now !== sha) throw new Error(`${name} has moved to another commit since this run started`);
  return gh('POST', `${WORKFLOW}/dispatches`, { ref: name, inputs: { mac: SPARE, for_run: String(run), title: title || '' } });
}

async function main(again, env) {
  const gh = client({ token: env.GITHUB_TOKEN, repo: env.GITHUB_REPOSITORY });
  const of = { run: env.GITHUB_RUN_ID, attempt: env.GITHUB_RUN_ATTEMPT, sha: env.GITHUB_SHA, ref: env.GITHUB_REF, title: env.RELEASE_TITLE };
  if (again) {
    const other = await spareRun(gh, of);
    if (!other) return;
    console.log(`::error title=Already on the spare Mac::This build was handed to ${other.html_url}. Go on there. For one more build, start a new "iPhone beta" by hand.`);
    process.exitCode = 1;
    return;
  }
  const { spare, mac, failed, line } = await look(gh, of);
  if (failed) process.exitCode = 1;
  if (!spare) { console.log(line); return; }
  const other = await spareRun(gh, of);
  const started = other || await startSpare(gh, of);
  console.log(`::notice title=No free ${mac} Mac::GitHub had none, and nothing was built here. ${other ? 'The build was already handed to' : `It goes on by itself on ${SPARE}, in a run of its own:`} ${started?.html_url || 'see the list of "iPhone beta" runs'}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const again = process.argv[2] === 'again';
  await main(again, process.env).catch((e) => {
    console.log(again ? `::error title=Not built again::It is not known whether the spare Mac has this build (${e.message}). Try again later.`
      : `::error title=The spare Mac was not started::${e.message}. If no Mac was free and the list of "iPhone beta" runs shows none on the spare Mac, start one by hand on ${SPARE}.`);
    process.exitCode = 1;
  });
}
