import { Component, ElementRef, Input, OnChanges } from '@angular/core';
import { environment } from '../../../environments/environment';
import { resolveProductImageCandidates } from '../../utils/product-image-resolver';

@Component({
  selector: 'app-product-image',
  standalone: false,
  host: { '[class.preview-open]': 'zoomOpen' },
  template: `
    <span class="product-image" [style.width.px]="size" [style.height.px]="size" [class.has-image]="!!source && !failed"
      (mouseenter)="openPreview()" (mouseleave)="closePreview()">
      <img *ngIf="source && !failed" [src]="source" [alt]="alt" loading="lazy" decoding="async" (error)="onImageError()">
      <i *ngIf="!source || failed" class="bi bi-box-seam" [style.fontSize.px]="size * .44" aria-hidden="true"></i>
    </span>
    <span *ngIf="hoverPreview && zoomOpen && source && !failed" class="product-image-zoom" aria-hidden="true"
      [style.top.px]="previewTop" [style.left.px]="previewLeft">
      <img [src]="source" [alt]="alt" loading="lazy">
    </span>
  `,
  styles: [`
    :host { position:relative; display:inline-block; flex:0 0 auto; vertical-align:middle; }
    :host(.preview-open) { z-index:1060; }
    .product-image { display:grid; place-items:center; overflow:hidden; box-sizing:border-box; border:1px solid #e5e7eb; border-radius:8px; padding:4px; background:#fff; color:#9ca3af; }
    .product-image img { display:block; width:100%; height:100%; object-fit:contain; }
    .product-image-zoom { position:fixed; z-index:1061; display:grid; width:160px; height:160px; place-items:center; overflow:hidden; border:1px solid #e5e7eb; border-radius:10px; padding:6px; background:#fff; box-shadow:0 12px 32px rgb(17 24 39 / 18%); pointer-events:none; }
    .product-image-zoom img { display:block; width:100%; height:100%; object-fit:contain; }
  `],
})
export class ProductImageComponent implements OnChanges {
  @Input() src: string | null | undefined;
  @Input() alt = 'Product image';
  @Input() size = 40;
  @Input() sku?: string | null;
  @Input() productName?: string | null;
  @Input() categoryName?: string | null;
  @Input() hoverPreview = false;
  failed = false;
  source = '';
  zoomOpen = false;
  previewTop = 8;
  previewLeft = 8;
  private candidates: string[] = [];
  private candidateIndex = 0;

  constructor(private readonly element: ElementRef<HTMLElement>) {}

  ngOnChanges(): void {
    this.failed = false;
    this.zoomOpen = false;
    this.candidateIndex = 0;
    const value = this.src?.trim();
    const preferred = value ? this.resolveSource(value) : '';
    this.candidates = [...new Set([
      ...(preferred ? [preferred] : []),
      ...resolveProductImageCandidates(this.sku, this.productName ?? this.alt, this.categoryName),
    ])];
    this.source = this.candidates[0] ?? '';
    this.failed = !this.source;
  }

  onImageError(): void {
    this.candidateIndex += 1;
    this.source = this.candidates[this.candidateIndex] ?? '';
    this.failed = !this.source;
  }

  openPreview(): void {
    if (!this.hoverPreview || !this.source || this.failed) return;
    const rect = this.element.nativeElement.getBoundingClientRect();
    const width = 160;
    const gap = 10;
    this.previewLeft = rect.right + gap + width <= window.innerWidth
      ? rect.right + gap
      : Math.max(8, rect.left - gap - width);
    this.previewTop = Math.max(8, Math.min(rect.top - 52, window.innerHeight - width - 8));
    this.zoomOpen = true;
  }

  closePreview(): void {
    this.zoomOpen = false;
  }

  private resolveSource(value: string): string {
    if (/^(https?:)?\/\//i.test(value) || value.startsWith('data:') || value.startsWith('blob:')) return value;
    const apiOrigin = environment.apiBaseUrl.replace(/\/api\/?$/, '');
    return `${apiOrigin}/${value.replace(/^\/+/, '')}`;
  }
}
