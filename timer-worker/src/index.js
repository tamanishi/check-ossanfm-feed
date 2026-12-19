// Timer for check-ossanfm-feed.
//
// GitHub Actions schedule can be delayed by hours, so the clock lives
// here instead: a Cron Trigger fires every minute on Friday
// 11:55-13:05 JST and dispatches the check-feed workflow, which does
// the actual work (feed check, D1 update, Parquet export, R2 upload).
//
// Requires the GITHUB_PAT secret: a fine-grained personal access token
// scoped to tamanishi/check-ossanfm-feed with Actions read/write.

export default {
  async scheduled(event, env, ctx) {
    const res = await fetch(
      "https://api.github.com/repos/tamanishi/check-ossanfm-feed/actions/workflows/check-feed.yml/dispatches",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.GITHUB_PAT}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "ossanfm-feed-timer",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ref: env.GITHUB_REF || "main",
          ...(env.DISPATCH_INPUTS
            ? { inputs: JSON.parse(env.DISPATCH_INPUTS) }
            : {}),
        }),
      }
    );
    if (!res.ok) {
      throw new Error(
        `workflow_dispatch failed: ${res.status} ${await res.text()}`
      );
    }
  },
};
