import { Component, ElementRef, forwardRef, inject, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ApiClient } from '../core/api/api-client';
import { Icon } from './icon';

/**
 * Reusable image control for every admin form: upload from disk, edit the
 * picture (rotate, flip, zoom, brightness, contrast, saturation) on a canvas,
 * paste a path, preview and remove.
 */
@Component({
  selector: 'app-image-field',
  imports: [FormsModule, Icon],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ImageField),
      multi: true,
    },
  ],
  template: `
    <div class="imgf">
      <div class="imgf__box">
        @if (value()) {
          <img class="imgf__thumb" [src]="value()" alt="پیش‌نمایش تصویر" />
        } @else {
          <span class="imgf__empty">
            <app-icon name="image" [size]="26" />
            بدون تصویر
          </span>
        }
      </div>

      <div class="imgf__side">
        <input
          class="imgf__url"
          dir="ltr"
          placeholder="مسیر تصویر، مثلا media/products/a.webp"
          [ngModel]="value()"
          (ngModelChange)="setValue($event)"
        />
        <div class="imgf__actions">
          <button type="button" class="imgf__btn imgf__btn--primary" (click)="openPicker()">
            <app-icon name="download" [size]="15" />
            انتخاب و آپلود
          </button>
          @if (value()) {
            <button type="button" class="imgf__btn" (click)="openEditorFromValue()">
              <app-icon name="pen" [size]="15" />
              ویرایش تصویر
            </button>
            <button type="button" class="imgf__btn imgf__btn--danger" (click)="setValue('')">
              <app-icon name="close" [size]="15" />
              حذف
            </button>
          }
        </div>
        <p class="imgf__hint">JPG، PNG یا WebP تا ۵ مگابایت. تصویر پس از آپلود در همین بخش ذخیره می‌شود.</p>
      </div>

      <input
        #file
        type="file"
        class="imgf__file"
        accept="image/jpeg,image/png,image/webp"
        (change)="onFile($event)"
      />
    </div>

    @if (editorOpen()) {
      <div class="imge" role="dialog" aria-modal="true" aria-label="ویرایش تصویر" dir="rtl">
        <div class="imge__backdrop" (click)="closeEditor()" aria-hidden="true"></div>
        <div class="imge__panel">
          <header class="imge__head">
            <h3>ویرایش تصویر</h3>
            <button type="button" class="imge__x" (click)="closeEditor()" aria-label="بستن">
              <app-icon name="close" [size]="18" />
            </button>
          </header>

          <div class="imge__stage">
            <canvas #canvas class="imge__canvas"></canvas>
          </div>

          <div class="imge__controls">
            <div class="imge__row">
              <button type="button" class="imgf__btn" (click)="rotate(90)">
                <app-icon name="refresh" [size]="15" /> چرخش راست
              </button>
              <button type="button" class="imgf__btn" (click)="rotate(-90)">
                <app-icon name="refresh" [size]="15" /> چرخش چپ
              </button>
              <button type="button" class="imgf__btn" (click)="toggleFlip('h')">آینه افقی</button>
              <button type="button" class="imgf__btn" (click)="toggleFlip('v')">آینه عمودی</button>
              <button type="button" class="imgf__btn" (click)="resetEdit()">بازنشانی</button>
            </div>

            <label class="imge__slider">
              <span>بزرگ‌نمایی {{ zoom() }}×</span>
              <input type="range" min="1" max="2.5" step="0.05" [ngModel]="zoom()" (ngModelChange)="setZoom($event)" />
            </label>
            <label class="imge__slider">
              <span>روشنایی {{ brightness() }}٪</span>
              <input type="range" min="40" max="160" step="1" [ngModel]="brightness()" (ngModelChange)="setBrightness($event)" />
            </label>
            <label class="imge__slider">
              <span>کنتراست {{ contrast() }}٪</span>
              <input type="range" min="40" max="160" step="1" [ngModel]="contrast()" (ngModelChange)="setContrast($event)" />
            </label>
            <label class="imge__slider">
              <span>اشباع رنگ {{ saturation() }}٪</span>
              <input type="range" min="0" max="200" step="1" [ngModel]="saturation()" (ngModelChange)="setSaturation($event)" />
            </label>
          </div>

          @if (uploadError()) {
            <p class="imge__error" role="alert">{{ uploadError() }}</p>
          }

          <div class="imge__foot">
            <button type="button" class="imgf__btn imgf__btn--primary" (click)="upload()" [disabled]="uploading()">
              {{ uploading() ? 'در حال آپلود…' : 'آپلود و ذخیره تصویر' }}
            </button>
            <button type="button" class="imgf__btn" (click)="closeEditor()">انصراف</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .imgf {
      display: grid;
      grid-template-columns: 120px minmax(0, 1fr);
      gap: 0.75rem;
      align-items: center;
    }

    .imgf__box {
      width: 120px;
      height: 92px;
      border-radius: 12px;
      border: 1px dashed var(--ry-line-strong, #d9d2bf);
      background: #fbf8ef;
      display: grid;
      place-items: center;
      overflow: hidden;
    }

    .imgf__thumb {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .imgf__empty {
      display: grid;
      justify-items: center;
      gap: 0.2rem;
      font-size: 0.7rem;
      color: var(--ry-muted, #7c857f);
    }

    .imgf__side {
      display: grid;
      gap: 0.4rem;
      min-width: 0;
    }

    .imgf__url {
      width: 100%;
      padding: 0.5rem 0.6rem;
      border: 1px solid var(--ry-line-strong, #d9d2bf);
      border-radius: 9px;
      font: inherit;
      font-size: 0.8rem;
      background: #fff;
    }

    .imgf__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }

    .imgf__btn {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.42rem 0.7rem;
      border: 1px solid var(--ry-line-strong, #d9d2bf);
      border-radius: 9px;
      background: #fffdf7;
      color: var(--ry-ink-soft, #44554a);
      font: inherit;
      font-size: 0.76rem;
      font-weight: 600;
      cursor: pointer;
    }

    .imgf__btn:hover {
      border-color: var(--ry-green, #1c6b3a);
      color: var(--ry-green, #1c6b3a);
    }

    .imgf__btn--primary {
      background: var(--ry-green, #1c6b3a);
      border-color: var(--ry-green, #1c6b3a);
      color: #fff;
    }

    .imgf__btn--primary:hover {
      color: #fff;
      filter: brightness(0.95);
    }

    .imgf__btn--danger {
      background: #fdeeec;
      border-color: #f3c9c3;
      color: #a33222;
    }

    .imgf__btn:disabled {
      opacity: 0.7;
      cursor: progress;
    }

    .imgf__hint {
      margin: 0;
      font-size: 0.68rem;
      color: var(--ry-muted, #7c857f);
      line-height: 1.7;
    }

    .imgf__file {
      display: none;
    }

    .imge {
      position: fixed;
      inset: 0;
      z-index: 2500;
      display: grid;
      place-items: center;
      padding: 1rem;
    }

    .imge__backdrop {
      position: absolute;
      inset: 0;
      background: rgba(6, 24, 14, 0.65);
      backdrop-filter: blur(4px);
    }

    .imge__panel {
      position: relative;
      width: min(100%, 640px);
      max-height: 92vh;
      overflow-y: auto;
      background: #fffdf7;
      border-radius: 20px;
      padding: 1.1rem 1.2rem 1.2rem;
      display: grid;
      gap: 0.8rem;
      box-shadow: 0 40px 90px -40px rgba(4, 20, 11, 0.7);
    }

    .imge__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .imge__head h3 {
      margin: 0;
      font-size: 1rem;
    }

    .imge__x {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid var(--ry-line, #e6e0d0);
      background: transparent;
      display: grid;
      place-items: center;
      cursor: pointer;
    }

    .imge__stage {
      display: grid;
      place-items: center;
      min-height: 220px;
      max-height: 46vh;
      overflow: hidden;
      border-radius: 14px;
      background: repeating-conic-gradient(#eee 0 25%, #fafafa 0 50%) 50% / 20px 20px;
    }

    .imge__canvas {
      max-width: 100%;
      max-height: 46vh;
      border-radius: 10px;
    }

    .imge__controls {
      display: grid;
      gap: 0.5rem;
    }

    .imge__row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }

    .imge__slider {
      display: grid;
      grid-template-columns: 140px 1fr;
      align-items: center;
      gap: 0.6rem;
      font-size: 0.78rem;
      color: var(--ry-ink-soft, #44554a);
    }

    .imge__slider input {
      width: 100%;
      accent-color: var(--ry-green, #1c6b3a);
    }

    .imge__error {
      margin: 0;
      padding: 0.5rem 0.7rem;
      border-radius: 9px;
      background: #fdeeec;
      color: #8a2b1e;
      font-size: 0.8rem;
    }

    .imge__foot {
      display: flex;
      gap: 0.5rem;
    }

    @media (max-width: 560px) {
      .imgf {
        grid-template-columns: 1fr;
      }

      .imgf__box {
        width: 100%;
        height: 150px;
      }

      .imge__slider {
        grid-template-columns: 1fr;
        gap: 0.2rem;
      }
    }
  `,
})
export class ImageField implements ControlValueAccessor {
  private readonly api = inject(ApiClient);
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('file');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

