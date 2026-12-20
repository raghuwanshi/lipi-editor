import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditorService } from '../../services/editor.service';

@Component({
  selector: 'app-caret-inspector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './caret-inspector.component.html',
  styles: [
    `
      :host {
        display: flex;
        height: 100%;
        flex-shrink: 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaretInspectorComponent {
  protected readonly editor = inject(EditorService);
}
