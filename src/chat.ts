/**
 * Interactive chat REPL. Streams responses, keeps history, supports
 * `/reset`, `/system <prompt>`, `/exit`, and pasting code blocks.
 */
import chalk from 'chalk';
import ora from 'ora';
import prompts from 'prompts';
import { MimoClient, type ChatMessage } from './client.js';
import { chatSystem } from './prompts.js';
import { renderMarkdown } from './render.js';

interface ChatOptions {
  model?: string;
  systemPrompt?: string;
}

export async function runChat(opts: ChatOptions = {}): Promise<void> {
  const client = new MimoClient({ model: opts.model });
  let system = opts.systemPrompt ?? chatSystem();
  let history: ChatMessage[] = [{ role: 'system', content: system }];

  console.log(chalk.bold.cyan('\nmimo-coder'), chalk.gray(`(${client.config.model})`));
  console.log(chalk.gray('Type your question. Commands: /reset, /system <prompt>, /exit\n'));

  while (true) {
    const { input } = await prompts({
      type: 'text',
      name: 'input',
      message: chalk.cyan('you'),
    });

    if (input === undefined) {
      console.log(chalk.gray('\nbye'));
      return;
    }

    const trimmed = input.trim();
    if (!trimmed) continue;

    if (trimmed === '/exit' || trimmed === '/quit') {
      console.log(chalk.gray('bye'));
      return;
    }

    if (trimmed === '/reset') {
      history = [{ role: 'system', content: system }];
      console.log(chalk.yellow('history cleared\n'));
      continue;
    }

    if (trimmed.startsWith('/system ')) {
      system = trimmed.slice('/system '.length).trim();
      history = [{ role: 'system', content: system }];
      console.log(chalk.yellow('system prompt updated, history cleared\n'));
      continue;
    }

    history.push({ role: 'user', content: trimmed });

    const spinner = ora({ text: 'thinking', color: 'cyan' }).start();
    let buffer = '';
    let started = false;

    try {
      for await (const delta of client.stream({ messages: history })) {
        if (!started) {
          spinner.stop();
          process.stdout.write(chalk.bold.magenta('mimo: '));
          started = true;
        }
        buffer += delta;
        process.stdout.write(delta);
      }
      if (!started) spinner.stop();
      process.stdout.write('\n\n');

      // Re-render the full buffer with markdown formatting after streaming.
      // Streaming raw is nicer for "watching it think"; the rendered version
      // is nicer for re-reading.
      console.log(chalk.gray('— rendered —'));
      console.log(renderMarkdown(buffer));

      history.push({ role: 'assistant', content: buffer });
    } catch (err) {
      spinner.stop();
      const msg = err instanceof Error ? err.message : String(err);
      console.error(chalk.red(`\nerror: ${msg}\n`));
      // Drop the failed user turn so retry doesn't double up.
      history.pop();
    }
  }
}
