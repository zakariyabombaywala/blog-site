---
name: quillyst-publish
description: >-
  Commits and pushes a Quillyst article to main, verifies the live URL, and
  writes the publish log. Use only after quality-gates pass (or to log a
  skipped/failed run).
---

# Quillyst publish

## Publish an article

1. Stage the new article file **and** its cover under `src/assets/blog/<slug>.*` (nothing unrelated).
2. Commit: `Publish: <title>`
3. `git push origin main` (if rejected: `git pull --rebase` then push). Cloudflare deploys `main`.
4. Live check every minute up to 10 minutes:
   `curl -s -o /dev/null -w "%{http_code}" https://quillyst.com/<category>/<slug>`
   Record `yes` if `200`, else `no`.
5. Log:

```sh
pnpm log:publish add --run <morning|evening> --status published \
  --title "<title>" --slug <slug> --category <category> \
  --words <n> --sources <n> --live <yes|no>
```

6. Commit log files only: `Log: <YYYY-MM-DD> <run>: published` and push.

## No article this run

```sh
pnpm log:publish add --run <run> --status <failed|skipped|error> --note "<what happened>"
```

Commit/push logs: `Log: <YYYY-MM-DD> <run>: <status>`

## Report

Short summary: run, title, category, live URL, word count, main sources, dropped topics + why.

## Do not

- Force-push
- Enable unrelated files in the article commit
- Claim success without a fresh live check or honest `--live no`
