#!/usr/bin/env node
/**
 * mimo-coder — terminal coding assistant powered by Xiaomi MiMo V2.5.
 *
 * Subcommands:
 *   chat                       interactive REPL
 *   review <file>              critique a source file
 *   explain <file>             walk through what a file does
 *   refactor <file>            propose a cleaner version
 *   test <file>                generate unit tests
 *   ask "<prompt>"             one-shot question
 */
import chalk from 'chalk';
import { Command } from 'commander';
import { MimoClient, type ChatMessage } from './client.js';
import { runChat } from './chat.js';
import { runExplain, runRefactor, runReview, runTest } from './commands.js';
import { chatSystem } from './prompts.js';
import { renderMarkdown } from './render.js';

const program = new Command();

program
  .name('mimo')
  .description('Terminal coding assistant powered by Xiaomi MiMo V2.5')
  .version('0.1.0')
  .option('-m, --model <name>', 'override the default model');

program
  .command('chat')
  .description('Start an interactive chat session')
  .option('-s, --system <prompt>', 'override the system prompt')
  .action(async (cmdOpts) => {
    const opts = program.opts();
    await runChat({ model: opts.model, systemPrompt: cmdOpts.system });
  });

program
  .command('review <file>')
  .description('Get a code review for the given file')
  .option('-i, --instruction <text>', 'extra context for the reviewer')
  .action(async (file, cmdOpts) => {
    const opts = program.opts();
    await runReview({ file, model: opts.model, instruction: cmdOpts.instruction });
  });

program
  .command('explain <file>')
  .description('Explain what a file does')
  .option('-i, --instruction <text>', 'extra context for the explanation')
  .action(async (file, cmdOpts) => {
    const opts = program.opts();
    await runExplain({ file, model: opts.model, instruction: cmdOpts.instruction });
  });

program
  .command('refactor <file>')
  .description('Suggest a refactor for the given file')
  .option('-i, --instruction <text>', 'extra context for the refactor')
  .action(async (file, cmdOpts) => {
    const opts = program.opts();
    await runRefactor({ file, model: opts.model, instruction: cmdOpts.instruction });
  });

program
  .command('test <file>')
  .description('Generate unit tests for the given file')
  .option('-i, --instruction <text>', 'extra context (e.g. test framework hints)')
  .action(async (file, cmdOpts) => {
    const opts = program.opts();
    await runTest({ file, model: opts.model, instruction: cmdOpts.instruction });
  });

program
  .command('ask <prompt...>')
  .description('Send a one-shot prompt and print the answer')
  .action(async (promptParts: string[]) => {
    const opts = program.opts();
    const prompt = promptParts.join(' ');
    const client = new MimoClient({ model: opts.model });
    const messages: ChatMessage[] = [
      { role: 'system', content: chatSystem() },
      { role: 'user', content: prompt },
    ];
    let buffer = '';
    for await (const delta of client.stream({ messages })) {
      buffer += delta;
    }
    console.log(renderMarkdown(buffer));
  });

async function main(): Promise<void> {
  try {
    await program.parseAsync(process.argv);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(chalk.red(`error: ${msg}`));
    process.exit(1);
  }
}

main();
