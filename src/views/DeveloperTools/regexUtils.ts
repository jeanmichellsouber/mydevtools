export interface RegexRequest {
  pattern: string;
  flags: string;
  text: string;
}

export interface RegexMatch {
  index: number;
  text: string;
  groups: (string | null)[];
  namedGroups: Record<string, string | null>;
  groupRanges: ([number, number] | null)[];
}

export type RegexResponse =
  | { matches: RegexMatch[]; truncated: boolean }
  | { error: string };

export const runRegex = ({
  pattern,
  flags,
  text,
}: RegexRequest): RegexResponse => {
  try {
    const expression = new RegExp(
      pattern,
      flags.includes('d') ? flags : `${flags}d`,
    );
    const iterable = expression.global
      ? text.matchAll(expression)
      : [expression.exec(text)];
    const matches: RegexMatch[] = [];
    for (const match of iterable) {
      if (!match) continue;
      if (matches.length === 1000) return { matches, truncated: true };
      if (!match.indices)
        throw new Error('Capture group indices are unavailable.');
      matches.push({
        index: match.index,
        text: match[0],
        groups: match.slice(1).map(group => group ?? null),
        groupRanges: match.indices.slice(1).map(range => range ?? null),
        namedGroups: Object.fromEntries(
          Object.entries(match.groups ?? {}).map(([name, value]) => [
            name,
            value ?? null,
          ]),
        ),
      });
    }
    return { matches, truncated: false };
  } catch (reason) {
    return {
      error: reason instanceof Error ? reason.message : 'Invalid expression.',
    };
  }
};
