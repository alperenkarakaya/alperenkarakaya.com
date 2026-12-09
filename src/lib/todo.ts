/** Marker for facts Alperen still has to supply. Rendered visibly, never hidden. */
export const TODO_MARK = 'TODO(alperen)';

export type TodoPart = { text: string; todo: boolean };

/** Split a string into its plain part and a TODO tail (a TODO runs to the end of the string). */
export function splitTodo(input: string): TodoPart[] {
  const i = input.indexOf(TODO_MARK);
  if (i === -1) return [{ text: input, todo: false }];
  return [...(i > 0 ? [{ text: input.slice(0, i), todo: false }] : []), { text: input.slice(i), todo: true }];
}

export const hasTodo = (s: string | null | undefined): boolean => !!s && s.includes(TODO_MARK);
