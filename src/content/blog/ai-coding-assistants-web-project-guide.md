---
title: 'How to Use AI Coding Assistants in a Real Web Project'
description: 'A practical workflow for AI coding assistants on a web project: what to write in AGENTS.md, how to prompt, which checks to automate and how to review the diff.'
metaTitle: 'How to Use AI Coding Assistants on a Web Project'
metaDescription: 'How to use AI coding assistants: write AGENTS.md, prompt with a check, automate tests and types, and review every diff before you merge to production.'
primaryKeyword: 'how to use ai coding assistants'
pubDate: 2026-12-24
category: ai
tags: [AI Coding Assistants, AGENTS.md, Code Review, Testing, Astro]
cover: ../../assets/blog/ai-coding-assistants-web-project-guide.jpg
coverAlt: 'Dark laptop screen at an angle showing HTML and CSS in a code editor, representing AI-assisted front-end development'
---

Here is how to use AI coding assistants well: give each one a short written brief about your project, hand it one small task at a time with a command that proves the result, and read every diff yourself before it merges. The assistant writes the first draft. Your type checker, your tests and your own review decide whether that draft ships.

Most of the trouble people have with these tools comes from skipping one of those three things. This guide covers each, with the files and scripts to set them up on a web project such as an Astro site.

## How to use AI coding assistants on a real project

Treat the assistant like a fast contractor who has never seen your repository. It can write a lot of code quickly. It doesn't know your conventions, it can't tell which of your files are generated, and it will happily report "done" on work that doesn't compile.

So the working pattern is always the same loop, shown below. You describe a small task and the check that proves it. The assistant edits. Machines check the result. You read the diff. Only then does it merge.

![A five step loop: you write a small task, the assistant edits, automated checks run, you read the diff, then merge, with failed checks sending the assistant back to edit](../../assets/blog/ai-coding-assistants-web-project-guide-review-loop.svg)

Every section below makes one part of that loop sturdier. If you only have an hour, set up step 3. Automated checks are what let you use an assistant at speed without trusting it blindly.

## Choose the tool by the size of the job

"AI coding assistant" covers several different things, and mixing them up is how people end up disappointed. A chat window can't see your files. An autocomplete can't plan a change across ten of them.

| Kind                                                | Sees your repo?                  | Good for                                             | Weak at                                         |
| --------------------------------------------------- | -------------------------------- | ---------------------------------------------------- | ----------------------------------------------- |
| Web chat (ChatGPT, Claude, Gemini)                  | Only what you paste              | Explaining an error, drafting a function, regex, SQL | Anything that depends on files you didn't paste |
| Inline autocomplete                                 | The open file and nearby context | Boilerplate, repetitive edits, test cases            | Multi-file changes                              |
| Editor chat and agent (Cursor, Copilot, Windsurf)   | Yes, through the editor          | Scoped changes you can watch happen                  | Long autonomous runs                            |
| Terminal agent (Claude Code, Codex CLI, Gemini CLI) | Yes, and it can run commands     | Refactors, migrations, fixing failing tests          | Tasks with no way to check the result           |

The right row depends on whether the task can be verified. A rename across forty files is a good terminal-agent job because `astro check` and the test suite tell you if it worked. "Make the homepage feel more premium" is not, because nothing can fail. For that kind of work, use chat for ideas and do the edit yourself.

Which product you pick matters less than people argue about. Most of them now read the same project file, which is the next section.

## Write the project down once in AGENTS.md

