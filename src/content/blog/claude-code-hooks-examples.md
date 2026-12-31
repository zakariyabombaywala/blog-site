---
title: 'Claude Code Hooks Examples for an Astro or Web Project'
description: 'Three copy-paste Claude Code hooks for a web repo: format with Prettier after every edit, block writes to secrets and lockfiles, and run astro check before Claude stops.'
metaTitle: 'Claude Code Hooks Examples for a Web Project'
metaDescription: 'Claude Code hooks examples to copy: Prettier after edits, a PreToolUse guard for .env and lockfiles, and an astro check Stop hook. Exit codes explained.'
primaryKeyword: 'claude code hooks examples'
pubDate: 2026-12-31
category: ai
tags: [Claude Code, Hooks, Astro, AI Coding Assistants, Automation]
cover: ../../assets/blog/claude-code-hooks-examples.jpg
coverAlt: 'Two developers sitting at a laptop, one pointing at lines of code on the screen while the other types, representing reviewing automated checks on AI-written code'
---

These Claude Code hooks examples cover the three jobs most web projects need: format every file Claude edits, stop it from touching files it shouldn't, and refuse to let it finish while the type check is red. Each one is a few lines of JSON in `.claude/settings.json`, plus a short shell script for the guard and the check.

The point of a hook is that it doesn't depend on the model remembering. A line in `AGENTS.md` is a request. A hook is a program that runs every time, which is why [the pillar guide on using AI coding assistants](/ai/ai-coding-assistants-web-project-guide) tells you to move any rule that can't have exceptions out of prose and into a check.

## What are Claude Code hooks?

Claude Code hooks are shell commands that Claude Code runs automatically at fixed points in its lifecycle, such as before a tool call, after a file edit, or when Claude finishes its turn. Your script receives the event as JSON on stdin and answers with an exit code. Exit 0 means no objection, and exit 2 blocks or pushes back, depending on the event.

That last clause matters more than it looks, so here is the whole picture before any config.

![A three-row summary of what exit code 2 does: PreToolUse blocks the call, PostToolUse cannot undo the edit but Claude sees the message, Stop keeps Claude working](../../assets/blog/claude-code-hooks-examples-exit-2-by-event.svg)

According to the [hooks reference](https://code.claude.com/docs/en/hooks), a `PostToolUse` hook can't block anything because the tool has already run; exit 2 there only shows your stderr to Claude. A `Stop` hook is the opposite: exit 2 prevents Claude from stopping and the conversation continues. Mixing these up is the most common reason a hook "does nothing".

## Claude Code hooks examples: where they live and how they're shaped

Hooks go in a settings file. `.claude/settings.json` is for the project and can be committed, so the whole team gets the same guardrails. `~/.claude/settings.json` applies to every project on your machine, and `.claude/settings.local.json` is for your own project-level tweaks. Type `/hooks` inside a session to see which hooks Claude Code actually loaded.

Every hook has the same shape: an event name, a `matcher` that filters which tool or situation it applies to, and a list of handlers. When several hooks match one event they run in parallel, and a command hook times out after 600 seconds by default.

The scripts below read stdin with `jq`, the same way Anthropic's own examples do, so install it first (`apt-get install jq` or `brew install jq`). The input for a tool event includes `tool_name` and `tool_input`; for `Edit` and `Write` the path you want is `tool_input.file_path`.

## Example 1: run Prettier after every edit

This is the smallest useful hook and it comes straight from the [official hooks guide](https://code.claude.com/docs/en/hooks-guide). It fires after `Edit` or `Write` and formats whatever file was just changed.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \"$f\""
          }
        ]
      }
    ]
  }
}
```

`--ignore-unknown` keeps Prettier from failing on file types it has no parser for. For `.astro` files you still need `prettier-plugin-astro` in your Prettier config, because Prettier doesn't understand Astro syntax on its own; the hook just calls whatever your project already uses.

Know what this doesn't cover. The matcher only sees Claude's `Edit` and `Write` tools. If Claude rewrites a file through a shell command such as `sed -i`, the hook never fires. The docs point to a `FileChanged` hook for files that must be reformatted however they change.

## Example 2: block edits to secrets and lockfiles

A `PreToolUse` hook runs before the call, so it can say no. Save this as `.claude/hooks/protect-files.sh`. If `jq` can't parse the input, the script exits 2 rather than letting the call through. It's adapted from the guide's protected-files example, with a lockfile and Astro's content config added to the list.

```bash
#!/bin/bash
INPUT=$(cat)

FILE_PATH=$(echo "$INPUT" | jq -er '.tool_input.file_path // ""') \
  || { echo "Blocked: can't read hook input" >&2; exit 2; }

FILE_PATH="${FILE_PATH//\\//}"

