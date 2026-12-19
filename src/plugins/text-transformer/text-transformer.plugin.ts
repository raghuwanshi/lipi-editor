import { AppPlugin, EditorInputEventContext, PluginContext, TextRange } from '../../app/core';

interface PluginSnippetDefinition {
  trigger: string;
  replacement: string;
  description: string;
}

interface LexicalTokenMatch {
  range: TextRange;
  replacement: string;
}

const TEXT_TRANSFORMER_SNIPPETS: readonly PluginSnippetDefinition[] = [
  {
    trigger: ':sig:',
    replacement: 'Best regards,\nLipi Editor',
    description: 'Signature block (Text Transformer)',
  },
  {
    trigger: ':arrow:',
    replacement: '→',
    description: 'Right arrow symbol (Text Transformer)',
  },
  {
    trigger: ':check:',
    replacement: '✔',
    description: 'Checkmark symbol (Text Transformer)',
  },
  {
    trigger: ':divider:',
    replacement: '----------------------------------------',
    description: 'Horizontal section divider (Text Transformer)',
  },
  {
    trigger: ':lipi:',
    replacement: '𑀮𑀺पि',
    description: 'Lipi script mark (Text Transformer)',
  },
];

const LEXICAL_LOOKBACK_LIMIT = 120;
const PARAM_TOKEN_REGEX = /:(upper|lower|title)\(([^()\r\n]+)\):$/;

function scanLexicalTokenAtCaret(ctx: EditorInputEventContext): LexicalTokenMatch | null {
  if (!ctx.editor.getSelectionRange) return null;

  const { start: caretStart, end: caretEnd } = ctx.editor.getSelectionRange();
  if (caretStart !== caretEnd || caretStart === 0) {
    return null;
  }

  const scanStart = Math.max(0, caretStart - LEXICAL_LOOKBACK_LIMIT);
  const windowText = ctx.editor.getRangeText(scanStart, caretStart);
  const match = PARAM_TOKEN_REGEX.exec(windowText);
  if (!match) {
    return null;
  }

  const [, fnName, argument] = match;
  const tokenStart = scanStart + match.index;
  const tokenEnd = caretStart;

  let replacement = argument;
  if (fnName === 'upper') {
    replacement = argument.toUpperCase();
  } else if (fnName === 'lower') {
    replacement = argument.toLowerCase();
  } else if (fnName === 'title') {
    replacement = argument.replace(
      /\w\S*/g,
      (word) => word.charAt(0).toUpperCase() + word.substring(1).toLowerCase()
    );
  }

  return {
    range: { start: tokenStart, end: tokenEnd },
    replacement,
  };
}

export const TEXT_TRANSFORMER_PLUGIN: AppPlugin = {
  id: 'text-transformer',

  onInit(ctx: PluginContext): void {
    const existingTriggers = new Set(ctx.snippets.snippetRules().map((r) => r.trigger));
    for (const rule of TEXT_TRANSFORMER_SNIPPETS) {
      if (!existingTriggers.has(rule.trigger)) {
        ctx.snippets.addNewRule(rule.trigger, rule.replacement, rule.description);
      }
    }
  },

  onEditorInput(ctx: EditorInputEventContext): boolean {
    const match = scanLexicalTokenAtCaret(ctx);
    if (!match) {
      return false;
    }

    ctx.editor.replaceRange(match.range.start, match.range.end, match.replacement, 'end');
    return true;
  },
};
