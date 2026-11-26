import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: false,
  template: '<span class="status-badge" [ngClass]="statusClass">{{ displayLabel }}</span>',
  styles: [':host { display: inline-block; }'],
})
export class StatusBadgeComponent {
  @Input({ required: true }) status = '';
  @Input() label = '';

  get statusClass(): string {
    return `status-${this.status.toLowerCase().replaceAll('_', '-')}`;
  }

  get displayLabel(): string {
    return this.label || this.status.toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase()).replaceAll('_', ' ');
  }
}
