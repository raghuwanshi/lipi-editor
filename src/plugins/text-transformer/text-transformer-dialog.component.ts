import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UiStateService } from '../../app/core';
import { SnippetRulesDialogComponent } from './snippet-rules-dialog.component';
import { TextTransformerMode, TextTransformerService } from './text-transformer.service';

@Component({
  selector: 'app-text-transformer-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <!-- Enable / Disable Transliteration -->
      <label class="flex items-start justify-between gap-3 cursor-pointer">
        <div>
          <div class="font-semibold text-xs">Enable Hindi ITrans Transliteration</div>
          <p class="text-[11px] text-slate-400 mt-0.5">
            Converts phonetic Roman keystrokes into Devanagari script.
          </p>
        </div>
        <input
          type="checkbox"
          [checked]="transformer.enabled()"
          (change)="transformer.toggleEnabled()"
          class="mt-0.5 h-4 w-4 rounded text-sky-500 cursor-pointer shrink-0"
        />
      </label>

      <!-- Transform Mode -->
      <div
        class="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2"
        [class.opacity-50]="!transformer.enabled()"
      >
        <div class="font-semibold text-xs">Transform Mode</div>
        <div class="space-y-1.5">
          @for (opt of modeOptions; track opt.value) {
            <label
              class="flex items-start gap-2.5 text-[11px]"
              [class.cursor-pointer]="transformer.enabled()"
            >
              <input
                type="radio"
                name="text-transformer-mode"
                [value]="opt.value"
                [checked]="transformer.mode() === opt.value"
                [disabled]="!transformer.enabled()"
                (change)="transformer.setMode(opt.value)"
                class="mt-0.5 text-sky-500 cursor-pointer shrink-0"
              />
              <div>
                <span class="font-medium text-slate-700 dark:text-slate-200">{{ opt.label }}</span>
                <span class="text-slate-400"> — {{ opt.description }}</span>
              </div>
            </label>
          }
        </div>
      </div>

      <!-- Enable / Disable Word Lookup -->
      <label
        class="flex items-start justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-700"
        [class.opacity-50]="!transformer.enabled()"
        [class.cursor-pointer]="transformer.enabled()"
      >
        <div>
          <div class="font-semibold text-xs">Word Lookup Auto-Correction</div>
          <p class="text-[11px] text-slate-400 mt-0.5">
            Applies internal Hindi word dictionary snippets ({{ transformer.internalRulesCount() }} rules) on Space or Enter.
          </p>
        </div>
        <input
          type="checkbox"
          [checked]="transformer.wordLookupEnabled()"
          [disabled]="!transformer.enabled()"
          (change)="transformer.toggleWordLookup()"
          class="mt-0.5 h-4 w-4 rounded text-sky-500 cursor-pointer shrink-0"
        />
      </label>

      <!-- Auto-Replace Snippets Toggle (independent of ITrans) -->
      <label class="flex items-start justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-700 cursor-pointer">
        <div>
          <div class="font-semibold text-xs">Auto-Replace Snippets</div>
          <p class="text-[11px] text-slate-400 mt-0.5">
            Expands custom snippet triggers (e.g. :date:, :todo:) independently of ITrans.
          </p>
        </div>
        <input
          type="checkbox"
          [checked]="transformer.autoReplaceEnabled()"
          (change)="transformer.toggleAutoReplace()"
          class="mt-0.5 h-4 w-4 rounded text-sky-500 cursor-pointer shrink-0"
        />
      </label>

      <!-- Open Snippet Rules Manager -->
      <div class="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
        <div>
          <div class="font-semibold text-xs">Snippet Rules</div>
          <p class="text-[11px] text-slate-400 mt-0.5">
            Manage custom triggers and internal language dictionary rules.
          </p>
        </div>
        <button
          type="button"
          (click)="openSnippetRules()"
          class="px-2.5 py-1.5 text-[11px] font-medium rounded bg-sky-600 hover:bg-sky-500 text-white shadow-sm flex items-center space-x-1.5 transition-colors shrink-0"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
          </svg>
          <span>Snippet Rules ({{ transformer.customRulesCount() }})</span>
        </button>
      </div>

      <!-- Quick Reference -->
      <div class="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
        <div class="font-semibold text-slate-600 dark:text-slate-300">Quick Examples</div>
        <div>
          <span class="font-mono">k</span> → <span class="font-semibold">क्</span>,
          <span class="font-mono">ka</span> → <span class="font-semibold">क</span>,
          <span class="font-mono">kA</span> → <span class="font-semibold">का</span>,
          <span class="font-mono">kh</span> → <span class="font-semibold">ख्</span>,
          <span class="font-mono">gy</span> → <span class="font-semibold">ज्ञ्</span>,
          <span class="font-mono">..</span> → <span class="font-semibold">।</span>
        </div>
      </div>

      <div class="flex items-center justify-end pt-2 border-t border-slate-200 dark:border-slate-700">
        <button
          type="button"
          (click)="ui.closePluginDialog()"
          class="px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-medium"
        >
          Done
        </button>
      </div>
    </div>
  `,
})
export class TextTransformerDialogComponent {
  protected readonly transformer = inject(TextTransformerService);
  protected readonly ui = inject(UiStateService);

  protected readonly modeOptions: readonly {
    value: TextTransformerMode;
    label: string;
    description: string;
  }[] = [
    {
      value: 'instant',
      label: 'Instant (Live)',
      description: 'Transform each keystroke immediately',
    },
    {
      value: 'word',
      label: 'Word',
      description: 'Transform word at space or new line',
    },
    {
      value: 'line',
      label: 'Line',
      description: 'Transform previous line on Enter',
    },
  ];

  openSnippetRules(): void {
    this.ui.openPluginDialog(SnippetRulesDialogComponent, 'Snippet Rules & Triggers', {
      backdrop: true,
      draggable: true,
    });
  }
}
