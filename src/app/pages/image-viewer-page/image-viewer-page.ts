import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import {
  RssDragAxis,
  RssDraggableDirective,
  RssDraggableHandleDirective,
  RssImageItem,
  RssImageViewerComponent,
  RssImageViewerSize,
  RssMagnifierPosition,
  RssPoint,
  RssThumbnailPosition,
} from 'rss-image-viewer';
import { CodeSnippet } from '../../shared/components/code-snippet/code-snippet';
import { JsonSection } from '../../shared/components/json-section/json-section';
import { PlaygroundI18nService } from '../../shared/services/playground-i18n/playground-i18n.service';

type ImageViewerFormMode = 'signal-forms' | 'reactive-forms';

type ImageViewerEvent =
  | { readonly kind: 'initial' }
  | { readonly kind: 'selected'; readonly label: string }
  | { readonly kind: 'lightboxOpened'; readonly label: string }
  | { readonly kind: 'lightboxClosed' }
  | { readonly kind: 'signalSubmitted'; readonly productName: string; readonly coverTitle: string }
  | { readonly kind: 'reactiveSubmitted'; readonly productName: string; readonly coverTitle: string };

@Component({
  selector: 'app-image-viewer-page',
  imports: [
    NgOptimizedImage,
    FormsModule,
    ReactiveFormsModule,
    FormField,
    RssImageViewerComponent,
    RssDraggableDirective,
    RssDraggableHandleDirective,
    CodeSnippet,
    JsonSection,
  ],
  templateUrl: './image-viewer-page.html',
  styleUrl: './image-viewer-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageViewerPage {
  protected readonly i18n = inject(PlaygroundI18nService);

  protected readonly gallery: readonly RssImageItem[] = [
    {
      src: 'img/gallery/harley-dyna.jpg',
      title: 'Harley-Davidson Dyna',
      alt: 'Harley-Davidson Dyna',
    },
    {
      src: 'img/gallery/harley-softail-standard.jpg',
      title: 'Harley-Davidson Softail Standard',
      alt: 'Harley-Davidson Softail Standard',
    },
    {
      src: 'img/gallery/Honda-CB1300-Super-Bol-DOr.jpeg',
      title: 'Honda CB1300 Super Bol D’Or',
      alt: 'Honda CB1300 Super Bol D’Or',
    },
    {
      src: 'img/gallery/midnight-star.jpg',
      title: 'Yamaha Midnight Star',
      alt: 'Yamaha Midnight Star',
    },
    {
      src: 'img/gallery/triumphMY20-Rocket.png',
      title: 'Triumph Rocket 3',
      alt: 'Triumph Rocket 3',
    },
    {
      src: 'img/gallery/yamaha-super-tenere-1200.jpg',
      title: 'Yamaha XT1200Z Super Ténéré',
      alt: 'Yamaha XT1200Z Super Ténéré',
    },
    {
      src: 'img/gallery/honda-cb1300-super-four.jpg',
      title: 'Honda CB1300 Super Four',
      alt: 'Honda CB1300 Super Four',
    },
    {
      src: 'img/gallery/honda-cbx-750f-indy-1992.jpg',
      title: 'Honda CBX 750F Indy 1992',
      alt: 'Honda CBX 750F Indy 1992',
    },
    {
      src: 'img/gallery/yamaha-rd-350r.jpg',
      title: 'Yamaha RD 350R',
      alt: 'Yamaha RD 350R',
    },
    {
      src: 'img/gallery/yamaha-xtz-750-super-tenere.jpg',
      title: 'Yamaha XTZ 750 Super Ténéré',
      alt: 'Yamaha XTZ 750 Super Ténéré',
    },
    {
      src: 'img/gallery/yamaha-xt-600z-tenere.jpg',
      title: 'Yamaha XT 600Z Ténéré',
      alt: 'Yamaha XT 600Z Ténéré',
    },
  ];

  protected readonly selectedIndex = signal<number>(0);
  protected readonly size = signal<RssImageViewerSize>('medium');
  protected readonly thumbnailPosition = signal<RssThumbnailPosition>('left');
  protected readonly enableMagnifier = signal<boolean>(true);
  protected readonly magnifierPosition = signal<RssMagnifierPosition>('right');
  protected readonly magnifierScale = signal<number>(2.5);
  protected readonly enableLightbox = signal<boolean>(true);
  protected readonly enableRotate = signal<boolean>(true);
  protected readonly formMode = signal<ImageViewerFormMode>('signal-forms');

  // Angular 21 Signal Forms (@angular/forms/signals)
  protected readonly productSignalModel = signal({
    productName: 'Harley-Davidson Dyna',
    sku: 'RSS-MOTO-01',
    coverImage: 'img/gallery/harley-dyna.jpg',
  });

  protected readonly productSignalForm = form(this.productSignalModel, (f) => {
    required(f.productName);
    required(f.sku);
    required(f.coverImage);
  });

  // Angular Reactive Forms (@angular/forms)
  protected readonly productReactiveForm = new FormGroup({
    productName: new FormControl('Harley-Davidson Dyna', {
      nonNullable: true,
      validators: [(control) => Validators.required(control)],
    }),
    sku: new FormControl('RSS-MOTO-01', {
      nonNullable: true,
      validators: [(control) => Validators.required(control)],
    }),
    coverImage: new FormControl('img/gallery/harley-dyna.jpg', {
      nonNullable: true,
      validators: [(control) => Validators.required(control)],
    }),
  });

  private readonly reactiveProductValue = toSignal(this.productReactiveForm.valueChanges, {
    initialValue: this.productReactiveForm.getRawValue(),
  });

  private readonly reactiveProductStatus = toSignal(this.productReactiveForm.statusChanges, {
    initialValue: this.productReactiveForm.status,
  });

  private readonly eventState = signal<ImageViewerEvent>({ kind: 'initial' });
  protected readonly lastEvent = computed<string>(() => {
    const t = this.i18n.t().imageViewer;
    const evt = this.eventState();
    switch (evt.kind) {
      case 'selected':
        return `${t.evtSelected} ${evt.label}`;
      case 'lightboxOpened':
        return `${t.evtLightboxOpened} ${evt.label}`;
      case 'lightboxClosed':
        return t.evtLightboxClosed;
      case 'signalSubmitted':
        return `${t.evtSignalSubmitted} ${evt.productName} (${evt.coverTitle})`;
      case 'reactiveSubmitted':
        return `${t.evtReactiveSubmitted} ${evt.productName} (${evt.coverTitle})`;
      default:
        return t.initialEvent;
    }
  });
  protected readonly dragAxis = signal<RssDragAxis | null>(null);
  protected readonly dragConstrained = signal<boolean>(true);
  protected readonly dragPosition = signal<RssPoint>({ x: 0, y: 0 });

  protected readonly activeCoverItem = computed<RssImageItem>(
    () => this.gallery[this.selectedIndex()] ?? this.gallery[0],
  );

  protected readonly isProductFormValid = computed<boolean>(() =>
    this.formMode() === 'signal-forms'
      ? this.productSignalForm().valid()
      : this.reactiveProductStatus() === 'VALID',
  );

  protected readonly viewerStateSnapshot = computed(() => ({
    selectedIndex: this.selectedIndex(),
    activeImage: this.gallery[this.selectedIndex()]?.title ?? null,
    size: this.size(),
    thumbnailPosition: this.thumbnailPosition(),
    enableMagnifier: this.enableMagnifier(),
    magnifierPosition: this.magnifierPosition(),
    magnifierScale: this.magnifierScale(),
    enableLightbox: this.enableLightbox(),
    enableRotate: this.enableRotate(),
    formMode: this.formMode(),
    formValid: this.isProductFormValid(),
    formPayload:
      this.formMode() === 'signal-forms'
        ? this.productSignalModel()
        : this.reactiveProductValue(),
  }));

  protected readonly sizes: readonly RssImageViewerSize[] = [
    'small',
    'medium',
    'large',
    'responsive',
  ];

  protected readonly positions: readonly RssThumbnailPosition[] = [
    'left',
    'right',
    'bottom',
    'top',
    'none',
  ];

  protected readonly magnifierPositions: readonly RssMagnifierPosition[] = [
    'right',
    'left',
    'top',
    'bottom',
    'inside',
  ];

  protected readonly usageSnippet = `import { Component, signal } from '@angular/core';
import { RssImageItem, RssImageViewerComponent } from '@rssbr/image-viewer';

@Component({
  selector: 'app-product-gallery',
  imports: [RssImageViewerComponent],
  template: \`
    <rss-image-viewer
      [images]="gallery"
      [(selectedIndex)]="selectedIndex"
      size="medium"
      thumbnailPosition="left"
      magnifierPosition="right"
      [enableMagnifier]="true"
      [magnifierScale]="2.5"
      [enableLightbox]="true"
      [enableRotate]="true"
      (imageSelected)="onImageSelected($event)"
    />
  \`,
})
export class ProductGalleryComponent {
  protected readonly selectedIndex = signal(0);
  protected readonly gallery: readonly RssImageItem[] = [
    { src: '/assets/photo-1.jpg', title: 'Front View' },
    { src: '/assets/photo-2.jpg', title: 'Side View' },
  ];
}`;

  protected readonly signalFormsSnippet = `import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { RssImageItem, RssImageViewerComponent } from '@rssbr/image-viewer';

@Component({
  selector: 'app-product-signal-form',
  imports: [FormField, RssImageViewerComponent],
  template: \`
    <rss-image-viewer
      [images]="gallery"
      [selectedIndex]="selectedIndex()"
      (selectedIndexChange)="syncCoverFromViewer($event)"
    />

    <form (submit)="onSubmit($event)" novalidate>
      <input type="text" [formField]="productForm.productName" />
      <select [formField]="productForm.coverImage" (change)="syncViewerFromForm()">
        @for (img of gallery; track img.src) {
          <option [value]="img.src">{{ img.title }}</option>
        }
      </select>
      <button type="submit" [disabled]="!productForm().valid()">Save</button>
    </form>
  \`,
})
export class ProductSignalFormComponent {
  protected readonly gallery: readonly RssImageItem[] = [
    { src: '/assets/photo-1.jpg', title: 'Front View' },
    { src: '/assets/photo-2.jpg', title: 'Side View' },
  ];
  protected readonly selectedIndex = signal(0);
  protected readonly model = signal({
    productName: 'Classic Cruiser',
    coverImage: '/assets/photo-1.jpg',
  });
  protected readonly productForm = form(this.model, (f) => {
    required(f.productName);
    required(f.coverImage);
  });

  protected syncCoverFromViewer(index: number): void {
    this.selectedIndex.set(index);
    this.productForm.coverImage().value.set(this.gallery[index]?.src ?? '');
  }

  protected syncViewerFromForm(): void {
    const idx = this.gallery.findIndex((i) => i.src === this.model().coverImage);
    if (idx >= 0) this.selectedIndex.set(idx);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.productForm().valid()) console.log(this.model());
  }
}`;

  protected readonly reactiveFormsSnippet = `import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RssImageItem, RssImageViewerComponent } from '@rssbr/image-viewer';

@Component({
  selector: 'app-product-reactive-form',
  imports: [ReactiveFormsModule, RssImageViewerComponent],
  template: \`
    <rss-image-viewer
      [images]="gallery"
      [selectedIndex]="selectedIndex()"
      (selectedIndexChange)="syncCoverFromViewer($event)"
    />

    <form [formGroup]="productForm" (ngSubmit)="onSubmit()">
      <input type="text" formControlName="productName" />
      <select formControlName="coverImage" (change)="syncViewerFromForm()">
        @for (img of gallery; track img.src) {
          <option [value]="img.src">{{ img.title }}</option>
        }
      </select>
      <button type="submit" [disabled]="productForm.invalid">Save</button>
    </form>
  \`,
})
export class ProductReactiveFormComponent {
  protected readonly gallery: readonly RssImageItem[] = [
    { src: '/assets/photo-1.jpg', title: 'Front View' },
    { src: '/assets/photo-2.jpg', title: 'Side View' },
  ];
  protected readonly selectedIndex = signal(0);
  protected readonly productForm = new FormGroup({
    productName: new FormControl('Classic Cruiser', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    coverImage: new FormControl('/assets/photo-1.jpg', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected syncCoverFromViewer(index: number): void {
    this.selectedIndex.set(index);
    this.productForm.controls.coverImage.setValue(this.gallery[index]?.src ?? '');
  }

  protected syncViewerFromForm(): void {
    const idx = this.gallery.findIndex((i) => i.src === this.productForm.controls.coverImage.value);
    if (idx >= 0) this.selectedIndex.set(idx);
  }

  protected onSubmit(): void {
    if (this.productForm.valid) console.log(this.productForm.getRawValue());
  }
}`;

  protected readonly draggableSnippet = `import { Component } from '@angular/core';
import { RssDraggableDirective, RssDraggableHandleDirective } from '@rssbr/image-viewer';

@Component({
  selector: 'app-floating-card',
  imports: [RssDraggableDirective, RssDraggableHandleDirective],
  template: \`
    <div class="drag-boundary">
      <!-- cdkDrag-style, 100% zero-dependency (no @angular/cdk)! -->
      <div
        class="card"
        rssDraggable
        rssDraggableBoundary=".drag-boundary"
        [rssDraggableLockAxis]="null"
      >
        <div class="card-grip" rssDraggableHandle>⠿ Drag by handle</div>
        <p>Smooth 60 FPS auto-transform (mouse & touch).</p>
      </div>
    </div>
  \`,
})
export class FloatingCardComponent {}`;

  protected onSelectedIndexChange(index: number): void {
    this.selectedIndex.set(index);
    const item = this.gallery.at(index);
    if (item) {
      this.productSignalForm.coverImage().value.set(item.src);
      this.productReactiveForm.controls.coverImage.setValue(item.src);
    }
  }

  protected onCoverImageSelect(src: string): void {
    const idx = this.gallery.findIndex((item) => item.src === src);
    if (idx >= 0) {
      this.selectedIndex.set(idx);
      this.productSignalForm.coverImage().value.set(src);
      this.productReactiveForm.controls.coverImage.setValue(src);
    }
  }

  protected onSignalProductSubmit(event: Event): void {
    event.preventDefault();
    this.productSignalForm.productName().markAsTouched();
    this.productSignalForm.sku().markAsTouched();
    if (!this.productSignalForm().valid()) {
      return;
    }
    const { productName, coverImage } = this.productSignalModel();
    const coverTitle = this.gallery.find((i) => i.src === coverImage)?.title ?? coverImage;
    this.eventState.set({ kind: 'signalSubmitted', productName, coverTitle });
  }

  protected onReactiveProductSubmit(): void {
    this.productReactiveForm.markAllAsTouched();
    if (this.productReactiveForm.invalid) {
      return;
    }
    const { productName, coverImage } = this.productReactiveForm.getRawValue();
    const coverTitle = this.gallery.find((i) => i.src === coverImage)?.title ?? coverImage;
    this.eventState.set({ kind: 'reactiveSubmitted', productName, coverTitle });
  }

  protected onImageSelected(item: RssImageItem): void {
    this.eventState.set({ kind: 'selected', label: item.title ?? item.src });
  }

  protected onLightboxOpened(item: RssImageItem): void {
    this.eventState.set({ kind: 'lightboxOpened', label: item.title ?? item.src });
  }

  protected onLightboxClosed(): void {
    this.eventState.set({ kind: 'lightboxClosed' });
  }
}
