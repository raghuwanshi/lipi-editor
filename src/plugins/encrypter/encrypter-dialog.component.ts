import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorService, UiStateService } from '../../app/core';

@Component({
  selector: 'app-encrypter-dialog',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-3">
      <div>
        <label class="block font-medium mb-1" for="encrypter-password">Password:</label>
        <input
          id="encrypter-password"
          type="password"
          [ngModel]="password()"
          (ngModelChange)="password.set($event)"
          placeholder="Enter password..."
          autocomplete="new-password"
          class="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-transparent focus:outline-none focus:ring-1 focus:ring-sky-500"
        />
      </div>

      <div>
        <label class="block font-medium mb-1" for="encrypter-confirm-password">Retype Password:</label>
        <input
          id="encrypter-confirm-password"
          type="password"
          [ngModel]="confirmPassword()"
          (ngModelChange)="confirmPassword.set($event)"
          placeholder="Retype password..."
          autocomplete="new-password"
          class="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-transparent focus:outline-none focus:ring-1 focus:ring-sky-500"
        />
      </div>

      @if (mismatchError()) {
        <p class="text-[11px] text-rose-500">Passwords do not match.</p>
      }
      @if (statusMessage()) {
        <p class="text-[11px] text-amber-500">{{ statusMessage() }}</p>
      }

      <!-- 3x4 Action Grid matching prototype layout -->
      <div class="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
        <!-- Row 1: Standard Encrypt / Decrypt -->
        <button
          type="button"
          [disabled]="!canUsePassword()"
          (click)="onEncrypt()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap bg-sky-600 hover:bg-sky-500 disabled:opacity-40 disabled:pointer-events-none text-white transition-colors"
        >
          EnCrypt
        </button>
        <button
          type="button"
          (click)="onAddDecrypter()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          Add DeCrypter
        </button>
        <button
          type="button"
          [disabled]="!canUsePassword()"
          (click)="onDecrypt()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:pointer-events-none text-white transition-colors"
        >
          DeCrypt
        </button>

        <!-- Row 2: Random Encrypt / Decrypt -->
        <button
          type="button"
          [disabled]="!canUsePassword()"
          (click)="onRandomEncrypt()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap bg-sky-600 hover:bg-sky-500 disabled:opacity-40 disabled:pointer-events-none text-white transition-colors"
        >
          Random EnCrypt
        </button>
        <button
          type="button"
          (click)="onAddRandomDecrypter()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          Add Random DeCrypter
        </button>
        <button
          type="button"
          [disabled]="!canUsePassword()"
          (click)="onRandomDecrypt()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:pointer-events-none text-white transition-colors"
        >
          Random DeCrypt
        </button>

        <!-- Row 3: Escape / UnEscape -->
        <button
          type="button"
          (click)="onEscape()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          Escape
        </button>
        <button
          type="button"
          (click)="onAddUnescape()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          Add UnEscape
        </button>
        <button
          type="button"
          (click)="onUnescape()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          UnEscape
        </button>

        <!-- Row 4: Base64 & Execute -->
        <button
          type="button"
          (click)="onBase64Encode()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          BASE64 Encode
        </button>
        <button
          type="button"
          (click)="onExecute()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap bg-amber-600 hover:bg-amber-500 text-white transition-colors"
        >
          Execute
        </button>
        <button
          type="button"
          (click)="onBase64Decode()"
          class="px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          BASE64 Decode
        </button>
      </div>

      <div class="flex items-center justify-end pt-2 border-t border-slate-200 dark:border-slate-700">
        <button
          type="button"
          (click)="ui.closePluginDialog()"
          class="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700"
        >
          Close
        </button>
      </div>
    </div>
  `,
})
export class EncrypterDialogComponent {
  protected readonly editor = inject(EditorService);
  protected readonly ui = inject(UiStateService);

  readonly password = signal<string>('');
  readonly confirmPassword = signal<string>('');
  readonly statusMessage = signal<string>('');

  readonly mismatchError = computed(() => {
    const confirm = this.confirmPassword();
    return confirm.length > 0 && this.password() !== confirm;
  });

  readonly canUsePassword = computed(() => {
    const pwd = this.password();
    return pwd.length > 0 && pwd === this.confirmPassword();
  });

  // --- Row 1 Handlers ---
  onEncrypt(): void {
    if (!this.canUsePassword()) return;
    this.runTextTransform((text) => this.encrypt(text, this.password()));
  }

  onAddDecrypter(): void {
    if (!this.canUsePassword()) return;
    this.runTextTransform((text) => this.addDecrypter(text, this.password()));
  }

  onDecrypt(): void {
    if (!this.canUsePassword()) return;
    this.runTextTransform((text) => this.decrypt(text, this.password()));
  }

  // --- Row 2 Handlers ---
  onRandomEncrypt(): void {
    if (!this.canUsePassword()) return;
    this.runTextTransform((text) => this.randomEncrypt(text, this.password()));
  }

  onAddRandomDecrypter(): void {
    if (!this.canUsePassword()) return;
    this.runTextTransform((text) => this.addRandomDecrypter(text, this.password()));
  }

  onRandomDecrypt(): void {
    if (!this.canUsePassword()) return;
    this.runTextTransform((text) => this.randomDecrypt(text, this.password()));
  }

  // --- Row 3 Handlers ---
  onEscape(): void {
    this.runTextTransform((text) => this.escapeText(text));
  }

  onAddUnescape(): void {
    this.runTextTransform((text) => this.addUnescape(text));
  }

  onUnescape(): void {
    this.runTextTransform((text) => this.unescapeText(text));
  }

  // --- Row 4 Handlers ---
  onBase64Encode(): void {
    this.runTextTransform((text) => this.base64Encode(text));
  }

  onExecute(): void {
    this.statusMessage.set('');
    try {
      this.executeText(this.editor.text());
    } catch (err) {
      this.statusMessage.set(err instanceof Error ? err.message : 'Execution failed.');
    }
  }

  onBase64Decode(): void {
    this.runTextTransform((text) => this.base64Decode(text));
  }

  private runTextTransform(transform: (text: string) => string): void {
    this.statusMessage.set('');
    try {
      const current = this.editor.text();
      const updated = transform(current);
      this.editor.applyRangeEdit(0, current.length, updated, 'end');
    } catch (err) {
      this.statusMessage.set(err instanceof Error ? err.message : 'Operation failed.');
    }
  }

  // =========================================================================
  // Placeholder & Utility Methods (Insert your custom encryption logic below)
  // =========================================================================

  private encrypt(text: string, _password: string): string {
    // TODO: Replace with real encryption implementation
    return this.base64Encode(text);
  }

  private addDecrypter(text: string, _password: string): string {
    // TODO: Replace with real decrypter wrapper implementation
    return text;
  }

  private decrypt(text: string, _password: string): string {
    // TODO: Replace with real decryption implementation
    return this.base64Decode(text);
  }

  private randomEncrypt(text: string, _password: string): string {
    // TODO: Replace with real random encryption implementation
    return this.base64Encode(text);
  }

  private addRandomDecrypter(text: string, _password: string): string {
    // TODO: Replace with real random decrypter wrapper implementation
    return text;
  }

  private randomDecrypt(text: string, _password: string): string {
    // TODO: Replace with real random decryption implementation
    return this.base64Decode(text);
  }

  private escapeText(text: string): string {
    return escape(text);
  }

  private addUnescape(text: string): string {
    return `eval(unescape("${text}"));`;
  }

  private unescapeText(text: string): string {
    return unescape(text);
  }

  private base64Encode(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private executeText(text: string): void {
    // Indirect eval runs in global scope and avoids bundler direct-eval warnings
    (0, eval)(text);
  }

  private base64Decode(text: string): string {
    const binary = atob(text.trim());
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
}
