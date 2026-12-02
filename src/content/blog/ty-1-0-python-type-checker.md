---
title: 'ty 1.0 Is Out: Should You Switch Your Python Type Checker?'
description: 'Astral has declared its Rust-based Python type checker stable. Here is what ty 1.0 does, how it compares with mypy and Pyright, and how to try it safely.'
metaTitle: 'ty 1.0 Python Type Checker: What Changed and How to Try It'
metaDescription: 'ty 1.0 is a stable, Rust-based Python type checker from Astral. See the benchmarks, the trade-offs against mypy and Pyright, and a safe way to adopt it.'
pubDate: 2026-12-02
category: technology
tags: [Python, Developer Tools, Type Checking, Open Source]
coverAlt: 'Technology illustration of a laptop and phone kept in sync through the cloud, for an article on the ty 1.0 Python type checker'
coverHue: 85
---

Astral released ty 1.0 on December 1, 2026, and called the Python type checker and language server stable and ready for production use. If your team runs mypy or Pyright today, you don't need to switch this week, but 1.0 is the point where trying ty in CI stops being an experiment.

## Key takeaways

- ty is a type checker and language server written in Rust, from the team behind Ruff and uv.
- Version 1.0 is the first stable release, after a public beta.
- Speed is the headline, but fewer wrong results is the bigger change since the beta.
- There is no plugin system, so projects that depend on mypy plugins need a closer look.
- The safest way in is to run ty beside your current checker and use its baseline feature to ignore old errors.

## What ty 1.0 actually is

ty checks Python type annotations without running your code, the same job as mypy and Pyright. It also ships as a language server, so editors can show errors, completions and hover information as you type. According to [Astral's ty 1.0 announcement](https://astral.sh/blog/ty-1.0), it is positioned as an alternative to mypy, Pyright and Pyrefly.

Two things changed with the 1.0 label. First, Astral says the release is ready for all users, not just early adopters. Second, the versioning rules are now clearer: patch releases are limited to bug fixes, while minor releases may add new type errors. That second point matters for CI. A minor upgrade can turn a green build red, so pin the version and upgrade on purpose.

## The numbers behind the release

Astral's own benchmarks, run on an M3 Max with no caching, show ty as the fastest checker on 16 of 18 ecosystem projects for cold command-line runs. Its geometric mean is 1.46x faster than Pyrefly and 3.56x faster than Zuban. For editor feedback after a change, ty was fastest on 14 of 17 projects.

These are vendor benchmarks, so treat them as a direction rather than a promise for your repository. The [ty documentation](https://docs.astral.sh/ty/) claims a 10x to 100x speedup over mypy and Pyright, measured by checking the home-assistant project without caching. Your result depends on project size, how much of it is annotated, and whether you already rely on mypy's incremental cache.

The more interesting number is correctness. Python has a public conformance suite that tests whether a checker follows the typing specification. Astral calls it an imperfect proxy for real-world behavior, and it is. Still, the shift is large:

| Checker    | False positives | False negatives |
| ---------- | --------------- | --------------- |
| ty at beta | 224             | 405             |
| ty 1.0     | 14              | 13              |
| mypy       | 190             | 109             |

False positives are errors on code that is actually fine. False negatives are real bugs that slip through. Both falling this far means ty 1.0 is much less noisy than the beta was. Note that these figures come from Astral's announcement, so they reflect the suite as Astral ran it.

## How ty differs from mypy and Pyright

Speed aside, ty makes some different design choices. They are worth knowing before you migrate, because they change what you see in your editor and CI logs. The [ty typing FAQ](https://docs.astral.sh/ty/reference/typing-faq/) lays out most of them.

### It is strict by default, but has no strict flag

ty has no `--strict` switch. It describes itself as reasonably strict out of the box and offers opt-in rules for more checking, such as strict generic narrowing and a warning for unsound returns. If you use mypy's `disallow_untyped_defs`, ty doesn't report missing annotations at all. The FAQ points to Ruff's `ANN` rules for that job instead.

### It infers more, and says so

For unannotated code, ty infers types where it can and falls back to an internal `Unknown` type where it can't. `Unknown` behaves like `Any`. Return type inference for unannotated functions is opt-in, which keeps results predictable on older codebases.

### It has first-class intersection types

ty supports intersection types, which let it describe a value that is two types at once. Narrowing with `isinstance` can produce them. That is more precise than what many checkers do, though it can produce unfamiliar-looking types in error messages.

### It has no plugin system

This is the biggest practical limit. ty has no plugins and no plans for them. It builds in support for Pydantic, Django, attrs and pytest instead. If your project leans on a mypy plugin for a different library, check the gap before you commit.

## Editor support and day-to-day use

Installing the command-line tool is one line with uv: `uv tool install ty@latest`. You can also try it without installing anything by running `uvx ty check`, and there is a VS Code extension. The documentation lists PyCharm and Neovim among the supported editors too. Language server features include go to definition, completions, code actions, auto-import, inlay hints and hover help. The 1.0 notes add Go to Implementation, call and type hierarchies, and renaming files and packages.

Astral also added tools for existing, messy codebases. `ty check --fix` applies suggested fixes. `ty check --add-ignore` writes suppression comments for current errors. A diagnostic baseline, enabled with `--update-baseline`, lets CI flag only new errors, so legacy problems don't block you.

Script checking through uv is in preview. It lets ty read a script's inline dependency metadata so imports resolve. Treat it as something to test, not rely on.

## How much to trust the adoption story

Astral reports that ty's PyPI downloads grew from 1.7 million in October 2025 to 49.6 million in October 2026. It also says OpenAI uses ty as its default type checker and saw a median 24x speedup and a 73% drop in peak memory after migrating. Those are claims from the vendor's announcement, and they haven't been independently verified.

The same post gives a more sober figure. In a November audit of the 25,000 most-downloaded PyPI packages, 11.6% of repositories that use a type checker used ty. That puts it behind mypy and Pyright. Mature, popular, but not yet the default.

## Should you switch?

Here is a practical way to decide.

1. **Solo projects and new code:** try ty now. Fast feedback in the editor is the biggest win, and a small codebase has little to migrate.
2. **Teams on mypy with plugins:** wait, or run ty only in the editor while mypy stays in CI.
3. **Large legacy codebases:** run ty in a non-blocking CI job, generate a baseline, and look at the difference in findings for a few weeks.
4. **Projects built on Pydantic, Django, attrs or pytest:** these are the cases ty supports directly, so it is the easiest group to test.

Whatever you pick, pin the ty version in your lockfile. Because minor releases may add new errors, an unpinned upgrade can break a build you didn't touch. The same discipline applies to any tool in your pipeline, and Astral has also published guidance on securing Python projects with hash pins, lockfiles and dependency cooldowns. For more on why pinned, verifiable tooling matters, see our look at [post-quantum encryption and your site](/technology/post-quantum-encryption-explained). If you're shipping front-end tooling too, [shipping less JavaScript with Astro islands](/web-development/astro-islands-in-practice) covers a similar speed-first mindset, and our [technology](/technology) section tracks more developer tooling news.

## FAQ

### Is ty 1.0 a drop-in replacement for mypy?

No. The two disagree on some edge cases, and ty has no plugin system. Run both side by side first and compare results before you remove mypy.

### Does ty require uv?

No. You can install it with other tools, but Astral's documentation leads with uv, and the script-checking preview depends on it.

### Will ty 1.0 add new errors to my project later?

It can. Minor releases may add new type errors, while patch releases are limited to bug fixes. Pin the version and read release notes before upgrading.
