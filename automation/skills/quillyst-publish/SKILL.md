---
name: quillyst-publish
description: >-
  Commits and pushes a Quillyst article to main, verifies the live URL, and
  writes the publish log. Use only after quality-gates pass (or to log a
  skipped/failed run).
---

# Quillyst publish

## Publish an article

1. Update the cluster map: in `automation/clusters.md`, add the new path under its cluster (as the
   **Pillar** line if it is the pillar, else under Cluster posts) and remove the gap it filled.
   If the cluster's pillar article has a natural spot, add one contextual link to the new post there.
   If the topic came from the queue (`queueId` is set), run
   `pnpm topic:mark <queueId> --status used --slug <slug>`.
2. Stage the new article file, its cover under `src/assets/blog/<slug>.*`, `automation/clusters.md`,
   `automation/topic-queue.json` (when step 1 marked a topic) and the pillar link edit (nothing
   unrelated).
3. Commit: `Publish: <title>`
4. `git push origin main` (if rejected: `git pull --rebase` then push). Cloudflare deploys `main`.
5. Live check every minute up to 10 minutes:
   `curl -s -o /dev/null -w "%{http_code}" https://quillyst.com/<category>/<slug>`
   Record `yes` if `200`, else `no`.
6. Log:

```sh
pnpm log:publish add --run <morning|evening> --status published \
  --title "<title>" --slug <slug> --category <category> \
  --words <n> --sources <n> --live <yes|no>
```

7. Commit log files only: `Log: <YYYY-MM-DD> <run>: published` and push.

## No article this run

```sh
pnpm log:publish add --run <run> --status <failed|skipped|error> --note "<what happened>"
```

Commit/push logs: `Log: <YYYY-MM-DD> <run>: <status>`

## Report

Short summary: run, title, category, cluster (and whether it is the pillar), live URL, word count,
main sources, dropped topics + why. End with two short, genuinely helpful community post drafts
(one for Dev.to or Reddit, one for X or LinkedIn) for the owner to post manually; never post
anything yourself.

## Do not

- Force-push
- Enable unrelated files in the article commit
- Claim success without a fresh live check or honest `--live no`
