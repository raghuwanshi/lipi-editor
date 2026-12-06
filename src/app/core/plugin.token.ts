import { InjectionToken, Provider, Type } from '@angular/core';
import type { EditorService } from '../services/editor.service';
import type { SnippetService } from '../services/snippet.service';
import type { UiStateService } from '../services/ui-state.service';

export type PluginMenuGroup = 'Tools' | 'Export' | 'Format' | 'File' | 'Edit' | 'View' | 'Help';

export interface PluginContext {
  editor: EditorService;
  snippets: SnippetService;
  ui: UiStateService;
}

export interface PluginDialogOptions {
  /** Whether to show a dimmed/blurred modal backdrop (default: true). Set false for modeless floating dialogs. */
  backdrop?: boolean;
  /** Whether the dialog can be dragged by its header (default: false). */
  draggable?: boolean;
}

export interface AppPlugin {
  id: string;
  menuLabel?: string;
  menuGroup?: PluginMenuGroup;
  icon?: string;
  dialogComponent?: Type<unknown>;
  dialogOptions?: PluginDialogOptions;
  onExecute?: (ctx: PluginContext) => void;
  onInit?: (ctx: PluginContext) => void;
}

export const APP_PLUGINS = new InjectionToken<AppPlugin[]>('APP_PLUGINS');

export function registerPlugin(plugin: AppPlugin): Provider {
  return {
    provide: APP_PLUGINS,
    useValue: plugin,
    multi: true,
  };
}
