import { Injectable, computed, signal } from '@angular/core';
import {
  DEFAULT_SNIPPET_RULES,
  SnippetMatch,
  SnippetRule,
  buildInitialSnippetRules,
  buildInternalLanguageRules,
} from './snippet-rule.model';

export type TextTransformerMode = 'instant' | 'word' | 'line';

function getDefaultMode(): TextTransformerMode {
  if (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) {
    return 'word';
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
    return 'word';
  }
  return 'instant';
}

@Injectable({
  providedIn: 'root',
})
export class TextTransformerService {
  readonly enabled = signal<boolean>(true);
  readonly mode = signal<TextTransformerMode>(getDefaultMode());
  readonly wordLookupEnabled = signal<boolean>(false);
  readonly autoReplaceEnabled = signal<boolean>(true);

  readonly snippetRules = signal<SnippetRule[]>(buildInitialSnippetRules());

  readonly customRulesCount = computed(
    () => this.snippetRules().filter((r) => !r.isInternal).length
  );

  readonly internalRulesCount = computed(
    () => this.snippetRules().filter((r) => r.isInternal).length
  );

  private readonly internalLookupMap = computed(() => {
    const map = new Map<string, string>();
    for (const rule of this.snippetRules()) {
      if (rule.isInternal && rule.enabled) {
        map.set(rule.trigger, rule.replacement);
      }
    }
    return map;
  });

  private nextRuleSeq = 0;

  toggleEnabled(): void {
    this.enabled.update((v) => !v);
  }

  setEnabled(value: boolean): void {
    this.enabled.set(value);
  }

  setMode(mode: TextTransformerMode): void {
    this.mode.set(mode);
  }

  cycleMode(): void {
    if (!this.enabled()) {
      this.enabled.set(true);
      this.mode.set('instant');
      return;
    }

    const current = this.mode();
    if (current === 'instant') {
      this.mode.set('word');
    } else if (current === 'word') {
      this.mode.set('line');
    } else {
      this.enabled.set(false);
    }
  }

  toggleWordLookup(): void {
    this.wordLookupEnabled.update((v) => !v);
  }

  setWordLookupEnabled(value: boolean): void {
    this.wordLookupEnabled.set(value);
  }

  toggleAutoReplace(): void {
    this.autoReplaceEnabled.update((v) => !v);
  }

  setAutoReplaceEnabled(value: boolean): void {
    this.autoReplaceEnabled.set(value);
  }

  lookupInternalWord(wordWithSpace: string): string | undefined {
    if (!this.wordLookupEnabled()) {
      return undefined;
    }
    return this.internalLookupMap().get(wordWithSpace);
  }

  addNewRule(trigger: string, replacement: string, description: string): boolean {
    const trimmedTrigger = trigger.trim();
    if (!trimmedTrigger || !replacement) {
      return false;
    }

    const newRule: SnippetRule = {
      id: `custom-${Date.now()}-${++this.nextRuleSeq}`,
      trigger: trimmedTrigger,
      replacement,
      description: description.trim() || 'Custom Rule',
      enabled: true,
      isInternal: false,
    };

    this.snippetRules.update((rules) => [newRule, ...rules]);
    return true;
  }

  toggleRuleEnabled(id: string): void {
    this.snippetRules.update((rules) =>
      rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  }

  deleteRule(id: string): void {
    this.snippetRules.update((rules) => rules.filter((r) => r.id !== id));
  }

  resetDefaultSnippets(): void {
    this.snippetRules.set([
      ...DEFAULT_SNIPPET_RULES.map((r) => ({ ...r })),
      ...buildInternalLanguageRules(),
    ]);
  }

  findMatchingSnippet(textBeforeCaret: string, caretPos: number): SnippetMatch | null {
    if (!this.autoReplaceEnabled()) {
      return null;
    }

    for (const rule of this.snippetRules()) {
      if (rule.isInternal || !rule.enabled) continue;
      if (textBeforeCaret.endsWith(rule.trigger)) {
        const replacement =
          rule.trigger === ':date:'
            ? new Date().toISOString().split('T')[0]
            : rule.trigger === ':time:'
            ? new Date().toLocaleTimeString()
            : rule.replacement;

        return {
          start: caretPos - rule.trigger.length,
          end: caretPos,
          trigger: rule.trigger,
          replacement,
        };
      }
    }
    return null;
  }
}
