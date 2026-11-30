import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { COVER_UNLOCK_KEY, Cover } from './cover/cover';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Cover],
  templateUrl: './app.html',
})
export class App {
  protected readonly unlocked = signal(sessionStorage.getItem(COVER_UNLOCK_KEY) === '1');

  protected unlock(): void {
    sessionStorage.setItem(COVER_UNLOCK_KEY, '1');
    this.unlocked.set(true);
  }
}
