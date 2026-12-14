// Keeps the issue "Waiting for release" up to date: what is on main and not in the newest release (#454). Run by
// .github/workflows/waiting-release.yml. It writes to that one issue only and never publishes or deploys anything.
//   GITHUB_REPOSITORY=owner/name node tools/waiting_release.mjs --dry-run    prints what it would do (needs no token)
import { pathToFileURL } from 'node:url';
import { client } from './usage/github.mjs';

export const LABEL = 'waiting-for-release', TITLE = 'Waiting for release', MAX_LISTED = 50;
export const MARKER = '<!-- waiting-for-release -->';
export const REMINDER = '<!-- waiting-for-release reminder -->';
const BOT = 'github-actions[bot]', WEEK = 7 * 864e5;

/** A title as plain text inside a markdown link: no markdown, HTML, mention or reference to another issue. */
export const plain = (s) => String(s ?? '').slice(0, 120).replace(/\p{C}/gu, ' ').trim()
  .replace(/[!-/:-@[-`{-~]/g, '\\$&').replace(/[@#]/g, '$&&#8203;');
const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const changes = (n) => `${n} change${n === 1 ? '' : 's'}`;
const guide = (repo) => `[Publishing a release](https://github.com/${repo}/blob/main/docs/DEVELOPMENT_PROCESS.md#publishing-a-release)`;

/** The newest release that went live: not a draft or pre-release, and with a version tag (deploy.yml ignores others). */
export const newestRelease = (releases) => releases.filter((r) => !r.draft && !r.prerelease && r.tag_name.startsWith('v'))
  .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))[0] || null;

/** What was merged, oldest first, from the commits GitHub lists (oldest first). `live`: pull requests already released. */
export function waitingFrom(commits, live = []) {
  const bySha = new Map(commits.map((c) => [c.sha, c]));
  const merged = [];
  // only main's own line: a merge commit counts once, without the commits of its branch
  for (let c = commits.at(-1); c; c = bySha.get(c.parents[0]?.sha)) {
    const [subject, ...rest] = c.commit.message.split('\n');
    const merge = subject.match(/^Merge (?:pull request )?#(\d+)/), squash = subject.match(/ \(#(\d+)\)$/);
    merged.unshift({
      title: (merge && rest.find((l) => l.trim())) || (squash ? subject.slice(0, squash.index) : subject),
      pr: Number((merge || squash)?.[1]) || null, url: c.html_url, date: c.commit.committer.date, library: c.author?.login === 'dependabot[bot]',
    });
  }
  return merged.filter((m) => !live.includes(m.pr));
}

const oldestOf = (waiting) => waiting.map((w) => w.date).sort((a, b) => Date.parse(a) - Date.parse(b))[0];

export function bodyOf(repo, release, waiting) {
  const foot = `How to release: ${guide(repo)}. This text is kept up to date by itself; dates are in UTC.\n\n${MARKER}`;
  if (!release) return `No release has been published yet, so there is nothing to compare with.\n\n${foot}`;
  const live = `**Newest release:** [${plain(release.tag_name)}: ${plain(release.name || release.tag_name)}](${release.html_url}), live since ${day(release.published_at)}.`;
  if (!waiting.length) return `${live}\n\nNothing is waiting: everything on \`main\` is in that release.\n\n${foot}`;
  const own = waiting.filter((w) => !w.library), libraries = waiting.length - own.length;
  const lines = own.slice(0, MAX_LISTED).map((w) => `- [${plain(w.title) || 'Untitled'}](${w.pr ? `https://github.com/${repo}/pull/${w.pr}` : w.url}), merged ${day(w.date)}`);
  if (own.length > MAX_LISTED) lines.push(`- and ${own.length - MAX_LISTED} newer ones`);
  if (libraries) lines.push(`- Library updates (Dependabot): ${libraries}`);
  return `${live}\n\n**${changes(waiting.length)} on the test site, not live yet.** The oldest has waited since ${day(oldestOf(waiting))}.\n\n${lines.join('\n')}\n\n${foot}`;
}

/** The weekly reminder, or null: only when something has waited over 7 days and no own reminder is younger than that. */
export function reminderFor(repo, waiting, comments, now) {
  if (!waiting.length || now - Date.parse(oldestOf(waiting)) <= WEEK) return null;
  if (comments.some((c) => c.user?.login === BOT && c.body.includes(REMINDER) && now - Date.parse(c.created_at) < WEEK)) return null;
  return `@zdemanche @cjmcg10-lab ${changes(waiting.length)} waiting for a release, the oldest since ${day(oldestOf(waiting))}. How to release: ${guide(repo)}.\n\n${REMINDER}`;
}

async function all(gh, path, listOf = (r) => r) {
  const out = [];
  for (let page = 1; ; page++) {
    const part = listOf(await gh('GET', `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`));
    out.push(...part);
    if (part.length < 100) return out;
  }
}

/** Reads everything and decides; writes nothing. */
export async function plan(gh, repo, now = Date.now()) {
  const release = newestRelease(await all(gh, '/releases'));
  let waiting = [];
  if (release) {
    let compared;
    const commits = await all(gh, `/compare/${encodeURIComponent(release.tag_name)}...main`, (r) => (compared = r).commits);
    // a release from its own branch (an urgent fix): its pull request, once merged, is live already
    const live = compared.behind_by ? (await gh('GET', `/commits/${compared.base_commit.sha}/pulls`)).map((p) => p.number) : [];
    waiting = waitingFrom(commits, live);
  }
  const body = bodyOf(repo, release, waiting);
  // also when closed: it is reopened, so there is only ever one. The label alone is not enough: someone can put it on
  // another issue of the workflow, which must not be overwritten.
  const issue = (await gh('GET', `/issues?creator=${encodeURIComponent(BOT)}&labels=${LABEL}&state=all&direction=asc`))
    .find((i) => !i.pull_request && (i.title === TITLE || i.body?.includes(MARKER))) || null;
  const comments = issue ? await all(gh, `/issues/${issue.number}/comments?since=${new Date(now - WEEK).toISOString()}`) : [];
  const action = !issue ? 'create' : issue.state !== 'open' || issue.title !== TITLE || issue.body !== body ? 'update' : 'none';
  return { action, number: issue?.number, body, reminder: reminderFor(repo, waiting, comments, now), waiting: waiting.length };
}

export async function apply(gh, p) {
  let { number } = p;
  if (p.action === 'create') {
    await gh('POST', '/labels', { name: LABEL, color: '1d76db', description: 'Merged but not live yet (tools/waiting_release.mjs)' });
    ({ number } = await gh('POST', '/issues', { title: TITLE, body: p.body, labels: [LABEL] }));
  } else if (p.action === 'update') await gh('PATCH', `/issues/${number}`, { title: TITLE, body: p.body, state: 'open' });
  if (p.reminder) await gh('POST', `/issues/${number}/comments`, { body: p.reminder });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const repo = process.env.GITHUB_REPOSITORY, dry = process.argv.includes('--dry-run');
  const gh = client({ token: process.env.GITHUB_TOKEN, repo });
  const p = await plan(gh, repo);
  if (dry) console.log(`${p.body}\n\n--- dry run, nothing written ---\nIssue: ${p.action}\nComment: ${p.reminder || 'none'}`);
  else {
    await apply(gh, p);
    console.log(`${p.waiting} waiting; issue: ${p.action}; reminder: ${p.reminder ? 'sent' : 'none'}`);
  }
}
