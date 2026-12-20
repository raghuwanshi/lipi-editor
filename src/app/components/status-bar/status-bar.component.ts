import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditorService } from '../../services/editor.service';
import { UiStateService } from '../../services/ui-state.service';
import { APP_PLUGINS, PluginContext, PluginStatusItem } from '../../core/plugin.token';

@Component({
  selector: 'app-status-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-bar.component.html',
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        flex-shrink: 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBarComponent {
  protected readonly editor = inject(EditorService);
  private readonly ui = inject(UiStateService);
  private readonly plugins = inject(APP_PLUGINS, { optional: true }) ?? [];

  protected readonly pluginStatusItems: PluginStatusItem[];

  constructor() {
    const ctx: PluginContext = {
      editor: this.editor,
      ui: this.ui,
    };
    this.pluginStatusItems = this.plugins.flatMap((plugin) => plugin.statusItems?.(ctx) ?? []);
  }
}
