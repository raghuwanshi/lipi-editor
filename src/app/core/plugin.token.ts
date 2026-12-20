import { InjectionToken, Provider, Type } from '@angular/core';
import type { EditorService } from '../services/editor.service';
import type { UiStateService } from '../services/ui-state.service';

export type PluginMenuGroup = 'Tools' | 'Export' | 'Format' | 'File' | 'Edit' | 'View' | 'Help';

export interface TextRange {
  start: number;
  end: number;
}

export interface PluginContext {
  editor: EditorService;
  ui: UiStateService;
}

export interface EditorInputEventContext extends PluginContext {
  caretPos: number;
  selectionEnd: number;
  text: string;
  inputEvent: InputEvent;
  shiftKey: boolean;
}

export interface EditorKeyDownEventContext extends PluginContext {
  caretPos: number;
  selectionEnd: number;
  keyEvent: KeyboardEvent;
}

export interface PluginDialogOptions {
  /** Whether to show a dimmed/blurred modal backdrop (default: true). Set false for modeless floating dialogs. */
  backdrop?: boolean;
  /** Whether the dialog can be dragged by its header (default: false). */
  draggable?: boolean;
}

export interface PluginStatusItem {
  id: string;
  /** Reactive label (can read Angular signals) displayed in the status bar */
  text: () => string;
  /** Optional tooltip */
  title?: () => string;
  /** Optional reactive CSS/Tailwind classes for color & styling */
  className?: () => string;
  /** Optional reactive CSS/Tailwind classes for a leading status dot */
  dotClassName?: () => string;
  /** Optional click handler */
  onClick?: () => void;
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
  onEditorInput?: (ctx: EditorInputEventContext) => boolean | void;
  onEditorKeyDown?: (ctx: EditorKeyDownEventContext) => boolean | void;
  statusItems?: (ctx: PluginContext) => PluginStatusItem[];
}

export const APP_PLUGINS = new InjectionToken<AppPlugin[]>('APP_PLUGINS');

export function registerPlugin(plugin: AppPlugin): Provider {
  return {
    provide: APP_PLUGINS,
    useValue: plugin,
    multi: true,
  };
}
