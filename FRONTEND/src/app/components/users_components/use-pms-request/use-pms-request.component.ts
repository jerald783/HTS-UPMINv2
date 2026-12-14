import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CalendarDay, CalendarHoliday, PmsRequest, PmsScheduleSlot, PmsService } from '../../../../services/UserServices/pms.service';
import { Subscription } from 'rxjs';

type CalendarDayWithCapacity = CalendarDay & {
  bookedUnits: number;
};

export interface DayHourlySlotView {
  hour: number;
  hourStr: string;
  timeRangeLabel: string;
  isLunchAfter: boolean;
  isBooked: boolean;
  booking?: PmsScheduleSlot;
  bookingRangeLabel?: string;
  unitPositionLabel?: string;
}

@Component({
  selector: 'app-use-pms-request',
  standalone: false,
  templateUrl: './use-pms-request.component.html',
  styleUrl: './use-pms-request.component.scss'
})
export class UsePmsRequestComponent implements OnInit, OnDestroy {
  isDayModalOpen = false;
  readonly MAX_DAILY_ITEMS = 7;
  readonly VALID_START_HOURS = [9, 10, 11, 13, 14, 15, 16]; // 9:00 AM–12:00 PM & 1:00 PM–5:00 PM

  private clockCheckInterval?: ReturnType<typeof setInterval>;
  private pmsSignalSub?: Subscription;

  pmsForm!: FormGroup;
  myRequests: PmsRequest[] = [];
  allMyRequests: PmsRequest[] = [];
  bookedSlots: PmsScheduleSlot[] = [];

  loggedInEmail = '';
  isModalOpen = false;
  isSubmitting = false;
  editingRequestId: number | string | null = null;

  // Split date & hour controls for the modal
  modalDatePart = '';
  modalHourPart = '09';

  // Cancel modal state
  isCancelModalOpen = false;
  isCancelling = false;
  requestToCancel: PmsRequest | null = null;

  alertMessage = '';
  alertType: 'success' | 'error' | '' = '';
  searchTerm = '';

  // Calendar state
  currentMonthDate: Date = new Date();
  calendarDays: CalendarDayWithCapacity[] = [];
  selectedDateKey: string = this.toLocalDateKey(new Date());
  weekDays: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Conflict, capacity & holiday validation state
  conflictingSlot: PmsScheduleSlot | null = null;
  dateBlockReason = '';
  scheduleValidationError = '';
  tentativeHolidayNotice: CalendarHoliday | null = null;

  // 2026 & 2027 Holidays (Regular, Public, and Tentative)
  holidays: CalendarHoliday[] = [
    // --- 2026 ---
    { dateKey: '2026-01-01', name: "New Year's Day", type: 'Regular Holiday' },
    { dateKey: '2026-02-17', name: 'Chinese New Year', type: 'Public Holiday' },
    { dateKey: '2026-03-16', name: 'Araw ng Dabaw', type: 'Public Holiday' },
    { dateKey: '2026-03-20', name: "Eid'l Fitr", type: 'Regular Holiday' },
    { dateKey: '2026-04-02', name: 'Maundy Thursday', type: 'Regular Holiday' },
    { dateKey: '2026-04-03', name: 'Good Friday', type: 'Regular Holiday' },
    { dateKey: '2026-04-04', name: 'Black Saturday', type: 'Public Holiday' },
    { dateKey: '2026-04-09', name: 'Araw ng Kagitingan', type: 'Regular Holiday' },
    { dateKey: '2026-05-01', name: 'Labor Day', type: 'Regular Holiday' },
    { dateKey: '2026-05-27', name: "Eid'l Adha", type: 'Regular Holiday' },
    { dateKey: '2026-06-12', name: 'Independence Day', type: 'Regular Holiday' },
    { dateKey: '2026-08-21', name: 'Ninoy Aquino Day / Kadayawan', type: 'Public Holiday' },
    { dateKey: '2026-08-31', name: 'National Heroes Day', type: 'Regular Holiday' },
    { dateKey: '2026-11-01', name: "All Saints' Day", type: 'Public Holiday' },
    { dateKey: '2026-11-02', name: "All Souls' Day", type: 'Public Holiday' },
    { dateKey: '2026-11-30', name: 'Bonifacio Day', type: 'Regular Holiday' },
    { dateKey: '2026-12-08', name: 'Feast of the Immaculate Conception', type: 'Public Holiday' },
    { dateKey: '2026-12-24', name: 'Christmas Eve', type: 'Public Holiday' },
    { dateKey: '2026-12-25', name: 'Christmas Day', type: 'Regular Holiday' },
    { dateKey: '2026-12-30', name: 'Rizal Day', type: 'Regular Holiday' },
    { dateKey: '2026-12-31', name: 'Last Day of the Year', type: 'Public Holiday' },

    // --- 2027 ---
    { dateKey: '2027-01-01', name: "New Year's Day", type: 'Regular Holiday' },
    { dateKey: '2027-02-06', name: 'Chinese New Year', type: 'Public Holiday' },
    { dateKey: '2027-03-10', name: "Eid'l Fitr (Tentative)", type: 'Tentative Holiday' },
    { dateKey: '2027-03-16', name: 'Araw ng Dabaw (Tentative)', type: 'Tentative Holiday' },
    { dateKey: '2027-03-25', name: 'Maundy Thursday', type: 'Regular Holiday' },
    { dateKey: '2027-03-26', name: 'Good Friday', type: 'Regular Holiday' },
    { dateKey: '2027-03-27', name: 'Black Saturday', type: 'Public Holiday' },
    { dateKey: '2027-04-09', name: 'Araw ng Kagitingan', type: 'Regular Holiday' },
    { dateKey: '2027-05-01', name: 'Labor Day', type: 'Regular Holiday' },
    { dateKey: '2027-05-17', name: "Eid'l Adha (Tentative)", type: 'Tentative Holiday' },
    { dateKey: '2027-06-12', name: 'Independence Day', type: 'Regular Holiday' },
    { dateKey: '2027-08-20', name: 'Kadayawan Festival (Tentative)', type: 'Tentative Holiday' },
    { dateKey: '2027-08-21', name: 'Ninoy Aquino Day', type: 'Public Holiday' },
    { dateKey: '2027-08-30', name: 'National Heroes Day', type: 'Regular Holiday' },
    { dateKey: '2027-11-01', name: "All Saints' Day", type: 'Public Holiday' },
    { dateKey: '2027-11-02', name: "All Souls' Day", type: 'Public Holiday' },
    { dateKey: '2027-11-30', name: 'Bonifacio Day', type: 'Regular Holiday' },
    { dateKey: '2027-12-08', name: 'Feast of the Immaculate Conception', type: 'Public Holiday' },
    { dateKey: '2027-12-24', name: 'Christmas Eve', type: 'Public Holiday' },
    { dateKey: '2027-12-25', name: 'Christmas Day', type: 'Regular Holiday' },
    { dateKey: '2027-12-30', name: 'Rizal Day', type: 'Regular Holiday' },
    { dateKey: '2027-12-31', name: 'Last Day of the Year', type: 'Public Holiday' }
  ];

