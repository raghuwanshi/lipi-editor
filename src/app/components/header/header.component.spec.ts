import { TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header.component';
import { UiStateService } from '../../services/ui-state.service';
import { EditorService } from '../../services/editor.service';

describe('HeaderComponent', () => {
  let ui: UiStateService;
  let editor: EditorService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
    }).compileComponents();

    ui = TestBed.inject(UiStateService);
    editor = TestBed.inject(EditorService);
    ui.closeMenus();
  });

  it('should toggle the hamburger menu and reset expandedSection on open', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const hamburgerBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Open menu"]',
    ) as HTMLButtonElement;
    expect(hamburgerBtn).toBeTruthy();

    component.expandedSection.set('file');
    hamburgerBtn.click();
    fixture.detectChanges();

    expect(ui.activeMenu()).toBe('hamburger');
    expect(component.expandedSection()).toBeNull();

    hamburgerBtn.click();
    fixture.detectChanges();

    expect(ui.activeMenu()).toBeNull();
  });

  it('should expand an accordion section and execute a menu action that closes menus', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    const component = fixture.componentInstance;
    const newDocSpy = vi.spyOn(editor, 'newDocument');
    fixture.detectChanges();

    const hamburgerBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Open menu"]',
    ) as HTMLButtonElement;
    hamburgerBtn.click();
    fixture.detectChanges();

    const fileAccordionBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((btn) => btn.textContent?.trim() === 'File' && btn.hasAttribute('aria-expanded'));
    expect(fileAccordionBtn).toBeTruthy();

    fileAccordionBtn!.click();
    fixture.detectChanges();

    expect(component.expandedSection()).toBe('file');

    const newDocBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((btn) => btn.textContent?.includes('New Document'));
    expect(newDocBtn).toBeTruthy();

    newDocBtn!.click();
    fixture.detectChanges();

    expect(newDocSpy).toHaveBeenCalledTimes(1);
    expect(ui.activeMenu()).toBeNull();
  });

  it('should toggle desktop menu on click and switch on mouseover when open', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();

    const desktopFileBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((btn) => btn.textContent?.trim() === 'File' && !btn.hasAttribute('aria-expanded'));
    const desktopEditBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((btn) => btn.textContent?.trim() === 'Edit' && !btn.hasAttribute('aria-expanded'));

    expect(desktopFileBtn).toBeTruthy();
    expect(desktopEditBtn).toBeTruthy();

    desktopFileBtn!.click();
    fixture.detectChanges();
    expect(ui.activeMenu()).toBe('file');

    desktopEditBtn!.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    fixture.detectChanges();
    expect(ui.activeMenu()).toBe('edit');
  });
});
