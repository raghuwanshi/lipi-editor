import { WORD_DICT } from './word-dict';

export interface SnippetRule {
  id: string;
  trigger: string;
  replacement: string;
  description: string;
  enabled: boolean;
  /** True for merged internal language dictionary rules (controlled by Word Lookup toggle). */
  isInternal?: boolean;
}

export interface SnippetMatch {
  start: number;
  end: number;
  trigger: string;
  replacement: string;
}

export const DEFAULT_SNIPPET_RULES: readonly SnippetRule[] = [
  {
    id: 'default-1',
    trigger: ':date:',
    replacement: new Date().toISOString().split('T')[0],
    description: 'Current Date',
    enabled: true,
  },
  {
    id: 'default-2',
    trigger: ':time:',
    replacement: new Date().toLocaleTimeString(),
    description: 'Current Time',
    enabled: true,
  },
  {
    id: 'default-3',
    trigger: ':shrug:',
    replacement: '¯\\_(ツ)_/¯',
    description: 'Shrug Emoticon',
    enabled: true,
  },
  {
    id: 'default-4',
    trigger: ':todo:',
    replacement: '[ ] ',
    description: 'Todo Box',
    enabled: true,
  },
  {
    id: 'default-5',
    trigger: ':lorem:',
    replacement: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    description: 'Lorem Sample',
    enabled: true,
  },
  {
    id: 'default-6',
    trigger: ':email:',
    replacement: 'user@example.com',
    description: 'Sample Email',
    enabled: true,
  },
  {
    id: 'default-7',
    trigger: ':sig:',
    replacement: 'Best regards,\nLipi Editor',
    description: 'Signature block',
    enabled: true,
  },
  {
    id: 'default-8',
    trigger: ':arrow:',
    replacement: '→',
    description: 'Right arrow symbol',
    enabled: true,
  },
  {
    id: 'default-9',
    trigger: ':check:',
    replacement: '✔',
    description: 'Checkmark symbol',
    enabled: true,
  },
  {
    id: 'default-10',
    trigger: ':divider:',
    replacement: '----------------------------------------',
    description: 'Horizontal section divider',
    enabled: true,
  },
  {
    id: 'default-11',
    trigger: ':lipi:',
    replacement: '𑀮𑀺पि',
    description: 'Lipi script mark',
    enabled: true,
  },
];

export function buildInternalLanguageRules(): SnippetRule[] {
  const rules: SnippetRule[] = [];
  let idx = 0;
  WORD_DICT.forEach((replacement, trigger) => {
    rules.push({
      id: `lang-${++idx}`,
      trigger,
      replacement,
      description: 'Language Snippet (Hindi Word Dictionary)',
      enabled: true,
      isInternal: true,
    });
  });
  return rules;
}

export function buildInitialSnippetRules(): SnippetRule[] {
  return [...DEFAULT_SNIPPET_RULES.map((r) => ({ ...r })), ...buildInternalLanguageRules()];
}
