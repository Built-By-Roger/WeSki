// The spare Mac of the iPhone build (#1076): after a build job of ios-beta.yml that did not succeed, was there no Mac for it?
// Only then may the run build on the spare. A job that started may already have sent the app to TestFlight.
//   node tools/ios_mac.mjs <job>    needs GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_RUN_ID and GITHUB_RUN_ATTEMPT
import { appendFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { client } from './usage/github.mjs';

// An Intel Mac, because the arm64 ones (xcode-27, macos-26) run short together. It still builds the arm64 iPhone app.
// Before April 2027 this image must have the iOS 27 SDK, or the spare must go: Apple then refuses other uploads (#453).
// GitHub offers Xcode 27 on arm64 only (2026-12-30), and has said Intel Macs end with its macOS 15 image, in autumn 2027.
export const SPARE = 'macos-26-intel';

const waitedInVain = (job) => job.conclusion === 'cancelled' && !job.runner_id && !job.steps?.length;

/** What to do after this job. A hand cancel and a newer build taking its place leave the same job, so GitHub's own message decides. */
export function afterBuild(job, messages) {
  const [mac] = job.labels;
  if (!waitedInVain(job) || !messages.some((m) => /not acquired by runner/i.test(m))) {
    return { spare: '', line: `The job "${job.name}" did not stop for want of a Mac, so nothing is built again. Its own page says what happened.` };
  }
  if (mac !== SPARE) return { spare: SPARE, line: `::notice title=No free ${mac} Mac::GitHub had none, and nothing was built on it. The build goes on by itself on ${SPARE}.` };
  return { spare: '', failed: true, line: `::error title=No free Mac::GitHub had no free ${job.name === 'spare' ? 'Mac of either kind' : `${mac} Mac`}. Nothing was built and nothing went to TestFlight. Start "iPhone beta" again later.` };
}

const TRIES = 21, PAUSE = 10_000;   // over 3 minutes, inside the 5 the job has

/** What to do, once GitHub has closed the job's record and said why it ended. Never a guess: without a known reason this fails. */
export async function look(gh, { run, attempt, name, wait = sleep }) {
  for (let tries = 1; ; tries++) {
    const { jobs } = await gh('GET', `/actions/runs/${run}/attempts/${attempt}/jobs?per_page=100`);
    const job = jobs.find((j) => j.name === name);
    if (!job) throw new Error(`this run has no job "${name}"`);
    if (job.status === 'completed') {
      if (!waitedInVain(job)) return afterBuild(job, []);
      const messages = (await gh('GET', `/check-runs/${job.id}/annotations`)).map((a) => a.message);
      if (messages.some((m) => /not acquired by runner|cancel/i.test(m))) return afterBuild(job, messages);
    }
    if (tries === TRIES) throw new Error('no reason given after 3 minutes');
    await wait(PAUSE);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT, GITHUB_OUTPUT } = process.env;
  try {
    const { spare, failed, line } = await look(client({ token: GITHUB_TOKEN, repo: GITHUB_REPOSITORY }), { run: GITHUB_RUN_ID, attempt: GITHUB_RUN_ATTEMPT, name: process.argv[2] });
    console.log(line);
    if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `spare=${spare}\n`);
    if (failed) process.exitCode = 1;
  } catch (e) {
    console.log(`::error title=${process.argv[2] === 'spare' ? 'The spare Mac did not finish' : 'The spare Mac was not tried'}::GitHub did not say why the job "${process.argv[2]}" ended (${e.message}). If no Mac was free, start "iPhone beta" by hand on ${SPARE}.`);
    process.exitCode = 1;
  }
}
