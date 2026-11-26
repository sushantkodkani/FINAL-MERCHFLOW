import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirmation-dialog',
  standalone: false,
  template: `
    <div class="modal-backdrop-custom" *ngIf="open" (click)="cancelled.emit()">
      <section class="record-modal confirmation-modal" role="dialog" aria-modal="true" [attr.aria-label]="title" (click)="$event.stopPropagation()">
        <header class="modal-head">
          <div><div class="eyebrow">{{ eyebrow }}</div><h2>{{ title }}</h2></div>
          <button class="close-button" type="button" aria-label="Close" [disabled]="busy" (click)="cancelled.emit()"><i class="bi bi-x-lg"></i></button>
        </header>
        <div class="delete-confirm">
          <p>{{ message }}</p>
          <p *ngIf="details">{{ details }}</p>
          <footer class="modal-actions">
            <button type="button" class="btn btn-light" [disabled]="busy" (click)="cancelled.emit()">{{ cancelLabel }}</button>
            <button type="button" class="btn" [ngClass]="destructive ? 'btn-danger' : 'btn-primary'" [disabled]="busy" (click)="confirmed.emit()">{{ busy ? 'Working…' : confirmLabel }}</button>
          </footer>
        </div>
      </section>
    </div>
  `,
})
export class ConfirmationDialogComponent {
  @Input() open = false;
  @Input() eyebrow = 'CONFIRM ACTION';
  @Input() title = 'Are you sure?';
  @Input() message = '';
  @Input() details = '';
  @Input() confirmLabel = 'Confirm';
  @Input() cancelLabel = 'Cancel';
  @Input() busy = false;
  @Input() destructive = false;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
