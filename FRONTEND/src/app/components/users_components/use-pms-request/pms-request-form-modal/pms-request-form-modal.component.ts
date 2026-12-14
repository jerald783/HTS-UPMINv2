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
import { FormArray, FormGroup } from '@angular/forms';
import { CalendarHoliday, PmsScheduleSlot } from '../../../../../services/UserServices/pms.service';

@Component({
  selector: 'app-pms-request-form-modal',
  standalone: false,
  templateUrl: './pms-request-form-modal.component.html',
})
export class PmsRequestFormModalComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() isOpen = false;
  @Input() pmsForm!: FormGroup;
  @Input() editingRequestId: number | string | null = null;
  @Input() isSubmitting = false;
  @Input() loggedInEmail = '';
  @Input() todayDateKey = '';
  @Input() maxDailyItems = 7;

  @Input() modalDatePart = '';
  @Input() modalHourPart = '09';
  @Input() modalWindowPreview = '';
  @Input() modalRemainingCapacity = 7;
  @Input() maxAllowedItemsForModal = 7;
  @Input() availableStartHours: any[] = [];

  @Input() alertMessage = '';
  @Input() alertType: 'success' | 'error' | '' = '';
  @Input() dateBlockReason = '';
  @Input() tentativeHolidayNotice: CalendarHoliday | null = null;
  @Input() conflictingSlot: PmsScheduleSlot | null = null;
  @Input() scheduleValidationError = '';

  @Input() formatSlotRangeFn!: (startDateTime: string | Date, unitCount: number) => string;
  @Input() getUnitAssignedSlotLabelFn!: (index: number) => string;

  @Output() closed = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<void>();
  @Output() formReset = new EventEmitter<void>();
  @Output() dateChanged = new EventEmitter<string>();
  @Output() hourChanged = new EventEmitter<string>();
  @Output() equipmentAdded = new EventEmitter<void>();
  @Output() equipmentRemoved = new EventEmitter<number>();

  @ViewChild('modalOverlay') modalOverlay!: ElementRef<HTMLElement>;

  offsetX = 0;
  offsetY = 0;
  private isDragging = false;
  private startX = 0;
  private startY = 0;

  get items(): FormArray {
    return this.pmsForm.get('Items') as FormArray;
  }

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

  isFieldInvalid(fieldName: string): boolean {
    const control = this.pmsForm?.get(fieldName);
    return !!(control && control.touched && control.invalid);
  }

  isItemFieldInvalid(index: number, fieldName: string): boolean {
    const control = this.items?.at(index)?.get(fieldName);
    return !!(control && control.touched && control.invalid);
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