for pattern in ".env" "pnpm-lock.yaml" ".git/" "src/content.config"; do
  if [[ "$FILE_PATH" == *"$pattern"* ]]; then
    echo "Blocked: $FILE_PATH matches protected pattern '$pattern'" >&2
    exit 2
  fi
done

exit 0
```

Make it executable with `chmod +x .claude/hooks/protect-files.sh`, then register it:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh"
          }
        ]
      }
    ]
  }
}
```

Whatever you write to stderr goes back to Claude as the reason, so it will usually adjust and move on instead of retrying. Pipe a fake event into the script to test it without starting a session: `echo '{"tool_input":{"file_path":"/repo/.env.local"}}' | .claude/hooks/protect-files.sh` prints the "Blocked" line and exits with status 2, while a path like `src/pages/index.astro` exits 0.

Two honest limits. The `.env` pattern is a substring match, so it will also catch a file named `.environment`; tighten it if that bites you. And this protects only the two file tools. The guide says plainly that Claude can still change `.env` with shell commands, and suggests `Edit` deny rules under `permissions.deny` plus the sandbox for a stronger fence. Treat the hook as a seatbelt, not a vault.

## Example 3: run astro check before Claude stops

The `Stop` hook is where a hook pays for itself on a typed project. It runs when Claude thinks it's done, so you can make "done" mean "the checker is green".

```bash
#!/bin/bash
INPUT=$(cat)

if [ "$(echo "$INPUT" | jq -r '.stop_hook_active')" = "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR" || exit 0

if ! OUTPUT=$(pnpm check 2>&1); then
  echo "pnpm check failed. Fix these errors before you stop:" >&2
  echo "$OUTPUT" | tail -n 30 >&2
  exit 2
fi
exit 0
```

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/stop-check.sh"
          }
        ]
      }
    ]
  }
}
```

Here `pnpm check` runs [`astro check`](https://docs.astro.build/en/reference/cli-reference/#astro-check), the script set up in the pillar guide. The first block, which lets Claude stop when the hook has already pushed it back once, is not optional. Claude Code sets `stop_hook_active` to `true` when it is already continuing because of a stop hook, and the docs tell you to check it so you don't block on a condition that will never resolve. Without it, an error Claude can't fix makes Claude retry until Claude Code overrides the hook after eight consecutive blocks, according to the hooks guide's troubleshooting section.

Stop hooks don't have to use exit codes. Printing `{"decision": "block", "reason": "The tests still fail. Fix them before you stop."}` to stdout with exit 0 does the same thing and lets you write a longer message. Pick one style per hook; the docs warn against mixing them.

Keep the command fast. A full `pnpm build` on every turn will make the session feel stuck, and `astro check` on a large site isn't instant either. If it's slow, put `pnpm check` in the Stop hook and leave the build to CI.

## When a hook shouldn't fire on everything

Matchers cut hooks down by tool name. For `PreToolUse`, `PostToolUse` and a few other events there's also an `if` field that filters on arguments, using permission-rule syntax. This runs a policy script only for git commands:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "if": "Bash(git *)",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/check-git-policy.sh"
          }
        ]
      }
    ]
  }
}
```

The docs describe this filter as best-effort. If Claude Code can't split a shell command into its parts, it runs your hook anyway. Use it to save time, not to enforce policy. Real enforcement belongs in the permission system.

## FAQ

### How do I debug a Claude Code hook that isn't running?

Open `/hooks` in the session and confirm the hook is listed under the right event. Then run the script by hand with a hand-written JSON event on stdin, as in the example above, and check its exit code with `echo $?`. A script that isn't executable, or a `jq` that isn't installed, accounts for most silent failures.

### Can a hook use a Claude model instead of a shell script?

Yes. Besides command hooks there are `prompt` hooks, which send your prompt and the event data to a model for a decision, and `agent` hooks, which start a subagent that can read files and run commands. The docs mark agent hooks as experimental and recommend command hooks for production work.

### Should hooks go in project or user settings?

Put anything the team relies on, like formatting and file protection, in the committed `.claude/settings.json`. Keep personal extras, such as desktop notifications, in `~/.claude/settings.json` so they don't land on everyone else's machine.

## What to set up first

Add the Prettier hook today; it takes a minute and you'll see it work on the first edit. Add the protection script next, and test it by piping in a fake `.env` path before you trust it. Leave the Stop hook until `pnpm check` runs cleanly and quickly on a fresh clone, since a Stop hook on a flaky check just teaches you to disable it.

If your pipeline still needs the basics, [the AI category](/ai) collects the surrounding workflow guides, and [Astro islands in practice](/web-development/astro-islands-in-practice) covers the hydration mistakes that `astro check` can't catch for you.
