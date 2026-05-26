declare module 'marked-terminal' {
  // marked-terminal exports a factory that returns a Marked extension.
  // Types upstream are not published, so we keep this loose on purpose.
  export function markedTerminal(options?: Record<string, unknown>): unknown;
  const _default: unknown;
  export default _default;
}
