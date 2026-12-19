import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditorService } from '../../services/editor.service';
import { UiStateService } from '../../services/ui-state.service';
import { SnippetService } from '../../services/snippet.service';
import { FONT_OPTIONS } from '../../models/editor-options.model';
import { APP_PLUGINS, AppPlugin, PluginMenuGroup } from '../../core/plugin.token';
import * as EC from '../../constants/editor.constants';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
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
export class HeaderComponent {
  protected readonly editor = inject(EditorService);
  protected readonly ui = inject(UiStateService);
  protected readonly snippets = inject(SnippetService);
  private readonly plugins = inject(APP_PLUGINS, { optional: true }) ?? [];

  readonly fontOptions = FONT_OPTIONS;
  readonly zoomStep = EC.ZOOM_STEP;
  readonly openFileInput = output<void>();
  readonly expandedSection = signal<string | null>(null);

  getPluginsForGroup(group: PluginMenuGroup): AppPlugin[] {
    return this.plugins.filter((plugin) => plugin.menuLabel && (plugin.menuGroup ?? 'Tools') === group);
  }

  executePlugin(plugin: AppPlugin): void {
    this.ui.closeMenus();
    if (plugin.dialogComponent) {
      this.ui.openPluginDialog(plugin.dialogComponent, plugin.menuLabel ?? plugin.id, plugin.dialogOptions);
    } else if (plugin.onExecute) {
      plugin.onExecute({
        editor: this.editor,
        snippets: this.snippets,
        ui: this.ui,
      });
    }
  }

  triggerFileInput(): void {
    this.ui.activeMenu.set(null);
    this.openFileInput.emit();
  }

  toggleMenu(name: string, event: MouseEvent): void {
    event.stopPropagation();
    if (event.type !== "mouseover"
      || (this.ui.activeMenu() !== null
        && this.ui.activeMenu() !== name))
      this.ui.toggleMenu(name);
  }

  toggleHamburgerMenu(event: MouseEvent): void {
    event.stopPropagation();
    if (this.ui.activeMenu() !== 'hamburger') {
      this.expandedSection.set(null);
    }
    this.ui.toggleMenu('hamburger');
  }

  toggleAccordionSection(section: string, event: MouseEvent): void {
    event.stopPropagation();
    this.expandedSection.update((current) => (current === section ? null : section));
  }
}