  constructor(
    private fb: FormBuilder,
    private pmsService: PmsService
  ) {}

  get isTodayPastCutoff(): boolean {
    return new Date().getHours() >= 17; // 5:00 PM (17:00) or later
  }

  get todayDateKey(): string {
    return this.toLocalDateKey(new Date());
  }

  ngOnInit(): void {
    this.loggedInEmail = this.getLoggedInUserEmail();
    this.initForm();
    this.buildCalendar();
    this.loadSchedule();

    if (this.loggedInEmail) {
      this.loadMyRequests();
    }

    // Start SignalR and auto-refresh schedule & requests when any change occurs
    this.pmsService.startConnection();
    this.pmsSignalSub = this.pmsService.pmsChanged$.subscribe(() => {
      this.loadSchedule();
      if (this.loggedInEmail) {
        this.loadMyRequests();
      }
    });

    this.clockCheckInterval = setInterval(() => {
      this.enforceCutoffIfPast5Pm();
    }, 15000);
  }

  ngOnDestroy(): void {
    this.pmsSignalSub?.unsubscribe();
    if (this.clockCheckInterval) {
      clearInterval(this.clockCheckInterval);
    }
    document.body.style.overflow = '';
  }

  private enforceCutoffIfPast5Pm(): void {
    if (!this.isTodayPastCutoff) return;

    const todayKey = this.todayDateKey;
    const todayCell = this.calendarDays.find((d) => d.dateKey === todayKey);
    if (todayCell && !todayCell.isDisabled) {
      this.buildCalendar();
    }

    if (this.isDayModalOpen && this.selectedDateKey === todayKey) {
      this.closeDayModal();
      this.showAlert('Booking for today is closed because it is past 5:00 PM.', 'error');
    }

    if (this.isModalOpen && this.modalDatePart === todayKey) {
      this.closeModal();
      this.showAlert('Booking for today is closed because it is past 5:00 PM.', 'error');
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isCancelModalOpen && !this.isCancelling) {
      this.closeCancelModal();
      return;
    }
    if (this.isModalOpen && !this.isSubmitting) {
      this.closeModal();
      return;
    }
    if (this.isDayModalOpen) {
      this.closeDayModal();
    }
  }

