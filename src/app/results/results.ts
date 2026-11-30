import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BrandHeader } from '../brand-header/brand-header';
import { CheckInService } from '../check-in.service';
import { VehicleListing } from '../gm-inventory';
import { RetailStatus } from '../retail-status/retail-status';
import { ShowroomService } from '../showroom.service';

const SWIPE_DISTANCE = 40;

const REWARD_POINTS: Record<string, number> = {
  Equinox: 5000,
  Silverado: 7000,
  Tahoe: 7000,
};

@Component({
  selector: 'app-results',
  imports: [BrandHeader, RetailStatus],
  styleUrls: ['../host.css', '../app.css'],
  templateUrl: './results.html',
})
export class Results {
  private readonly checkIn = inject(CheckInService);
  private readonly router = inject(Router);
  protected readonly showroom = inject(ShowroomService);
  protected readonly panel = signal(0);
  protected readonly dragging = signal(false);
  protected readonly dragOffset = signal(0);
  protected readonly panels = [
    { index: 0, label: 'Photo' },
    { index: 1, label: 'Details' },
    { index: 2, label: 'Incentives' },
  ];
  private drag: { pointerId: number; startX: number; dx: number } | null = null;
  private suppressClick = false;

  constructor() {
    if (!this.checkIn.guest()) {
      void this.router.navigateByUrl('/check-in');
      return;
    }
    if (!this.showroom.brand() || !this.showroom.model() || !this.showroom.trim()) {
      void this.router.navigateByUrl('/check-in/browse');
    }
  }

  protected select(listing: VehicleListing, event?: Event): void {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    if ((event?.target as HTMLElement | undefined)?.closest('button')) {
      return;
    }
    this.panel.set(0);
    this.dragOffset.set(0);
    this.dragging.set(false);
    this.showroom.selectVehicle(listing.id);
  }

  protected rewardPoints(listing: VehicleListing): string {
    const points = REWARD_POINTS[listing.model] ?? 1500;
    return `${points.toLocaleString('en-US')} points`;
  }

  protected detailRows(listing: VehicleListing): { label: string; value: string }[] {
    const rows = [
      { label: 'Year', value: String(listing.year) },
      { label: 'Trim', value: listing.trim },
      { label: 'Color', value: listing.color },
      listing.price
        ? { label: 'Price', value: listing.price }
        : { label: 'Stock', value: listing.stock },
    ];
    return rows.filter((row) => row.value);
  }

  protected trackTransform(): string {
    let offset = this.dragOffset();
    const panel = this.panel();
    if ((panel === 0 && offset > 0) || (panel === 2 && offset < 0)) {
      offset = 0;
    }
    return `translateX(calc(${-panel * 100}% + ${offset}px))`;
  }

  protected onSpace(event: Event, listing: VehicleListing): void {
    if ((event.target as HTMLElement).closest('button')) {
      return;
    }
    event.preventDefault();
    this.select(listing);
  }

  protected showPanel(event: Event, index: number): void {
    event.stopPropagation();
    this.panel.set(index);
  }

  protected nudge(event: Event, listing: VehicleListing, delta: number): void {
    if (this.showroom.selectedId() !== listing.id) {
      return;
    }
    event.preventDefault();
    this.step(delta);
  }

  protected onPointerDown(event: PointerEvent): void {
    if ((event.target as HTMLElement | null)?.closest('button')) {
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    this.drag = { pointerId: event.pointerId, startX: event.clientX, dx: 0 };
    this.dragging.set(true);
    const stage = event.currentTarget as HTMLElement;
    if (typeof stage.setPointerCapture === 'function') {
      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is unavailable in some test environments.
      }
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.drag || this.drag.pointerId !== event.pointerId) {
      return;
    }
    this.drag.dx = event.clientX - this.drag.startX;
    this.dragOffset.set(this.drag.dx);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.drag || this.drag.pointerId !== event.pointerId) {
      return;
    }
    const distance = this.drag.dx;
    this.drag = null;
    this.dragOffset.set(0);
    this.dragging.set(false);
    if (Math.abs(distance) < SWIPE_DISTANCE) {
      return;
    }
    this.suppressClick = true;
    queueMicrotask(() => {
      this.suppressClick = false;
    });
    this.step(distance < 0 ? 1 : -1);
  }

  protected onPointerCancel(event: PointerEvent): void {
    if (!this.drag || this.drag.pointerId !== event.pointerId) {
      return;
    }
    this.drag = null;
    this.dragOffset.set(0);
    this.dragging.set(false);
  }

  protected saveSearch(): void {
    this.showroom.saveSearch();
  }

  protected testDrive(): void {
    this.showroom.requestTestDrive();
  }

  protected back(): void {
    void this.router.navigateByUrl('/check-in/browse');
  }

  private step(delta: number): void {
    const next = this.panel() + delta;
    if (next < 0 || next > 2) {
      return;
    }
    this.panel.set(next);
  }
}
