import { inject } from '@angular/core';
import {
  AppPlugin,
  EditorInputEventContext,
  EditorKeyDownEventContext,
  PluginContext,
  PluginStatusItem,
  TextRange,
} from '../../app/core';
import { applyItransInput, handleItransKeyDown } from './itrans-transliterator';
import { TextTransformerDialogComponent } from './text-transformer-dialog.component';
import { TextTransformerService } from './text-transformer.service';

interface LexicalTokenMatch {
  range: TextRange;
  replacement: string;
}

const SNIPPET_LOOKBACK_LIMIT = 40;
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

let transformerService: TextTransformerService | null = null;

export const TEXT_TRANSFORMER_PLUGIN: AppPlugin = {
  id: 'text-transformer',
  menuLabel: 'Text Transformer Settings...',
  menuGroup: 'Tools',
  icon: 'अ',
  dialogComponent: TextTransformerDialogComponent,
  dialogOptions: {
    backdrop: true,
    draggable: true,
  },

  onInit(): void {
    transformerService = inject(TextTransformerService);
  },

  onEditorKeyDown(ctx: EditorKeyDownEventContext): boolean {
    if (ctx.keyEvent.ctrlKey && (ctx.keyEvent.code === 'Space' || ctx.keyEvent.key === ' ')) {
      ctx.keyEvent.preventDefault();
      transformerService?.cycleMode();
      return true;
    }

    if (transformerService?.enabled() && transformerService.mode() === 'instant') {
      return handleItransKeyDown(ctx);
    }
    return false;
  },

  onEditorInput(ctx: EditorInputEventContext): boolean {
    const svc = transformerService;
    if (!svc) return false;

    // 1. Custom snippet triggers (independent of ITrans enabled state)
    if (svc.autoReplaceEnabled()) {
      const lookbackStart = Math.max(0, ctx.caretPos - SNIPPET_LOOKBACK_LIMIT);
      const lookback = ctx.editor.getRangeText(lookbackStart, ctx.caretPos);
      const snippetMatch = svc.findMatchingSnippet(lookback, ctx.caretPos);
      if (snippetMatch) {
        ctx.editor.replaceRange(
          snippetMatch.start,
          snippetMatch.end,
          snippetMatch.replacement,
          'end'
        );
        return true;
      }
    }

    // 2. ITrans transliteration (with internal language dictionary lookup)
    if (svc.enabled()) {
      if (applyItransInput(ctx, svc.mode(), (w) => svc.lookupInternalWord(w))) {
        return true;
      }
    }

    // 3. Lexical parameterized token transforms
    const match = scanLexicalTokenAtCaret(ctx);
    if (!match) {
      return false;
    }

    ctx.editor.replaceRange(match.range.start, match.range.end, match.replacement, 'end');
    return true;
  },

  statusItems(ctx: PluginContext): PluginStatusItem[] {
    const modeLabels = {
      instant: 'Instant',
      word: 'Word',
      line: 'Line',
    } as const;

    const modeBadgeClasses = {
      instant: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30',
      word: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30',
      line: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30',
    } as const;

    const modeDotClasses = {
      instant: 'bg-emerald-500 animate-pulse',
      word: 'bg-sky-500 animate-pulse',
      line: 'bg-amber-500 animate-pulse',
    } as const;

    return [
      {
        id: 'text-transformer-mode',
        text: () =>
          transformerService?.enabled()
            ? `ITrans: ${modeLabels[transformerService.mode()]}`
            : 'ITrans: Off',
        title: () => 'Click to configure Text Transformer (Ctrl+Space to cycle mode)',
        className: () =>
          transformerService?.enabled()
            ? modeBadgeClasses[transformerService.mode()]
            : 'bg-slate-200 dark:bg-slate-700 text-slate-500 border border-slate-300 dark:border-slate-600',
        dotClassName: () =>
          transformerService?.enabled()
            ? modeDotClasses[transformerService.mode()]
            : 'bg-slate-400',
        onClick: () =>
          ctx.ui.openPluginDialog(
            TextTransformerDialogComponent,
            'Text Transformer Settings...',
            { backdrop: true, draggable: true }
          ),
      },
    ];
  },
};
