import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from '../app';
import { routes } from '../app.routes';
import { COVER_UNLOCK_KEY } from './cover';

describe('Cover', () => {
  beforeEach(async () => {
    sessionStorage.removeItem(COVER_UNLOCK_KEY);
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  function passwordInput(root: HTMLElement): HTMLInputElement {
    return root.querySelector('input[name="password"]') as HTMLInputElement;
  }

  function enter(root: HTMLElement, value: string): void {
    const input = passwordInput(root);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    root.querySelector('form')?.dispatchEvent(new Event('submit'));
  }

  it('should show and hide the password', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const input = passwordInput(root);
    const toggle = root.querySelector('.password-toggle') as HTMLButtonElement;

    expect(input.type).toBe('password');
    expect(toggle.textContent).toContain('Show');

    toggle.click();
    fixture.detectChanges();
    expect(input.type).toBe('text');
    expect(toggle.textContent).toContain('Hide');

    toggle.click();
    fixture.detectChanges();
    expect(input.type).toBe('password');
    expect(toggle.textContent).toContain('Show');
  });

  it('should stay on the cover when the password is wrong', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    enter(root, 'nope');
    fixture.detectChanges();

    expect(root.textContent).toContain("That password didn't match.");
    expect(root.textContent).not.toContain('ABC Chevrolet Motors');
    expect(root.querySelector('.mark')).toBeNull();
    expect(root.textContent).not.toContain('Start Check-in');
    expect(sessionStorage.getItem(COVER_UNLOCK_KEY)).toBeNull();
  });

  it('should open the welcome page when the password matches', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    enter(root, 'POSSIBLE-yes-999-!@#');
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(sessionStorage.getItem(COVER_UNLOCK_KEY)).toBe('1');
    expect(root.textContent).toContain('Welcome to ABC Chevrolet');
    expect(root.textContent).toContain('Start Check-in');
  });
});
