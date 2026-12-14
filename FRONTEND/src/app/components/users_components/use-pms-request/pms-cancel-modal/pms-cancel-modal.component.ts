import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { PmsRequest } from '../../../../../services/UserServices/pms.service';

@Component({
  selector: 'app-pms-cancel-modal',
  standalone: false,
  templateUrl: './pms-cancel-modal.component.html',
})
export class PmsCancelModalComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() isOpen = false;
  @Input() requestToCancel: PmsRequest | null = null;
  @Input() isCancelling = false;
  @Input() formatSlotRangeFn!: (startDateTime: string | Date, unitCount: number) => string;

  @Output() closed = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<void>();

  @ViewChild('modalOverlay') modalOverlay!: ElementRef<HTMLElement>;

  offsetX = 0;
  offsetY = 0;
  private isDragging = false;
  private startX = 0;
  private startY = 0;

  ngAfterViewInit(): void {
    if (this.modalOverlay?.nativeElement) {
      document.body.appendChild(this.modalOverlay.nativeElement);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen']?.currentValue) {
      this.offsetX = 0;
      this.offsetY = 0;
    }
  }

  ngOnDestroy(): void {
    if (this.modalOverlay?.nativeElement?.parentNode === document.body) {
      document.body.removeChild(this.modalOverlay.nativeElement);
    }
  }

  onHeaderMouseDown(event: MouseEvent): void {
    if ((event.target as HTMLElement).closest('button')) return;
    this.isDragging = true;
    this.startX = event.clientX - this.offsetX;
    this.startY = event.clientY - this.offsetY;

    const onMove = (e: MouseEvent) => {
      if (!this.isDragging) return;
      this.offsetX = e.clientX - this.startX;
      this.offsetY = e.clientY - this.startY;
    };
    const onUp = () => {
      this.isDragging = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }
}