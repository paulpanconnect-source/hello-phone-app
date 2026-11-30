import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../app.routes';
import { CheckInService } from '../check-in.service';
import { ShowroomService } from '../showroom.service';
import { Results } from './results';

describe('Results', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Results],
      providers: [provideRouter(routes)],
    }).compileComponents();
    TestBed.inject(CheckInService).guest.set({
      firstName: 'Alex',
      lastName: 'Kim',
      mobile: '6505553434',
      email: 'alex@example.com',
    });
    const showroom = TestBed.inject(ShowroomService);
    showroom.brand.set('Chevrolet');
    showroom.model.set('Silverado');
    showroom.trim.set('LT');
  });

  function currentView(root: HTMLElement): string {
    return (
      root.querySelector('.vehicle-dots button[aria-current="true"]')?.getAttribute('aria-label') ??
      ''
    );
  }

  function swipe(stage: HTMLElement, from: number, to: number): void {
    const pointer = (type: string, clientX: number) =>
      new PointerEvent(type, { bubbles: true, clientX, pointerId: 1, pointerType: 'touch' });
    stage.dispatchEvent(pointer('pointerdown', from));
    stage.dispatchEvent(pointer('pointermove', to));
    stage.dispatchEvent(pointer('pointerup', to));
  }

  it('should show GM rewards by model', () => {
    expect(rewardText('Equinox', 'LT')).toContain('5,000 points');
    expect(rewardText('Silverado', 'LT')).toContain('7,000 points');
    expect(rewardText('Tahoe', 'LT')).toContain('7,000 points');
  });

  function rewardText(model: string, trim: string): string {
    const showroom = TestBed.inject(ShowroomService);
    showroom.model.set(model);
    showroom.trim.set(trim);
    showroom.selectedId.set('');
    const fixture = TestBed.createComponent(Results);
    fixture.detectChanges();
    const first = (fixture.nativeElement as HTMLElement).querySelector('article') as HTMLElement;
    first.click();
    fixture.detectChanges();
    (first.querySelector('.vehicle-arrow.right') as HTMLButtonElement).click();
    fixture.detectChanges();
    (first.querySelector('.vehicle-arrow.right') as HTMLButtonElement).click();
    fixture.detectChanges();
    return first.querySelector('.vehicle-incentives')?.textContent ?? '';
  }

  it('should slide a selected vehicle from the photo to incentives and back', () => {
    const fixture = TestBed.createComponent(Results);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const first = root.querySelector('article') as HTMLElement;

    first.click();
    fixture.detectChanges();
    expect(first.classList.contains('selected')).toBe(true);
    expect(currentView(first)).toBe('Photo');
    expect(first.querySelector('.vehicle-arrow.right')?.getAttribute('aria-label')).toBe(
      'Next view',
    );
    expect(first.querySelector('.vehicle-facts')?.getAttribute('aria-hidden')).toBe('true');

    (first.querySelector('.vehicle-arrow.right') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(first.classList.contains('selected')).toBe(true);
    expect(currentView(first)).toBe('Details');
    expect(first.textContent).toContain('More details');
    expect(first.querySelector('.vehicle-arrow.left')).toBeTruthy();
    expect(first.querySelector('.vehicle-arrow.right')).toBeTruthy();
    expect(first.textContent).toContain('Stock');

    const stage = first.querySelector('.vehicle-stage') as HTMLElement;
    (first.querySelector('.vehicle-arrow.right') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(first.classList.contains('selected')).toBe(true);
    expect(currentView(first)).toBe('Incentives');
    expect(first.textContent).toContain('Incentives');
    expect(first.querySelector('.vehicle-arrow.left')).toBeTruthy();
    expect(first.querySelector('.vehicle-arrow.right')).toBeNull();
    expect(first.textContent).toContain('Price incentive');
    expect(first.textContent).toContain('$1,500');
    expect(first.textContent).toContain('Cash coupon');
    expect(first.textContent).toContain('$500');
    expect(first.textContent).toContain('GM rewards');
    expect(first.textContent).toContain('7,000 points');
    expect(TestBed.inject(ShowroomService).selectedId()).toBeTruthy();

    swipe(stage, 40, 180);
    fixture.detectChanges();
    expect(currentView(first)).toBe('Details');
    swipe(stage, 40, 180);
    fixture.detectChanges();
    expect(currentView(first)).toBe('Photo');

    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(currentView(first)).toBe('Incentives');
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(currentView(first)).toBe('Details');

    const incentives = [...first.querySelectorAll('.vehicle-dots button')].find(
      (button) => button.getAttribute('aria-label') === 'Incentives',
    ) as HTMLButtonElement;
    incentives.click();
    fixture.detectChanges();
    expect(currentView(first)).toBe('Incentives');
    expect(first.classList.contains('selected')).toBe(true);
  });
});
