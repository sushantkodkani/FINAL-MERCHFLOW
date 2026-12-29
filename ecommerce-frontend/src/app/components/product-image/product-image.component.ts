import { Component, ElementRef, Input, OnChanges } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ProductIllustration, resolveProductIllustration, resolveProductImageCandidates } from '../../utils/product-image-resolver';

@Component({
  selector: 'app-product-image',
  standalone: false,
  host: { '[class.preview-open]': 'zoomOpen' },
  template: `
    <span class="product-image" [style.width.px]="size" [style.height.px]="size" [class.has-image]="!!source && !failed"
      (mouseenter)="openPreview()" (mouseleave)="closePreview()">
      <img *ngIf="source && !failed" [src]="source" [alt]="alt" loading="lazy" decoding="async" (error)="onImageError()">
      <span *ngIf="illustrated" class="product-illustration" [ngClass]="'theme-' + illustration.theme" role="img" [attr.aria-label]="alt">
        <span class="product-illustration-icon"><i class="bi" [ngClass]="'bi-' + illustration.icon" [style.fontSize.px]="illustrationIconSize"></i></span>
        <small *ngIf="size >= 150">{{ alt }}</small>
      </span>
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
    .product-illustration { display:flex; width:100%; height:100%; flex-direction:column; align-items:center; justify-content:center; gap:9px; overflow:hidden; border-radius:6px; color:#354c6d; }
    .product-illustration-icon { display:grid; width:min(62%, 104px); aspect-ratio:1; place-items:center; border:1px solid rgb(255 255 255 / 75%); border-radius:22%; background:rgb(255 255 255 / 72%); box-shadow:0 7px 18px rgb(51 40 32 / 10%); }
    .product-illustration-icon i { line-height:1; }
    .product-illustration small { max-width:90%; overflow:hidden; color:inherit; font-size:10px; font-weight:650; text-overflow:ellipsis; white-space:nowrap; }
    .product-illustration.theme-tech { background:linear-gradient(145deg, #e6edf7, #cbd9ed); color:#344d70; }
    .product-illustration.theme-home { background:linear-gradient(145deg, #f3eadf, #e5d4bd); color:#75583d; }
    .product-illustration.theme-office { background:linear-gradient(145deg, #e9f0e8, #d2e0d1); color:#49634b; }
    .product-illustration.theme-kitchen { background:linear-gradient(145deg, #f5ece4, #ead7c5); color:#80583c; }
    .product-illustration.theme-neutral { background:linear-gradient(145deg, #eeece9, #dedbd6); color:#5f5a54; }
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
  illustrated = false;
  source = '';
  zoomOpen = false;
  previewTop = 8;
  previewLeft = 8;
  illustrationIconSize = 32;
  illustration: ProductIllustration = resolveProductIllustration();
  private candidates: string[] = [];
  private candidateIndex = 0;

  constructor(private readonly element: ElementRef<HTMLElement>) {}

  ngOnChanges(): void {
    this.failed = false;
    this.zoomOpen = false;
    this.candidateIndex = 0;
    const value = this.src?.trim();
    const preferred = value ? this.resolveSource(value) : '';
    const isSeedCatalogProduct = /^DEMO-2026-\d{3}$/i.test(this.sku ?? '')
      || /^(ELEC-1001|ELEC-1002|HOME-2001|OFF-3001)$/i.test(this.sku ?? '');
    const isUploadedImage = /^(blob:|data:)/i.test(value ?? '') || /(?:^|\/)uploads?\//i.test(value ?? '');
    const hasAuthoritativeImage = /^https:\/\/images\.unsplash\.com\//i.test(preferred)
      || /^\/images\//i.test(preferred)
      || isUploadedImage;
    const productName = this.productName ?? this.alt;
    this.illustration = resolveProductIllustration(productName, this.categoryName);
    this.illustrationIconSize = Math.max(18, Math.min(72, this.size * .42));
    const matchingImages = resolveProductImageCandidates(this.sku, productName, this.categoryName);
    this.candidates = [...new Set([
      ...(isUploadedImage ? [preferred] : []),
      ...(isSeedCatalogProduct && !hasAuthoritativeImage ? matchingImages : [preferred, ...matchingImages]),
    ].filter(Boolean))];
    this.source = this.candidates[0] ?? '';
    this.failed = !this.source;
    this.illustrated = this.failed;
  }

  onImageError(): void {
    this.candidateIndex += 1;
    this.source = this.candidates[this.candidateIndex] ?? '';
    this.failed = !this.source;
    this.illustrated = this.failed;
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
