import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, afterEveryRender, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditorService } from '../../services/editor.service';

@Component({
  selector: 'app-line-numbers',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './line-numbers.component.html',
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
export class LineNumbersComponent {
  @ViewChild('lineGutter') lineGutter!: ElementRef<HTMLDivElement>;
  protected readonly editor = inject(EditorService);
  readonly wheelScroll = output<number>();

  constructor() {
    afterEveryRender(() => {
      const editorEl = this.editor.getEditorElement();
      if (editorEl && this.lineGutter) {
        this.lineGutter.nativeElement.scrollTop = editorEl.scrollTop;
      }
    });
  }

  syncScroll(scrollTop: number): void {
    if (this.lineGutter) {
      this.lineGutter.nativeElement.scrollTop = scrollTop;
    }
  }

  onWheel(event: WheelEvent): void {
    if (event.deltaY === 0) return;
    event.preventDefault();
    let deltaY = event.deltaY;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
      const lineHeight = parseFloat(this.editor.lineHeight) || 1.5;
      deltaY *= this.editor.effectiveFontSize() * lineHeight;
    } else if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
      deltaY *= this.lineGutter?.nativeElement.clientHeight || 400;
    }
    this.wheelScroll.emit(deltaY);
  }

  onLineClick(lineNumber: number): void {
    this.editor.goToLine(lineNumber);
  }
}