  private getLoggedInUserEmail(): string {
    const stores = [localStorage, sessionStorage];
    const directKeys = ['email', 'Email', 'userEmail', 'user_email', 'loggedInEmail'];

    for (const store of stores) {
      for (const key of directKeys) {
        const val = store.getItem(key);
        if (val && val.includes('@')) {
          return val.replace(/^"|"$/g, '').trim();
        }
      }

      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (!key) continue;
        const raw = store.getItem(key);
        if (!raw) continue;

        if (raw.startsWith('{')) {
          try {
            const obj = JSON.parse(raw);
            const foundEmail =
              obj.email ||
              obj.Email ||
              obj.userEmail ||
              obj.user?.email ||
              obj.user?.Email ||
              obj.data?.email ||
              obj.data?.Email;
            if (foundEmail && typeof foundEmail === 'string' && foundEmail.includes('@')) {
              return foundEmail.trim();
            }
          } catch {}
        } else if (raw.split('.').length === 3) {
          try {
            const payload = JSON.parse(atob(raw.split('.')[1]));
            const jwtEmail =
              payload.email ||
              payload.Email ||
              payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'];
            if (jwtEmail && typeof jwtEmail === 'string' && jwtEmail.includes('@')) {
              return jwtEmail.trim();
            }
          } catch {}
        }
      }
    }

