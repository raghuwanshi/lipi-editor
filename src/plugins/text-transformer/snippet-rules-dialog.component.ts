import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorService, UiStateService } from '../../app/core';
import { TextTransformerService } from './text-transformer.service';

@Component({
  selector: 'app-snippet-rules-dialog',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full min-w-[32rem] max-w-[90vw] flex flex-col max-h-[70vh] space-y-3">
      <p class="text-[11px] text-slate-400">
        Define trigger patterns that expand into snippets as you type. Internal Hindi word dictionary entries are controlled by the Word Lookup toggle in Settings.
      </p>

      <!-- Create New Rule Input Row -->
      <div class="py-2.5 border-y border-slate-200 dark:border-slate-700 space-y-2">
        <div class="flex items-center justify-between">
          <span class="font-bold text-[11px] text-sky-500 uppercase tracking-wider">Add New Replacement Rule</span>
          <label class="flex items-center space-x-1.5 text-[11px] text-slate-500 dark:text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              [checked]="showLanguageSnippets()"
              (change)="toggleShowLanguageSnippets()"
              class="rounded text-sky-500 cursor-pointer"
            />
            <span>Show language snippets ({{ transformer.internalRulesCount() }})</span>
          </label>
        </div>
        <div class="grid grid-cols-12 gap-2">
          <input
            type="text"
            [(ngModel)]="newRuleTrigger"
            placeholder="Trigger (e.g. :email:)"
            class="col-span-3 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-transparent focus:outline-none focus:ring-1 focus:ring-sky-500 font-mono"
          />
          <input
            type="text"
            [(ngModel)]="newRuleReplacement"
            placeholder="Replacement (e.g. user@domain.com)"
            class="col-span-5 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-transparent focus:outline-none focus:ring-1 focus:ring-sky-500 font-mono"
          />
          <input
            type="text"
            [(ngModel)]="newRuleDescription"
            placeholder="Description"
            class="col-span-3 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-transparent focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
          <button
            type="button"
            (click)="addNewRule()"
            class="col-span-1 px-2 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-center flex items-center justify-center"
            title="Add Rule"
          >
            +
          </button>
        </div>
      </div>

      <!-- Active Rules List -->
      <div class="flex-1 overflow-y-auto space-y-1.5 pr-1">
        @for (rule of visibleRules(); track rule.id) {
          <div
            class="flex items-center justify-between p-2 rounded-lg border transition-all"
            [class]="rule.enabled ? (editor.isDarkMode() ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-200') : 'opacity-50 bg-slate-100 dark:bg-slate-800 border-transparent'"
          >
            <div class="flex items-center space-x-2.5 flex-1 overflow-hidden">
              <input
                type="checkbox"
                [checked]="rule.enabled"
                (change)="transformer.toggleRuleEnabled(rule.id)"
                class="rounded text-sky-500 cursor-pointer shrink-0"
              />
              <div class="font-mono font-bold text-sky-500 shrink-0 px-2 py-0.5 rounded bg-sky-500/10">
                {{ rule.trigger }}
              </div>
              <span class="text-slate-400 shrink-0">→</span>
              <div class="font-mono text-slate-700 dark:text-slate-200 truncate flex-1">
                "{{ rule.replacement }}"
              </div>
              @if (rule.isInternal) {
                <span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                  lang
                </span>
              } @else {
                <div class="text-[10px] text-slate-400 shrink-0 italic max-w-[120px] truncate">
                  {{ rule.description }}
                </div>
              }
            </div>

            <button
              type="button"
              (click)="transformer.deleteRule(rule.id)"
              class="ml-2 p-1 text-slate-400 hover:text-rose-500 transition-colors shrink-0"
              title="Delete Rule"
            >
              ✕
            </button>
          </div>
        }
      </div>

      <!-- Footer -->
      <div class="pt-2.5 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
        <button
          type="button"
          (click)="transformer.resetDefaultSnippets()"
          class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline"
        >
          Reset Default Snippets
        </button>
        <button
          type="button"
          (click)="ui.closePluginDialog()"
          class="px-4 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-medium"
        >
          Done
        </button>
      </div>
    </div>
  `,
})
export class SnippetRulesDialogComponent {
  protected readonly editor = inject(EditorService);
  protected readonly ui = inject(UiStateService);
  protected readonly transformer = inject(TextTransformerService);

  readonly showLanguageSnippets = signal<boolean>(false);

  readonly visibleRules = computed(() => {
    const showInternal = this.showLanguageSnippets();
    return this.transformer.snippetRules().filter((rule) => showInternal || !rule.isInternal);
  });

  newRuleTrigger = '';
  newRuleReplacement = '';
  newRuleDescription = '';

  toggleShowLanguageSnippets(): void {
    this.showLanguageSnippets.update((v) => !v);
  }

  addNewRule(): void {
    const success = this.transformer.addNewRule(
      this.newRuleTrigger,
      this.newRuleReplacement,
      this.newRuleDescription
    );
    if (success) {
      this.newRuleTrigger = '';
      this.newRuleReplacement = '';
      this.newRuleDescription = '';
    }
  }
}
