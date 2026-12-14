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
import { CalendarHoliday } from '../../../../../services/UserServices/pms.service';
import { DayHourlySlotView } from '../use-pms-request.component';

@Component({
  selector: 'app-pms-day-schedule-modal',
  standalone: false,
  templateUrl: './pms-day-schedule-modal.component.html',
})
export class PmsDayScheduleModalComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() isOpen = false;
  @Input() selectedDateKey = '';
  @Input() selectedDayBookedUnits = 0;
  @Input() maxDailyItems = 7;
  @Input() selectedDayHoliday?: CalendarHoliday;
  @Input() selectedDayHourlyTimeline: DayHourlySlotView[] = [];
  @Input() isSelectedDateDisabled = false;

  @Output() closed = new EventEmitter<void>();
  @Output() bookSlot = new EventEmitter<string | undefined>();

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