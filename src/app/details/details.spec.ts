import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../app.routes';
import { CheckInService, TESTER_GUESTS } from '../check-in.service';
import { Details } from './details';

describe('Details', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Details],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should not send a code when the form is invalid', () => {
    const fixture = TestBed.createComponent(Details);
    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const names = [...form.querySelectorAll('input')].map((input) => input.name);
    expect(names).toEqual(['firstName', 'lastName', 'email', 'mobile']);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('First name is required.');
    expect(text).toContain('Enter a 10-digit mobile number.');
    expect(TestBed.inject(CheckInService).guest()).toBeNull();
  });

  it('should leave a field empty when it is focused', () => {
    const fixture = TestBed.createComponent(Details);
    fixture.detectChanges();
    const firstName = fixture.nativeElement.querySelector(
      'input[name="firstName"]',
    ) as HTMLInputElement;
    firstName.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(firstName.value).toBe('');
  });

  it('should point at each name that still differs from the record', () => {
    const checkIn = TestBed.inject(CheckInService);
    checkIn.lookup.set({
      status: 'partial',
      firstNameOnRecord: 'Pat',
      lastNameOnRecord: 'Lee',
    });
    checkIn.draft.set({
      firstName: 'Jordan',
      lastName: 'Miller',
      mobile: '6505553434',
      email: 'j.miller@example.com',
    });
    const fixture = TestBed.createComponent(Details);
    fixture.detectChanges();
    const form = fixture.nativeElement as HTMLElement;
    expect(form.textContent).toContain('On file: Pat');
    expect(form.textContent).toContain('On file: Lee');
    expect(form.querySelectorAll('.name-callout').length).toBe(2);

    const firstName = form.querySelector('input[name="firstName"]') as HTMLInputElement;
    firstName.value = 'pat';
    firstName.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(form.textContent).not.toContain('On file: Pat');
    expect(form.textContent).toContain('On file: Lee');
    expect(form.querySelectorAll('.name-callout').length).toBe(1);
    expect((form.querySelector('input[name="mobile"]') as HTMLInputElement).disabled).toBe(true);
    expect((form.querySelector('input[name="email"]') as HTMLInputElement).disabled).toBe(true);
  });

  it('should point a tester tip at both names on the first existing-customer form', () => {
    const checkIn = TestBed.inject(CheckInService);
    checkIn.tester.set('existing');
    checkIn.draft.set({ ...TESTER_GUESTS.existing });
    const fixture = TestBed.createComponent(Details);
    fixture.detectChanges();
    const form = fixture.nativeElement as HTMLElement;
    const tip = form.querySelector('.tester-name-tip');
    expect(tip?.textContent).toBe('Tester tips: try add typo to the names');
    expect(form.querySelectorAll('.name-callout').length).toBe(0);

    checkIn.lookup.set({
      status: 'partial',
      firstNameOnRecord: 'Pat',
      lastNameOnRecord: 'Lee',
    });
    fixture.detectChanges();
    expect(form.querySelector('.tester-name-tip')).toBeNull();
  });

  it('should format the mobile number while typing', () => {
    const fixture = TestBed.createComponent(Details);
    fixture.detectChanges();
    const mobile = fixture.nativeElement.querySelector(
      'input[name="mobile"]',
    ) as HTMLInputElement;
    mobile.value = '6505553434';
    mobile.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(mobile.value).toBe('650-555-3434');
  });
});
