# mimo-coder

A small, focused terminal coding assistant powered by [Xiaomi MiMo V2.5](https://mimo.xiaomi.com/).

```
$ mimo review src/auth.ts
$ mimo refactor src/old-handler.js
$ mimo test src/utils.py
$ mimo chat
```

It speaks the MiMo Open Platform's OpenAI-compatible API, so the same key works in Claude Code, Cursor, and similar tools.

## Why

Most "AI coding tools" are giant IDE plugins. Sometimes you just want a fast, scriptable thing in the terminal that:

- streams answers
- understands a single file at a time
- has opinionated commands for the things you actually do — review, explain, refactor, test
- doesn't lock you into a UI

`mimo-coder` is that thing.

## Install

Requires Node 18+.

```bash
git clone https://github.com/<your-user>/mimo-coder.git
cd mimo-coder
npm install
npm run build
npm link        # makes the `mimo` command available globally
```

Or run without installing globally:

```bash
npm run dev -- chat
```

## Configure

Get an API key from the [MiMo Open Platform](https://platform.xiaomimimo.com), then either export it or drop it in a `.env` file (see `.env.example`):

```bash
export MIMO_API_KEY=sk-...
# optional
export MIMO_BASE_URL=https://api.xiaomimimo.com/v1
export MIMO_MODEL=mimo-v2.5-pro
```

## Commands

### `mimo chat`

Interactive REPL. Streams tokens as they arrive, then re-renders the full answer as Markdown. Slash commands inside the REPL:

- `/reset` — clear conversation history
- `/system <prompt>` — replace the system prompt and reset history
- `/exit` — leave

### `mimo review <file>`

Reviews a single file. Output is structured into Summary / Issues / Suggestions, with file:line hints when available.

### `mimo explain <file>`

Walks through what a file does — purpose, key functions, data flow, and any non-obvious tricks.

### `mimo refactor <file>`

Returns a refactored version of the file in a single code block, followed by a bullet list of what changed and why. Behavior is preserved.

### `mimo test <file>`

Generates idiomatic unit tests in the file's language. Picks a sensible framework for you (Vitest for TS/JS, pytest for Python, etc).

### `mimo ask "<prompt>"`

One-shot question. Useful for piping into scripts:

```bash
mimo ask "Convert this curl command to Python requests:
curl -X POST https://api.example.com/v1/users -d '{\"name\":\"a\"}'"
```

## Flags

- `-m, --model <name>` — override the default model for any subcommand
- Per-command `-i, --instruction <text>` — extra context for `review`/`explain`/`refactor`/`test`

```bash
mimo review src/auth.ts -i "focus on the JWT verification path"
mimo test src/utils.py -i "use pytest with parametrize"
```

## Architecture

```
src/
  index.ts       commander entrypoint
  chat.ts        interactive REPL
  commands.ts    review / explain / refactor / test
  client.ts      thin wrapper around the OpenAI-compatible MiMo client
  config.ts      env + override resolution
  prompts.ts     system prompts per command
  render.ts      terminal markdown rendering + language detection
```

MiMo exposes an OpenAI-compatible Chat Completions endpoint, so we use the official `openai` SDK pointed at the MiMo base URL. That keeps the integration boring and easy to maintain.

## Roadmap

- [ ] `mimo diff <file>` — review the staged hunks instead of the whole file
- [ ] Multi-file mode (folder-level review)
- [ ] Tool calling for shell exec and file edits
- [ ] Image input via `mimo-v2.5-vl` for screenshot debugging

## License

MIT
