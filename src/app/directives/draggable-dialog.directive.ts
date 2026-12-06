import { AfterViewInit, Directive, ElementRef, OnDestroy, inject, input } from '@angular/core';

@Directive({
  selector: '[appDraggableDialog]',
  standalone: true,
})
export class DraggableDialogDirective implements AfterViewInit, OnDestroy {
  readonly appDraggableDialog = input<boolean>(true);

  private readonly el: ElementRef<HTMLElement> = inject(ElementRef);
  private handleEl: HTMLElement | null = null;
  private dragging = false;
  private startX = 0;
  private startY = 0;
  private originX = 0;
  private originY = 0;
  private offsetX = 0;
  private offsetY = 0;
  private minX = 0;
  private maxX = 0;
  private minY = 0;
  private maxY = 0;

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.appDraggableDialog() || event.button !== 0) return;

    const target = event.target as HTMLElement | null;
    if (target?.closest('button, input, textarea, select, a')) return;

    const host = this.el.nativeElement;
    const rect = host.getBoundingClientRect();

    this.dragging = true;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.originX = this.offsetX;
    this.originY = this.offsetY;

    this.minX = -rect.left + this.offsetX;
    this.maxX = Math.max(this.minX, window.innerWidth - rect.right + this.offsetX);
    this.minY = -rect.top + this.offsetY;
    this.maxY = Math.max(this.minY, window.innerHeight - rect.bottom + this.offsetY);

    this.handleEl?.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.dragging) return;

    const dx = event.clientX - this.startX;
    const dy = event.clientY - this.startY;
    this.offsetX = Math.min(this.maxX, Math.max(this.minX, this.originX + dx));
    this.offsetY = Math.min(this.maxY, Math.max(this.minY, this.originY + dy));

    this.el.nativeElement.style.transform = `translate3d(${this.offsetX}px, ${this.offsetY}px, 0)`;
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.handleEl?.hasPointerCapture(event.pointerId)) {
      this.handleEl.releasePointerCapture(event.pointerId);
    }
  };

  ngAfterViewInit(): void {
    const host = this.el.nativeElement;
    const handle = host.querySelector('[appDraggableHandle]');
    const target = handle instanceof HTMLElement ? handle : host;
    this.handleEl = target;
    target.addEventListener('pointerdown', this.onPointerDown);
    target.addEventListener('pointermove', this.onPointerMove);
    target.addEventListener('pointerup', this.onPointerUp);
    target.addEventListener('pointercancel', this.onPointerUp);
  }

  ngOnDestroy(): void {
    if (this.handleEl) {
      this.handleEl.removeEventListener('pointerdown', this.onPointerDown);
      this.handleEl.removeEventListener('pointermove', this.onPointerMove);
      this.handleEl.removeEventListener('pointerup', this.onPointerUp);
      this.handleEl.removeEventListener('pointercancel', this.onPointerUp);
      this.handleEl = null;
    }
  }
}