  readonly value = signal('');
  readonly editorOpen = signal(false);
  readonly uploading = signal(false);
  readonly uploadError = signal('');
  readonly zoom = signal(1);
  readonly brightness = signal(100);
  readonly contrast = signal(100);
  readonly saturation = signal(100);
  readonly rotation = signal(0);
  readonly flipH = signal(false);
  readonly flipV = signal(false);

  private image: HTMLImageElement | null = null;
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: string | null | undefined): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setValue(value: string): void {
    this.value.set(value);
    this.onChange(value);
    this.onTouched();
  }

  openPicker(): void {
    const input = this.fileInput()?.nativeElement;
    if (input) {
      input.value = '';
      input.click();
    }
  }

  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.uploadError.set('حجم فایل باید کمتر از ۵ مگابایت باشد.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.openEditor(reader.result as string);
    };
    reader.onerror = () => this.uploadError.set('خواندن فایل ممکن نشد.');
    reader.readAsDataURL(file);
  }

  openEditorFromValue(): void {
    if (!this.value()) {
      return;
    }
    this.openEditor(this.value());
  }

  private openEditor(src: string): void {
    this.uploadError.set('');
    this.resetEdit();
    const image = new Image();
    image.onload = () => {
      this.image = image;
      this.editorOpen.set(true);
      setTimeout(() => this.draw());
    };
    image.onerror = () => {
      this.uploadError.set('بارگذاری تصویر ممکن نشد. از تصویری روی همین سایت استفاده کنید.');
    };
    image.src = src;
  }

  closeEditor(): void {
    this.editorOpen.set(false);
    this.image = null;
  }

  resetEdit(): void {
    this.rotation.set(0);
    this.flipH.set(false);
    this.flipV.set(false);
    this.zoom.set(1);
    this.brightness.set(100);
    this.contrast.set(100);
    this.saturation.set(100);
    this.draw();
  }

  rotate(degrees: number): void {
    this.rotation.update((value) => (value + degrees + 360) % 360);
    this.draw();
  }

  toggleFlip(axis: 'h' | 'v'): void {
    if (axis === 'h') {
      this.flipH.update((value) => !value);
    } else {
      this.flipV.update((value) => !value);
    }
    this.draw();
  }

  setZoom(value: number): void {
    this.zoom.set(Number(value));
    this.draw();
  }

  setBrightness(value: number): void {
    this.brightness.set(Number(value));
    this.draw();
  }

  setContrast(value: number): void {
    this.contrast.set(Number(value));
    this.draw();
  }

  setSaturation(value: number): void {
    this.saturation.set(Number(value));
    this.draw();
  }

  private draw(): void {
    const canvas = this.canvas()?.nativeElement;
    const image = this.image;
    if (!canvas || !image) {
      return;
    }
    const quarter = this.rotation() % 180 !== 0;
    const rotatedWidth = quarter ? image.naturalHeight : image.naturalWidth;
    const rotatedHeight = quarter ? image.naturalWidth : image.naturalHeight;
    const scale = Math.min(1, 1600 / Math.max(rotatedWidth, rotatedHeight));
    const width = Math.max(1, Math.round(rotatedWidth * scale));
    const height = Math.max(1, Math.round(rotatedHeight * scale));
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.filter = `brightness(${this.brightness()}%) contrast(${this.contrast()}%) saturate(${this.saturation()}%)`;
    ctx.translate(width / 2, height / 2);
    ctx.rotate((this.rotation() * Math.PI) / 180);
    ctx.scale((this.flipH() ? -1 : 1) * this.zoom(), (this.flipV() ? -1 : 1) * this.zoom());
    const drawWidth = image.naturalWidth * scale;
    const drawHeight = image.naturalHeight * scale;
    ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  }

  upload(): void {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas) {
      return;
    }
    this.uploading.set(true);
    this.uploadError.set('');
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          this.uploading.set(false);
          this.uploadError.set('ساخت تصویر ممکن نشد.');
          return;
        }
        const file = new File([blob], `image-${Date.now()}.jpg`, { type: 'image/jpeg' });
        this.api.uploadMedia(file).subscribe({
          next: (result) => {
            this.uploading.set(false);
            this.setValue(result.url);
            this.closeEditor();
          },
          error: (error: unknown) => {
            this.uploading.set(false);
            const body = (error as { error?: { message?: string } }).error;
            this.uploadError.set(body?.message ?? 'آپلود تصویر ممکن نشد.');
          },
        });
      },
      'image/jpeg',
      0.92,
    );
  }
}
