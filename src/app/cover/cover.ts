import { Component, output, signal } from '@angular/core';
import { BrandHeader } from '../brand-header/brand-header';

export const COVER_UNLOCK_KEY = 'hello-phone-unlocked';
const COVER_PASSWORD = 'POSSIBLE-yes-999-!@#';

@Component({
  selector: 'app-cover',
  imports: [BrandHeader],
  styleUrls: ['../host.css', '../app.css'],
  templateUrl: './cover.html',
})
export class Cover {
  readonly accepted = output<void>();

  protected readonly password = signal('');
  protected readonly revealed = signal(false);
  protected readonly error = signal('');

  protected toggle(): void {
    this.revealed.update((shown) => !shown);
  }

  protected update(value: string): void {
    this.password.set(value);
    this.error.set('');
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.password() !== COVER_PASSWORD) {
      this.error.set("That password didn't match.");
      return;
    }
    this.accepted.emit();
  }
}