    return '';
  }

  get selectedDayHourlyTimeline(): DayHourlySlotView[] {
    const occupiedMap = new Map<number, { booking: PmsScheduleSlot; unitIdx: number; totalUnits: number }>();
    const isTargetToday = this.selectedDateKey === this.todayDateKey;
    const currentHour = new Date().getHours();

    for (const booking of this.selectedDayBookings) {
      const totalUnits = Math.max(1, booking.UnitCount || 1);
      const hours = this.getSlotHours(booking.PreferredDateTime, totalUnits);
      hours.forEach((h, idx) => {
        occupiedMap.set(h, { booking, unitIdx: idx + 1, totalUnits });
      });
    }

    return this.VALID_START_HOURS.map((hour) => {
      const hourStr = String(hour).padStart(2, '0');
      const hit = occupiedMap.get(hour);
      const isPassedToday = !hit && isTargetToday && hour <= currentHour;

      return {
        hour,
        hourStr,
        timeRangeLabel: `${this.formatHour(hour)} – ${this.formatHour(hour + 1)}`,
        isLunchAfter: hour === 11,
        isBooked: !!hit || isPassedToday,
        booking: hit?.booking,
        bookingRangeLabel: hit ? this.formatSlotRange(hit.booking.PreferredDateTime, hit.totalUnits) : undefined,
        unitPositionLabel: hit ? `Unit ${hit.unitIdx} of ${hit.totalUnits}` : undefined
      };
    });
  }

  // --- Slot & Capacity Helpers (1 hr/item, 9-12 AM & 1-5 PM, Max 7/day) ---

  getSlotHours(startDateTime: string | Date, unitCount: number): number[] {
    const dt = new Date(startDateTime);
    if (isNaN(dt.getTime()) || unitCount <= 0) return [];

    let currentHour = dt.getHours();
    if (currentHour < 9 || currentHour === 12 || currentHour >= 17) return [];

    const hours: number[] = [];
    for (let i = 0; i < unitCount; i++) {
      if (currentHour === 12) {
        currentHour = 13; // Skip 12:00 PM – 1:00 PM lunch break
      }
      if (currentHour >= 17) {
        return []; // Exceeds 5:00 PM daily cutoff
      }
      hours.push(currentHour);
      currentHour++;
    }
    return hours;
  }

  formatSlotRange(startDateTime: string | Date, unitCount: number): string {
    const count = Math.max(1, unitCount || 1);
    const slots = this.getSlotHours(startDateTime, count);
    if (slots.length === 0) {
      const dt = new Date(startDateTime);
      return isNaN(dt.getTime())
        ? ''
        : dt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    return `${this.formatHour(slots[0])} – ${this.formatHour(slots[slots.length - 1] + 1)}`;
  }

  getUnitAssignedSlotLabel(index: number): string {
    if (!this.modalDatePart || !this.modalHourPart) return '';
    const slots = this.getSlotHours(`${this.modalDatePart}T${this.modalHourPart}:00`, index + 1);
    if (slots[index] === undefined) {
      return 'Exceeds 5:00 PM cutoff';
    }
    return `${this.formatHour(slots[index])} – ${this.formatHour(slots[index] + 1)}`;
  }

  private formatHour(hour24: number): string {
    const period = hour24 >= 12 ? 'PM' : 'AM';
    const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    return `${h12}:00 ${period}`;
  }

  get selectedDayBookedUnits(): number {
    return this.selectedDayBookings.reduce((sum, b) => sum + (b.UnitCount || 0), 0);
  }

  get modalRemainingCapacity(): number {
    if (!this.modalDatePart) return this.MAX_DAILY_ITEMS;

    const bookingsOnDate = this.bookedSlots.filter((s) => {
      if (this.editingRequestId !== null && String(s.Id) === String(this.editingRequestId)) {
        return false;
      }
      const d = new Date(s.PreferredDateTime);
      return !isNaN(d.getTime()) && this.toLocalDateKey(d) === this.modalDatePart;
    });

    const usedUnits = bookingsOnDate.reduce((sum, b) => sum + (b.UnitCount || 0), 0);
    return Math.max(0, this.MAX_DAILY_ITEMS - usedUnits);
  }

  get maxAllowedItemsForModal(): number {
    return Math.max(1, Math.min(this.MAX_DAILY_ITEMS, this.modalRemainingCapacity));
  }

  get modalWindowPreview(): string {
    if (!this.modalDatePart || !this.modalHourPart) return '';
    const count = this.items?.length || 1;
    const slots = this.getSlotHours(`${this.modalDatePart}T${this.modalHourPart}:00`, count);
    if (slots.length < count) return '';
    const spansLunch = slots[0] <= 11 && slots[slots.length - 1] >= 13;
    const lunchNote = spansLunch ? ' • excl. 12–1 PM lunch' : '';
    return `${this.formatHour(slots[0])} – ${this.formatHour(slots[slots.length - 1] + 1)} (${count} hr${count > 1 ? 's' : ''}${lunchNote})`;
  }

  private getOccupiedHourMapOnModalDate(): Map<number, PmsScheduleSlot> {
    const occupied = new Map<number, PmsScheduleSlot>();
    if (!this.modalDatePart) return occupied;

    const bookingsOnDate = this.bookedSlots.filter((s) => {
      if (this.editingRequestId !== null && String(s.Id) === String(this.editingRequestId)) {
        return false;
      }
      const d = new Date(s.PreferredDateTime);
      return !isNaN(d.getTime()) && this.toLocalDateKey(d) === this.modalDatePart;
    });

    for (const booking of bookingsOnDate) {
      const hours = this.getSlotHours(booking.PreferredDateTime, Math.max(1, booking.UnitCount || 1));
      for (const h of hours) {
        occupied.set(h, booking);
      }
    }

    return occupied;
  }

  get availableStartHours() {
    const occupied = this.getOccupiedHourMapOnModalDate();
    const neededCount = this.items?.length || 1;
    const baseDate = this.modalDatePart || this.selectedDateKey || '2026-01-01';
    const isTargetToday = baseDate === this.todayDateKey;
    const currentHour = new Date().getHours();

    return this.VALID_START_HOURS.map((hour) => {
      const hourStr = String(hour).padStart(2, '0');
      const isPastHourToday = isTargetToday && hour <= currentHour;
      const candidateSlots = this.getSlotHours(`${baseDate}T${hourStr}:00`, neededCount);
      const exceedsCutoff = candidateSlots.length < neededCount;
      const hasOverlap = candidateSlots.some((h) => occupied.has(h));

      let statusTag = '';
      if (isPastHourToday) {
        statusTag = '(Passed)';
      } else if (occupied.has(hour)) {
        statusTag = '(Booked)';
      } else if (hasOverlap) {
        statusTag = '(Overlaps next booking)';
      } else if (exceedsCutoff) {
        statusTag = '(Exceeds 5:00 PM)';
      }

      return {
        hour,
        hourStr,
        label: this.formatHour(hour),
        isDisabled: isPastHourToday || hasOverlap || exceedsCutoff,
        statusTag
      };
    });
  }

  onModalDateChange(newDate: string): void {
    if (newDate === this.todayDateKey && this.isTodayPastCutoff) {
      this.closeModal();
      this.showAlert('Booking for today is closed because it is past 5:00 PM.', 'error');
      return;
    }

    this.modalDatePart = newDate;
    this.syncPreferredDateTimeControl();
  }

  onModalHourChange(newHour: string): void {
    this.modalHourPart = newHour;
    this.syncPreferredDateTimeControl();
  }

  private syncPreferredDateTimeControl(): void {
    if (this.modalDatePart && this.modalHourPart) {
      this.pmsForm.patchValue({
        PreferredDateTime: `${this.modalDatePart}T${this.modalHourPart}:00`
      });
    } else {
      this.pmsForm.patchValue({ PreferredDateTime: '' });
    }
  }

  // --- Modal Controls (Create & Edit) ---

  openModal(prefillDateKey?: string, prefillHourStr?: string): void {
    const targetDate = prefillDateKey || this.selectedDateKey;

    if (targetDate === this.todayDateKey && this.isTodayPastCutoff) {
      this.closeModal();
      this.closeDayModal();
      this.showAlert('Booking for today is closed because it is past 5:00 PM. Please select another weekday.', 'error');
      return;
    }

    this.editingRequestId = null;
    this.alertMessage = '';
    this.resetForm();

    if (!this.loggedInEmail) {
      this.loggedInEmail = this.getLoggedInUserEmail();
      if (this.loggedInEmail) {
        this.pmsForm.patchValue({ Email: this.loggedInEmail });
      }
    }

    if (targetDate) {
      this.selectedDateKey = targetDate;
      this.modalDatePart = targetDate;

      if (prefillHourStr) {
        this.modalHourPart = prefillHourStr;
      } else {
        const firstOpen = this.availableStartHours.find((opt) => !opt.isDisabled);
        this.modalHourPart = firstOpen ? firstOpen.hourStr : '09';
      }

      this.syncPreferredDateTimeControl();
    }

    this.validateSelectedDateTime(this.pmsForm.get('PreferredDateTime')?.value);
    this.isModalOpen = true;
    this.syncBodyScrollLock();
  }

  openEditModal(req: PmsRequest): void {
    const reqId = (req as any).Id ?? (req as any).id;
    this.editingRequestId = reqId ?? null;
    this.alertMessage = '';
    this.conflictingSlot = null;
    this.dateBlockReason = '';
    this.scheduleValidationError = '';
    this.tentativeHolidayNotice = null;

    // Rebuild FormArray with the request's equipment items
    this.items.clear();
    const units = req.Items && req.Items.length > 0 ? req.Items : [{} as any];
    for (const unit of units) {
      this.items.push(
        this.fb.group({
          ParNumber: [unit.ParNumber || '', Validators.required],
          EquipmentTypeBrand: [unit.EquipmentTypeBrand || '', Validators.required],
          PropertyAssetTag: [unit.PropertyAssetTag || '', Validators.required],
          ReasonRemarks: [unit.ReasonRemarks || '', Validators.required]
        })
      );
    }

    const formattedDateTime = this.toDatetimeLocalValue(req.PreferredDateTime);
    if (formattedDateTime.includes('T')) {
      const [dPart, tPart] = formattedDateTime.split('T');
      this.modalDatePart = dPart;
      this.modalHourPart = tPart.substring(0, 2);
    }

    this.pmsForm.patchValue({
      Email: req.Email || this.loggedInEmail || '',
      EndUserCustodian: req.EndUserCustodian || '',
      OfficeLocation: req.OfficeLocation || '',
      PreferredDateTime: formattedDateTime
    });

    this.validateSelectedDateTime(formattedDateTime);
    this.isModalOpen = true;
    this.syncBodyScrollLock();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.editingRequestId = null;
    this.syncBodyScrollLock();
  }

  // --- Cancel Modal Controls ---

  canModifyRequest(req: PmsRequest): boolean {
    const status = (req.Status || 'Pending').trim().toLowerCase();
    const blockedStatuses = ['completed', 'in progress', 'inprogress', 'cancelled', 'rejected'];
    return !blockedStatuses.includes(status);
  }

  openCancelModal(req: PmsRequest): void {
    if (!this.canModifyRequest(req)) {
      this.showAlert(`Cannot cancel a request that is already ${req.Status}.`, 'error');
      return;
    }
    this.requestToCancel = req;
    this.isCancelModalOpen = true;
    this.syncBodyScrollLock();
  }

  closeCancelModal(): void {
    this.isCancelModalOpen = false;
    this.requestToCancel = null;
    this.syncBodyScrollLock();
  }

  confirmCancelRequest(): void {
    const reqId = this.requestToCancel?.Id ?? (this.requestToCancel as any)?.id;
    if (!reqId) return;

    this.isCancelling = true;
    this.pmsService.updateRequestStatus(Number(reqId), 'Cancelled').subscribe({
      next: (res) => {
        this.isCancelling = false;
        this.closeCancelModal();
        this.showAlert(res?.message || 'PMS request cancelled.', 'success');
        this.loadMyRequests();
        this.loadSchedule();
      },
      error: (err) => {
        this.isCancelling = false;
        this.showAlert(err?.error?.message || 'Unable to cancel PMS request.', 'error');
      }
    });
  }

  private toDatetimeLocalValue(dateValue: string | Date | undefined): string {
    if (!dateValue) return '';
    const d = new Date(dateValue);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  // --- Form Setup & Helpers ---

  initForm(): void {
    this.pmsForm = this.fb.group({
      Email: [this.loggedInEmail, [Validators.required, Validators.email]],
      EndUserCustodian: ['', Validators.required],
      OfficeLocation: ['', Validators.required],
      PreferredDateTime: ['', Validators.required],
      Items: this.fb.array([this.createEquipmentGroup()])
    });

    this.pmsForm.get('PreferredDateTime')?.valueChanges.subscribe((val: string) => {
      this.validateSelectedDateTime(val);
      if (val) {
        const picked = new Date(val);
        if (!isNaN(picked.getTime())) {
          this.selectedDateKey = this.toLocalDateKey(picked);
          this.currentMonthDate = new Date(picked.getFullYear(), picked.getMonth(), 1);
          this.buildCalendar();
        }
      }
    });
  }

  createEquipmentGroup(): FormGroup {
    return this.fb.group({
      ParNumber: ['', Validators.required],
      EquipmentTypeBrand: ['', Validators.required],
      PropertyAssetTag: ['', Validators.required],
      ReasonRemarks: ['', Validators.required]
    });
  }

  get items(): FormArray {
    return this.pmsForm.get('Items') as FormArray;
  }

  addEquipment(): void {
    if (this.items.length >= this.maxAllowedItemsForModal) {
      return;
    }
    this.items.push(this.createEquipmentGroup());
    this.validateSelectedDateTime(this.pmsForm.get('PreferredDateTime')?.value);
  }

  removeEquipment(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
      this.validateSelectedDateTime(this.pmsForm.get('PreferredDateTime')?.value);
    }
  }

  resetForm(): void {
    this.alertMessage = '';
    this.conflictingSlot = null;
    this.dateBlockReason = '';
    this.scheduleValidationError = '';
    this.tentativeHolidayNotice = null;
    this.initForm();

    this.modalDatePart = this.selectedDateKey || this.toLocalDateKey(new Date());
    const firstOpen = this.availableStartHours.find((opt) => !opt.isDisabled);
    this.modalHourPart = firstOpen ? firstOpen.hourStr : '09';
    this.syncPreferredDateTimeControl();
  }

  applyFilter(filterValue: any): void {
    const raw =
      typeof filterValue === 'string'
        ? filterValue
        : filterValue?.query ?? filterValue?.value ?? filterValue?.term ?? '';
    this.searchTerm = String(raw).trim().toLowerCase();
    this.filterMyRequests();
  }

  private filterMyRequests(): void {
    if (!this.searchTerm) {
      this.myRequests = [...this.allMyRequests];
      return;
    }

    this.myRequests = this.allMyRequests.filter((req) => {
      const matchesRequestFields = [
        req.Id,
        req.EndUserCustodian,
        req.Email,
        req.OfficeLocation,
        req.Status,
        req.PreferredDateTime,
      ].some((val) => String(val ?? '').toLowerCase().includes(this.searchTerm));

      const matchesItems = (req.Items || []).some((item) =>
        [
          item.ParNumber,
          item.PropertyAssetTag,
          item.EquipmentTypeBrand,
          item.ReasonRemarks,
        ].some((val) => String(val ?? '').toLowerCase().includes(this.searchTerm))
      );

      return matchesRequestFields || matchesItems;
    });
  }

  loadMyRequests(): void {
    if (!this.loggedInEmail) return;

    this.pmsService.getRequestsByUser(this.loggedInEmail, 500, 0).subscribe({
      next: (response) => {
        this.allMyRequests = response?.data || [];
        this.filterMyRequests();
      },
      error: () => this.showAlert('Unable to load your PMS requests.', 'error')
    });
  }

  loadSchedule(): void {
    this.pmsService.getBookedSchedule().subscribe({
      next: (slots) => {
        this.bookedSlots = slots;
        this.buildCalendar();
        this.validateSelectedDateTime(this.pmsForm.get('PreferredDateTime')?.value);
      },
      error: () => this.showAlert('Unable to load PMS calendar schedule.', 'error')
    });
  }

  // --- Calendar & Holiday Helpers ---

  toLocalDateKey(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  getHolidayByDateKey(dateKey: string): CalendarHoliday | undefined {
    return this.holidays.find((h) => h.dateKey === dateKey);
  }

  isWeekendDate(date: Date): boolean {
    const day = date.getDay();
    return day === 0 || day === 6;
  }

  // changeMonth(offset: number): void {
  //   this.currentMonthDate = new Date(
  //     this.currentMonthDate.getFullYear(),
  //     this.currentMonthDate.getMonth() + offset,
  //     1
  //   );
  //   this.buildCalendar();
  // }

  // goToToday(): void {
  //   const today = new Date();
  //   this.currentMonthDate = new Date(today.getFullYear(), today.getMonth(), 1);
  //   this.selectedDateKey = this.toLocalDateKey(today);
  //   this.buildCalendar();
  // }

  selectCalendarDay(day: CalendarDayWithCapacity): void {
    if (day.isDisabled) {
      return;
    }

    this.selectedDateKey = day.dateKey;
    this.modalDatePart = day.dateKey;
    this.syncPreferredDateTimeControl();
    this.openDayModal(day.dateKey);
  }

  openDayModal(dateKey: string): void {
    if (dateKey === this.todayDateKey && this.isTodayPastCutoff) {
      this.closeDayModal();
      this.showAlert('Booking for today is closed because it is past 5:00 PM.', 'error');
      return;
    }

    this.selectedDateKey = dateKey;
    this.isDayModalOpen = true;
    this.syncBodyScrollLock();
  }

  closeDayModal(): void {
    this.isDayModalOpen = false;
    this.syncBodyScrollLock();
  }

  private syncBodyScrollLock(): void {
    const anyModalOpen = this.isModalOpen || this.isCancelModalOpen || this.isDayModalOpen;
    document.body.style.overflow = anyModalOpen ? 'hidden' : '';
  }

  bookAtSpecificHour(hourStr?: string): void {
    const targetDate = this.selectedDateKey;
    this.closeDayModal();
    this.openModal(targetDate, hourStr);
  }

  get selectedDayBookings(): PmsScheduleSlot[] {
    return this.bookedSlots.filter((slot) => {
      const d = new Date(slot.PreferredDateTime);
      return !isNaN(d.getTime()) && this.toLocalDateKey(d) === this.selectedDateKey;
    });
  }

  get selectedDayHoliday(): CalendarHoliday | undefined {
    return this.getHolidayByDateKey(this.selectedDateKey);
  }

  onSubmit(): void {
    if (this.pmsForm.invalid) {
      this.pmsForm.markAllAsTouched();
      return;
    }

    if (this.dateBlockReason) {
      this.showAlert(this.dateBlockReason, 'error');
      return;
    }

    if (this.scheduleValidationError || this.conflictingSlot) {
      this.showAlert(
        this.scheduleValidationError || 'Selected date & time conflicts with an existing PMS schedule.',
        'error'
      );
      return;
    }

    this.isSubmitting = true;
    const payload: PmsRequest = this.pmsForm.getRawValue();

    if (this.editingRequestId !== null) {
      this.pmsService.updateRequest(this.editingRequestId, payload).subscribe({
        next: (res) => {
          this.resetForm();
          this.isSubmitting = false;
          this.closeModal();
          this.showAlert(res?.message || 'PMS request updated successfully.', 'success');
          this.loadMyRequests();
          this.loadSchedule();
        },
        error: (err) => {
          this.isSubmitting = false;
          this.showAlert(err?.error?.message || 'Failed to update request. Check API connection.', 'error');
        }
      });
      return;
    }

    this.pmsService.submitRequest(payload).subscribe({
      next: (res) => {
        if (payload.Email) {
          this.loggedInEmail = payload.Email.trim();
        }

        this.resetForm();
        this.isSubmitting = false;
        this.closeModal();
        this.showAlert(res.message || 'PMS request submitted successfully.', 'success');
        this.loadMyRequests();
        this.loadSchedule();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.showAlert(err?.error?.message || 'Failed to submit request. Check API connection.', 'error');
      }
    });
  }

  private showAlert(message: string, type: 'success' | 'error'): void {
    this.alertMessage = message;
    this.alertType = type;
    setTimeout(() => {
      this.alertMessage = '';
      this.alertType = '';
    }, 4500);
  }

  onDatePickerChange(newDateStr: string): void {
    if (!newDateStr) return;
    const parts = newDateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return;

    const [year, month] = parts;
    this.currentMonthDate = new Date(year, month - 1, 1);
    this.selectedDateKey = newDateStr;
    this.modalDatePart = newDateStr;
    this.buildCalendar();
    this.syncPreferredDateTimeControl();
  }

  buildCalendar(): void {
    const year = this.currentMonthDate.getFullYear();
    const month = this.currentMonthDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const startDayOfWeek = firstDayOfMonth.getDay();
    const startDate = new Date(year, month, 1 - startDayOfWeek);

    const todayKey = this.todayDateKey;
    const past5PmToday = this.isTodayPastCutoff;
    const days: CalendarDayWithCapacity[] = [];

    for (let i = 0; i < 42; i++) {
      const cellDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
      const key = this.toLocalDateKey(cellDate);
      const isToday = key === todayKey;
      const isPastDate = key < todayKey || (isToday && past5PmToday);
      const isWeekend = this.isWeekendDate(cellDate);
      const holiday = this.getHolidayByDateKey(key);

      const isNonWorkingHoliday =
        holiday?.type === 'Regular Holiday' || holiday?.type === 'Public Holiday';

      const dayBookings = this.bookedSlots.filter((slot) => {
        const slotDate = new Date(slot.PreferredDateTime);
        return !isNaN(slotDate.getTime()) && this.toLocalDateKey(slotDate) === key;
      });

      const bookedUnits = dayBookings.reduce((sum, b) => sum + (b.UnitCount || 0), 0);

      days.push({
        date: cellDate,
        dateKey: key,
        dayNumber: cellDate.getDate(),
        isCurrentMonth: cellDate.getMonth() === month,
        isToday,
        isWeekend,
        isDisabled: isPastDate || isWeekend || isNonWorkingHoliday,
        holiday,
        bookings: dayBookings,
        bookedUnits
      });
    }

    this.calendarDays = days;
  }

  get isSelectedDateDisabled(): boolean {
    if (!this.selectedDateKey || this.selectedDateKey < this.todayDateKey) {
      return true;
    }

    if (this.selectedDateKey === this.todayDateKey && this.isTodayPastCutoff) {
      return true;
    }

    const [y, m, d] = this.selectedDateKey.split('-').map(Number);
    if (!y || !m || !d) return true;

    const dateObj = new Date(y, m - 1, d);
    const holiday = this.getHolidayByDateKey(this.selectedDateKey);
    const isNonWorking = holiday?.type === 'Regular Holiday' || holiday?.type === 'Public Holiday';
    return this.isWeekendDate(dateObj) || isNonWorking;
  }

  validateSelectedDateTime(dateTimeStr: string): void {
    this.conflictingSlot = null;
    this.dateBlockReason = '';
    this.scheduleValidationError = '';
    this.tentativeHolidayNotice = null;

    if (!dateTimeStr) return;

    const selectedDate = new Date(dateTimeStr);
    if (isNaN(selectedDate.getTime())) return;

    const dateKey = this.toLocalDateKey(selectedDate);
    this.modalDatePart = dateKey;
    const holiday = this.getHolidayByDateKey(dateKey);

    if (dateKey < this.todayDateKey) {
      this.dateBlockReason = 'Past dates cannot be booked. Please select today or an upcoming weekday.';
      return;
    }

    if (this.isWeekendDate(selectedDate)) {
      const dayName = selectedDate.getDay() === 0 ? 'Sunday' : 'Saturday';
      this.dateBlockReason = `Weekends (${dayName}) are closed for ICT PMS scheduling. Please select a weekday (Mon–Fri).`;
      return;
    } else if (holiday && (holiday.type === 'Regular Holiday' || holiday.type === 'Public Holiday')) {
      this.dateBlockReason = `Unavailable: ${holiday.name} (${holiday.type}). Please select a working day.`;
      return;
    } else if (holiday && holiday.type === 'Tentative Holiday') {
      this.tentativeHolidayNotice = holiday;
    }

    const itemCount = this.items?.length || 1;
    const remaining = this.modalRemainingCapacity;

    if (itemCount > remaining) {
      this.scheduleValidationError =
        remaining === 0
          ? `This date is already fully booked (${this.MAX_DAILY_ITEMS}/${this.MAX_DAILY_ITEMS} items).`
          : `Only ${remaining} equipment slot(s) remain on this date, but ${itemCount} item(s) are listed.`;
      return;
    }

    const hour = selectedDate.getHours();
    if (!this.VALID_START_HOURS.includes(hour) || selectedDate.getMinutes() !== 0) {
      this.scheduleValidationError =
        'Bookings must start on the hour between 9:00 AM–11:00 AM or 1:00 PM–4:00 PM.';
      return;
    }

    const requestedSlots = this.getSlotHours(selectedDate, itemCount);
    if (requestedSlots.length < itemCount) {
      this.scheduleValidationError = `Starting at ${this.formatHour(hour)} with ${itemCount} item(s) extends past the 5:00 PM daily cutoff.`;
      return;
    }

    const occupiedMap = this.getOccupiedHourMapOnModalDate();
    for (const h of requestedSlots) {
      const existing = occupiedMap.get(h);
      if (existing) {
        this.conflictingSlot = existing;
        this.scheduleValidationError = `Time slot ${this.formatHour(h)} – ${this.formatHour(h + 1)} is already booked (${existing.OfficeLocation}).`;
        return;
      }
    }
  }

  onBookNowClick(): void {
    const now = new Date();
    const isAfter5PM = now.getHours() >= 17;
    let targetDateKey = this.selectedDateKey;
    let noticeMessage = '';

    if (targetDateKey === this.todayDateKey && isAfter5PM) {
      targetDateKey = this.getNextAvailableWeekday(targetDateKey);
      noticeMessage = `Booking cutoff (5:00 PM) has passed for today. Proceeded to the next available date (${this.formatReadableDate(targetDateKey)}).`;
    } else if (this.isDateUnavailable(targetDateKey)) {
      targetDateKey = this.getNextAvailableWeekday(
        targetDateKey < this.todayDateKey ? this.todayDateKey : targetDateKey
      );
      noticeMessage = `Selected date is unavailable or full. Proceeded to the next available date (${this.formatReadableDate(targetDateKey)}).`;
    }

    if (targetDateKey !== this.selectedDateKey) {
      this.onDatePickerChange(targetDateKey);
    }

    this.openModal(targetDateKey);

    if (noticeMessage) {
      this.showCutoffNotice(noticeMessage);
    }
  }

  private getNextAvailableWeekday(startDateKey: string): string {
    const cursor = new Date(`${startDateKey}T00:00:00`);
    const now = new Date();

    for (let i = 0; i < 60; i++) {
      const key = this.toDateKey(cursor);
      const isTodayPastCutoff = key === this.todayDateKey && now.getHours() >= 17;

      if (!isTodayPastCutoff && !this.isDateUnavailable(key)) {
        return key;
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    return startDateKey;
  }

  private isDateUnavailable(dateKey: string): boolean {
    if (dateKey < this.todayDateKey) return true;

    const dateObj = new Date(`${dateKey}T00:00:00`);
    const dayOfWeek = dateObj.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) return true;

    const calDay = this.calendarDays?.find((d) => d.dateKey === dateKey);
    if (calDay) {
      if (calDay.isDisabled) return true;
      if (calDay.bookedUnits >= this.MAX_DAILY_ITEMS) return true;
    }

    return false;
  }

  private toDateKey(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private formatReadableDate(dateKey: string): string {
    return new Date(`${dateKey}T00:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  private showCutoffNotice(message: string): void {
    this.alertType = 'success';
    this.alertMessage = message;
  }
}