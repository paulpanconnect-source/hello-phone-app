import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../app.routes';
import { CheckInService } from '../check-in.service';
import { Details } from '../details/details';
import { Welcome } from './welcome';

describe('Welcome', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Welcome, Details],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  function button(root: HTMLElement, label: string): HTMLButtonElement {
    return [...root.querySelectorAll('button')].find(
      (item) => item.textContent?.trim() === label,
    ) as HTMLButtonElement;
  }

  it('should keep live check-in separate from the tester box', () => {
    const fixture = TestBed.createComponent(Welcome);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('FOR TESTERS');
    expect(compiled.textContent).toContain('Live flow — sends real SMS code');
    expect(compiled.textContent).toContain('Ask developer for test code');
    expect(button(compiled, 'Start test check-in').disabled).toBe(false);
    expect(button(compiled, 'New customer').getAttribute('aria-checked')).toBe('true');
    expect(button(compiled, 'Existing customer').getAttribute('aria-checked')).toBe('false');
    expect(button(compiled, 'New customer').querySelector('.radio.on')).toBeTruthy();
  });

  it('should leave the live caption unchanged when a tester scenario is selected', () => {
    const fixture = TestBed.createComponent(Welcome);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const newer = button(compiled, 'New customer');
    const existing = button(compiled, 'Existing customer');

    existing.click();
    fixture.detectChanges();
    expect(TestBed.inject(Router).url).not.toContain('/check-in');
    expect(existing.getAttribute('aria-checked')).toBe('true');
    expect(newer.getAttribute('aria-checked')).toBe('false');
    expect(compiled.textContent).toContain('Live flow — sends real SMS code');

    newer.click();
    fixture.detectChanges();
    expect(newer.getAttribute('aria-checked')).toBe('true');
    expect(existing.getAttribute('aria-checked')).toBe('false');
  });

  it('should open a blank form from the live Start Check-in button', async () => {
    const checkIn = TestBed.inject(CheckInService);
    checkIn.tester.set('existing');
    checkIn.draft.set({
      firstName: 'Jordan',
      lastName: 'Miller',
      mobile: '650-555-3434',
      email: 'j.miller@example.com',
    });
    const fixture = TestBed.createComponent(Welcome);
    fixture.detectChanges();
    button(fixture.nativeElement as HTMLElement, 'Start Check-in').click();
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toContain('/check-in');
    const details = TestBed.createComponent(Details);
    details.detectChanges();
    const form = details.nativeElement as HTMLElement;
    for (const name of ['firstName', 'lastName', 'email', 'mobile']) {
      expect((form.querySelector(`input[name="${name}"]`) as HTMLInputElement).value).toBe('');
    }
  });

  it('should prefill Jane Doe when the tester starts as a new customer', async () => {
    const fixture = TestBed.createComponent(Welcome);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    button(compiled, 'New customer').click();
    fixture.detectChanges();
    button(compiled, 'Start test check-in').click();
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toContain('/check-in');
    const details = TestBed.createComponent(Details);
    details.detectChanges();
    const form = details.nativeElement as HTMLElement;
    expect((form.querySelector('input[name="firstName"]') as HTMLInputElement).value).toBe('Jane');
    expect((form.querySelector('input[name="lastName"]') as HTMLInputElement).value).toBe('Doe');
    expect((form.querySelector('input[name="mobile"]') as HTMLInputElement).value).toBe(
      '650-555-0000',
    );
    expect((form.querySelector('input[name="email"]') as HTMLInputElement).value).toBe(
      'j.doe@example.com',
    );
  });

  it('should prefill Jordan Miller when the tester starts as an existing customer', async () => {
    const fixture = TestBed.createComponent(Welcome);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    button(compiled, 'Existing customer').click();
    fixture.detectChanges();
    button(compiled, 'Start test check-in').click();
    await fixture.whenStable();

    const details = TestBed.createComponent(Details);
    details.detectChanges();
    const form = details.nativeElement as HTMLElement;
    expect((form.querySelector('input[name="firstName"]') as HTMLInputElement).value).toBe(
      'Jordan',
    );
    expect((form.querySelector('input[name="lastName"]') as HTMLInputElement).value).toBe(
      'Miller',
    );
    expect((form.querySelector('input[name="mobile"]') as HTMLInputElement).value).toBe(
      '650-555-3434',
    );
    expect((form.querySelector('input[name="email"]') as HTMLInputElement).value).toBe(
      'j.miller@example.com',
    );
  });
});