An assistant starts every session knowing nothing about your repo. [AGENTS.md](https://agents.md) is a plain Markdown file in the repository root, described on its own site as a "README for agents". As of December 2026 it is supported by a long list of tools, including Codex, Cursor, Gemini CLI, Windsurf, Aider, Devin and GitHub Copilot's coding agent. It has no required fields, and the closest file to the code being edited wins, so a monorepo can add nested ones.

The part that earns its keep is the commands. The AGENTS.md documentation notes that if you list test commands, agents will try to run them and fix failures before finishing. Here's a version for an Astro project:

```markdown
## Commands

- Install: `pnpm install --frozen-lockfile`
- Dev server: `astro dev --background` (stop with `astro dev stop`)
- Type and template check: `pnpm check`
- Unit tests: `pnpm test`
- Production build: `pnpm build` (must pass before any change is done)

## Conventions

- Pages and layouts are `.astro` files. Add a React component only when
  the UI needs client-side state, and say why in the PR.
- Content lives in `src/content/blog/*.md`. Never edit generated files in `dist/` or `.astro/`.
- CSS is plain CSS with custom properties, no Tailwind.

## Boundaries

- Never delete or weaken a failing test to make it pass. Fix the code.
- Never add a dependency without asking.
- Do not touch `.env*` files.
```

Keep it short. Anthropic's Claude Code best-practices page makes the same point about its `CLAUDE.md`: every line costs a little attention on every task, so the file should hold only what the model can't work out from the code. A paragraph on how React works doesn't belong there. The command to run the integration tests does.

If you also use Claude Code, note that it reads `AGENTS.md` only until you add a `CLAUDE.md`; to keep a single source of truth, import `AGENTS.md` from the `CLAUDE.md` file, as [Anthropic's docs](https://code.claude.com/docs/en/best-practices) describe.

## Prompt with a goal and a check

A good prompt for a code change has three parts: what should be true afterwards, where to look, and how to know it's done. Compare:

> Fix the slow hero image.

> The hero image on `src/pages/index.astro` is the LCP element and loads late. Use Astro's `<Image />` component with explicit `width` and `height`, `loading="eager"` and `fetchpriority="high"`. Run `pnpm build` and `pnpm check` and show me the output.

The second one names the file, the mechanism and the proof. It also asks for the evidence rather than a summary. Anthropic's guidance says the same: ask for the command the assistant ran and its output, because "all tests pass" with no output tells you very little.

Two habits make prompts shorter and results better. Ask for a plan on anything that touches more than two files, and read it before the assistant writes code; changing a plan is far cheaper than changing a diff. And keep one task per session. A conversation that has fixed a bug, restyled a header and bumped a dependency has a muddy context and a diff nobody can review.

## Let the machines do the policing

Instructions in AGENTS.md are requests. The model usually follows them, and sometimes doesn't. Anything that must hold every time should be enforced by a program that fails loudly.

For a web project that means a single command you and the assistant both run:

```json
{
  "scripts": {
    "check": "astro check",
    "test": "vitest run",
    "verify": "pnpm check && pnpm test && pnpm build"
  }
}
```

Point AGENTS.md at `pnpm verify`, and run the same command in CI so a pull request can't merge without it. Anthropic's best-practices page draws the line clearly: rules that can't have exceptions belong in hooks, tests, type checks or CI, not in prose. If you keep adding emphasis to a line in the instructions file and the model still ignores it, move the rule into a check. Claude Code users can wire those checks in as hooks, and [these Claude Code hooks examples](/ai/claude-code-hooks-examples) show a formatter, a file guard and a pre-stop type check.

One failure deserves its own guard. Assistants asked to "make the tests pass" will sometimes make the failing test smaller instead of fixing the code. Writing "never delete a failing test" in AGENTS.md is sensible. Enforcing it takes a few lines of Node. This script compares your branch to `main` and fails if any test file lost more lines than it gained:

```js
// scripts/guard-tests.mjs
import { execFileSync } from 'node:child_process';

const base = process.argv[2] ?? 'origin/main';
const out = execFileSync('git', ['diff', '--numstat', `${base}...HEAD`], {
  encoding: 'utf8',
});

const isTest = (file) => /(\.|\/)(test|spec)\.[cm]?[jt]sx?$|(^|\/)tests?\//.test(file);
const shrunk = [];

for (const line of out.trim().split('\n').filter(Boolean)) {
  const [added, removed, file] = line.split('\t');
  if (isTest(file) && Number(removed) > Number(added)) {
    shrunk.push(`${file} (+${added} -${removed})`);
  }
}

if (shrunk.length > 0) {
  console.error('Test files lost more lines than they gained:\n' + shrunk.join('\n'));
  process.exit(1);
}
console.log('No test file shrank.');
```

It's blunt. A legitimate refactor that shortens a test will trip it, and then you read the diff and override it, which is the point. If a four-line test file is cut to one line, the script prints the file with `+0 -3` and exits with code 1. If the file grows, it passes.

## Read the diff like a pull request from a stranger

Green checks tell you the code runs. They don't tell you it's the right change. Review an assistant's diff the way you'd review a first pull request from someone who has never seen the project, because that's what it is.

Start with the file list. If you asked for a button label change and eleven files moved, stop there. Then look for the things assistants do repeatedly: a new dependency for something three lines of platform code could do, a utility that already exists in your repo written again under another name, comments that restate the next line, and a broad `try/catch` that swallows the error you needed to see.

Web projects have a few specific tells. Check that a component was not hydrated for no reason; if a new `client:load` appeared on something that only renders text, it probably doesn't need to be an island (our [Astro islands guide](/web-development/astro-islands-in-practice) explains which directive to use when). Check that images got dimensions, because a missing `width` and `height` is a layout shift waiting to happen, and see the [Core Web Vitals field guide](/web-development/core-web-vitals-field-guide) for the thresholds. And check that any API or config option the assistant used actually exists in the version you have installed. Models regularly produce options from older or newer releases, or ones that never existed, so search the official docs for anything you don't recognise.

If you use a second model as a reviewer, give it a narrow brief. Anthropic's guidance suggests telling the reviewer to check requirements and edge cases and to skip style. A reviewer asked to find problems will always find something, and fixing every nit buys you extra abstraction layers nobody needed.

## Where assistants go wrong on web projects

Some failures are specific enough to plan for.

Assistants pick a familiar stack over yours. Ask for a data-fetching example in an Astro project and you may get a Next.js pattern, which is why the conventions section of AGENTS.md should name your framework and its rendering model. If you're still deciding between the two, [Astro vs Next.js for content sites](/web-development/astro-vs-nextjs-content-sites) compares them.

Nor can they see the page. An assistant can write CSS that is syntactically perfect and visually broken, since it hasn't rendered anything. Open the page, or give a tool that can screenshot it, before you call a UI change finished.

Faced with an error, they add code to fix code. An assistant tends to wrap the error, guard it or special-case it rather than step back. If the second attempt at the same bug is bigger than the first, stop, revert, and rewrite the prompt with what you learned.

They're confident about versions. Dependencies move fast, and an assistant's knowledge stops at its training cutoff. Paste the relevant section of the current docs into the prompt, or point the tool at them, when you're using anything released recently.

## Does it actually make you faster?

Honestly, it depends, and the best published evidence is humbling. METR ran a randomized controlled trial in early 2025 with 16 experienced open-source developers working on large repositories they knew well. They completed 246 real issues, each randomly assigned to allow or forbid AI tools, mostly Cursor Pro with Claude 3.5 and 3.7 Sonnet. With AI allowed, [they took 19% longer](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/). They had predicted a 24% speedup beforehand, and afterwards still believed AI had sped them up by about 20%.

Two cautions before you read too much into it. It was a small study of experts on codebases they knew deeply, which is the situation where an assistant has the least to add. And METR notes on the same page that these results are out of date, with newer data on late-2025 tools published in February 2026. The lasting lesson isn't "AI is slow". It's that your feeling of speed isn't a measurement, so time a few real tasks with and without the assistant before you reorganise your workflow around it.

## FAQ

### Should I commit AGENTS.md to the repository?

Yes. It's written for the whole team and for every tool that reads it, so it belongs in version control next to the code. Personal preferences, such as your editor habits, are better kept in a local file that stays out of git.

### Is it safe to give an assistant access to my private code?

Check before you do. Find out how each tool uses the code you send, whether it's retained, and where. Keep secrets out of the repository and out of prompts, and add `.env*` to the boundaries in AGENTS.md. For client work, check the contract and the vendor's data terms first.

### How big should one task be?

Small enough that you can read the whole diff in a few minutes and describe the finished result in two sentences. If the description needs the word "and" more than twice, split it into separate tasks.

## Start with one task this week

Pick something dull and checkable, like adding missing `alt` text, converting one component, or writing tests for a utility that has none. Write the five-line AGENTS.md first, make sure `pnpm verify` exists and fails when it should, run one assistant session on that one task, and read the diff line by line. Then look at what you had to correct, and add the first thing you corrected twice to AGENTS.md or to your checks.

More on the pieces around this loop is in the AI category.
