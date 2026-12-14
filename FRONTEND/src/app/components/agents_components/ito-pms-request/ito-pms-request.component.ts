// import { Component, OnInit } from '@angular/core';
// import { CalendarHoliday, PmsRequest, PmsService } from '../../../../services/UserServices/pms.service';
// import { Router } from '@angular/router';
// interface AgentHoliday {
//   dateKey: string;
//   name: string;
//   type: 'Regular Holiday' | 'Public Holiday' | 'Tentative Holiday';
// }

// interface AgentCalendarDay {
//   date: Date;
//   dateKey: string;
//   dayNumber: number;
//   isCurrentMonth: boolean;
//   isToday: boolean;
//   isWeekend: boolean;
//   holiday?: AgentHoliday;
//   requests: PmsRequest[];
// }
// @Component({
//   selector: 'app-ito-pms-request',
//   standalone: false,
//   templateUrl: './ito-pms-request.component.html',
//   styleUrl: './ito-pms-request.component.scss'
// })
// export class ItoPmsRequestComponent implements OnInit {
//   viewMode: 'table' | 'calendar' = 'table';

//   allRequests: PmsRequest[] = [];
//   filteredRequests: PmsRequest[] = [];

//   // Filter & search state
//   searchTerm = '';
//   selectedStatusFilter = 'All';
//   selectedDateFilter = '';

//   statusOptions: string[] = [
//     'Pending',
//     'Approved',
//     'In Progress',
//     'Completed',
//     'Rejected',
//     'Cancelled'
//   ];

//   // Track pending status selections per request ID before saving
//   pendingStatusMap: { [id: number]: string } = {};
//   updatingId: number | null = null;
//   isLoading = false;

//   alertMessage = '';
//   alertType: 'success' | 'error' | '' = '';

//   // Calendar state
//   currentMonthDate: Date = new Date();
//   calendarDays: AgentCalendarDay[] = [];
//   selectedDateKey: string = this.toLocalDateKey(new Date());
//   weekDays: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

//   // 2026 & 2027 Holidays (Regular, Public, and Tentative)
//   holidays: CalendarHoliday[] = [
//     // --- 2026 ---
//     { dateKey: '2026-01-01', name: "New Year's Day", type: 'Regular Holiday' },
//     { dateKey: '2026-02-17', name: 'Chinese New Year', type: 'Public Holiday' },
//     { dateKey: '2026-03-16', name: 'Araw ng Dabaw', type: 'Public Holiday' },
//     { dateKey: '2026-03-20', name: "Eid'l Fitr", type: 'Regular Holiday' },
//     { dateKey: '2026-04-02', name: 'Maundy Thursday', type: 'Regular Holiday' },
//     { dateKey: '2026-04-03', name: 'Good Friday', type: 'Regular Holiday' },
//     { dateKey: '2026-04-04', name: 'Black Saturday', type: 'Public Holiday' },
//     { dateKey: '2026-04-09', name: 'Araw ng Kagitingan', type: 'Regular Holiday' },
//     { dateKey: '2026-05-01', name: 'Labor Day', type: 'Regular Holiday' },
//     { dateKey: '2026-05-27', name: "Eid'l Adha", type: 'Regular Holiday' },
//     { dateKey: '2026-06-12', name: 'Independence Day', type: 'Regular Holiday' },
//     { dateKey: '2026-08-21', name: 'Ninoy Aquino Day / Kadayawan', type: 'Public Holiday' },
//     { dateKey: '2026-08-31', name: 'National Heroes Day', type: 'Regular Holiday' },
//     { dateKey: '2026-11-01', name: "All Saints' Day", type: 'Public Holiday' },
//     { dateKey: '2026-11-02', name: "All Souls' Day", type: 'Public Holiday' },
//     { dateKey: '2026-11-30', name: 'Bonifacio Day', type: 'Regular Holiday' },
//     { dateKey: '2026-12-08', name: 'Feast of the Immaculate Conception', type: 'Public Holiday' },
//     { dateKey: '2026-12-24', name: 'Christmas Eve', type: 'Public Holiday' },
//     { dateKey: '2026-12-25', name: 'Christmas Day', type: 'Regular Holiday' },
//     { dateKey: '2026-12-30', name: 'Rizal Day', type: 'Regular Holiday' },
//     { dateKey: '2026-12-31', name: 'Last Day of the Year', type: 'Public Holiday' },

//     // --- 2027 ---
//     { dateKey: '2027-01-01', name: "New Year's Day", type: 'Regular Holiday' },
//     { dateKey: '2027-02-06', name: 'Chinese New Year', type: 'Public Holiday' },
//     { dateKey: '2027-03-10', name: "Eid'l Fitr (Tentative)", type: 'Tentative Holiday' },
//     { dateKey: '2027-03-16', name: 'Araw ng Dabaw (Tentative)', type: 'Tentative Holiday' },
//     { dateKey: '2027-03-25', name: 'Maundy Thursday', type: 'Regular Holiday' },
//     { dateKey: '2027-03-26', name: 'Good Friday', type: 'Regular Holiday' },
//     { dateKey: '2027-03-27', name: 'Black Saturday', type: 'Public Holiday' },
//     { dateKey: '2027-04-09', name: 'Araw ng Kagitingan', type: 'Regular Holiday' },
//     { dateKey: '2027-05-01', name: 'Labor Day', type: 'Regular Holiday' },
//     { dateKey: '2027-05-17', name: "Eid'l Adha (Tentative)", type: 'Tentative Holiday' },
//     { dateKey: '2027-06-12', name: 'Independence Day', type: 'Regular Holiday' },
//     { dateKey: '2027-08-20', name: 'Kadayawan Festival (Tentative)', type: 'Tentative Holiday' },
//     { dateKey: '2027-08-21', name: 'Ninoy Aquino Day', type: 'Public Holiday' },
//     { dateKey: '2027-08-30', name: 'National Heroes Day', type: 'Regular Holiday' },
//     { dateKey: '2027-11-01', name: "All Saints' Day", type: 'Public Holiday' },
//     { dateKey: '2027-11-02', name: "All Souls' Day", type: 'Public Holiday' },
//     { dateKey: '2027-11-30', name: 'Bonifacio Day', type: 'Regular Holiday' },
//     { dateKey: '2027-12-08', name: 'Feast of the Immaculate Conception', type: 'Public Holiday' },
//     { dateKey: '2027-12-24', name: 'Christmas Eve', type: 'Public Holiday' },
//     { dateKey: '2027-12-25', name: 'Christmas Day', type: 'Regular Holiday' },
//     { dateKey: '2027-12-30', name: 'Rizal Day', type: 'Regular Holiday' },
//     { dateKey: '2027-12-31', name: 'Last Day of the Year', type: 'Public Holiday' }
//   ];

//   constructor(private pmsService: PmsService,private router: Router) {}

//   ngOnInit(): void {
//     this.buildCalendar();
//     this.loadAllRequests();
//   }

//   setViewMode(mode: 'table' | 'calendar'): void {
//     this.viewMode = mode;
//     if (mode === 'calendar') {
//       this.buildCalendar();
//     }
//   }


// loadAllRequests(): void {
//     this.isLoading = true;
    
//     // Pass limit and offset to fetch a large enough batch for local filtering and calendar building
//     this.pmsService.getAllRequests(500, 0).subscribe({
//       next: (response) => {
//         // ✅ FIXED: Extract .data from the wrapper response object
//         const requests = response?.data || [];
        
//         this.allRequests = requests;
//         this.pendingStatusMap = {};
        
//         for (const req of requests) {
//           if (req.Id != null) {
//             this.pendingStatusMap[req.Id] = req.Status || 'Pending';
//           }
//         }
        
//         this.applyFilters();
//         this.buildCalendar();
//         this.isLoading = false;
//       },
//       error: () => {
//         this.isLoading = false;
//         this.showAlert('Failed to load PMS requests. Check API connection.', 'error');
//       }
//     });
//   }
//   applyFilters(): void {
//     const term = this.searchTerm.trim().toLowerCase();

//     this.filteredRequests = this.allRequests.filter((req) => {
//       const currentStatus = (req.Status || 'Pending').toLowerCase();
//       const matchesStatus =
//         this.selectedStatusFilter === 'All' ||
//         currentStatus === this.selectedStatusFilter.toLowerCase();

//       const matchesDate =
//         !this.selectedDateFilter ||
//         (req.PreferredDateTime && req.PreferredDateTime.startsWith(this.selectedDateFilter));

//       const matchesSearch =
//         !term ||
//         (req.EndUserCustodian || '').toLowerCase().includes(term) ||
//         (req.Email || '').toLowerCase().includes(term) ||
//         (req.OfficeLocation || '').toLowerCase().includes(term) ||
//         String(req.Id || '').includes(term) ||
//         (req.Items || []).some(
//           (u) =>
//             (u.ParNumber || '').toLowerCase().includes(term) ||
//             (u.PropertyAssetTag || '').toLowerCase().includes(term) ||
//             (u.EquipmentTypeBrand || '').toLowerCase().includes(term)
//         );

//       return matchesStatus && matchesDate && matchesSearch;
//     });
//   }

//   clearFilters(): void {
//     this.searchTerm = '';
//     this.selectedStatusFilter = 'All';
//     this.selectedDateFilter = '';
//     this.applyFilters();
//   }

//   filterTableBySelectedDate(): void {
//     this.selectedDateFilter = this.selectedDateKey;
//     this.selectedStatusFilter = 'All';
//     this.applyFilters();
//     this.viewMode = 'table';
//   }

//   hasStatusChanged(req: PmsRequest): boolean {
//     if (req.Id == null) return false;
//     return this.pendingStatusMap[req.Id] !== (req.Status || 'Pending');
//   }

//   saveStatus(req: PmsRequest): void {
//     if (req.Id == null) return;
//     const newStatus = this.pendingStatusMap[req.Id];
//     if (!newStatus || newStatus === req.Status) return;

//     this.updatingId = req.Id;
//     this.pmsService.updateRequestStatus(req.Id, newStatus).subscribe({
//       next: (res) => {
//         req.Status = newStatus;
//         this.updatingId = null;
//         this.applyFilters();
//         this.buildCalendar();
//         this.showAlert(res.message || `Status updated to ${newStatus}.`, 'success');
//       },
//       error: (err) => {
//         this.updatingId = null;
//         this.pendingStatusMap[req.Id!] = req.Status || 'Pending';
//         this.showAlert(err?.error?.message || 'Failed to update status.', 'error');
//       }
//     });
//   }

//   // --- Calendar Helpers ---

//   toLocalDateKey(date: Date): string {
//     const y = date.getFullYear();
//     const m = String(date.getMonth() + 1).padStart(2, '0');
//     const d = String(date.getDate()).padStart(2, '0');
//     return `${y}-${m}-${d}`;
//   }

//   getHolidayByDateKey(dateKey: string): CalendarHoliday | undefined {
//     return this.holidays.find((h) => h.dateKey === dateKey);
//   }

//   isWeekendDate(date: Date): boolean {
//     const day = date.getDay();
//     return day === 0 || day === 6;
//   }

//   buildCalendar(): void {
//     const year = this.currentMonthDate.getFullYear();
//     const month = this.currentMonthDate.getMonth();

//     const firstDayOfMonth = new Date(year, month, 1);
//     const startDayOfWeek = firstDayOfMonth.getDay();
//     const startDate = new Date(year, month, 1 - startDayOfWeek);

//     const todayKey = this.toLocalDateKey(new Date());
//     const days: AgentCalendarDay[] = [];

//     for (let i = 0; i < 42; i++) {
//       const cellDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
//       const key = this.toLocalDateKey(cellDate);
//       const isWeekend = this.isWeekendDate(cellDate);
//       const holiday = this.getHolidayByDateKey(key);

//       const dayRequests = this.allRequests
//         .filter((req) => {
//           if (!req.PreferredDateTime) return false;
//           const reqDate = new Date(req.PreferredDateTime);
//           return !isNaN(reqDate.getTime()) && this.toLocalDateKey(reqDate) === key;
//         })
//         .sort(
//           (a, b) =>
//             new Date(a.PreferredDateTime).getTime() - new Date(b.PreferredDateTime).getTime()
//         );

//       days.push({
//         date: cellDate,
//         dateKey: key,
//         dayNumber: cellDate.getDate(),
//         isCurrentMonth: cellDate.getMonth() === month,
//         isToday: key === todayKey,
//         isWeekend,
//         holiday,
//         requests: dayRequests
//       });
//     }

//     this.calendarDays = days;
//   }

//   changeMonth(offset: number): void {
//     this.currentMonthDate = new Date(
//       this.currentMonthDate.getFullYear(),
//       this.currentMonthDate.getMonth() + offset,
//       1
//     );
//     this.buildCalendar();
//   }

//   goToToday(): void {
//     const today = new Date();
//     this.currentMonthDate = new Date(today.getFullYear(), today.getMonth(), 1);
//     this.selectedDateKey = this.toLocalDateKey(today);
//     this.buildCalendar();
//   }

//   selectCalendarDay(day: AgentCalendarDay): void {
//     this.selectedDateKey = day.dateKey;
//   }

//   get selectedDayRequests(): PmsRequest[] {
//     return this.allRequests
//       .filter((req) => {
//         if (!req.PreferredDateTime) return false;
//         const d = new Date(req.PreferredDateTime);
//         return !isNaN(d.getTime()) && this.toLocalDateKey(d) === this.selectedDateKey;
//       })
//       .sort(
//         (a, b) =>
//           new Date(a.PreferredDateTime).getTime() - new Date(b.PreferredDateTime).getTime()
//       );
//   }

//   get selectedDayHoliday(): CalendarHoliday | undefined {
//     return this.getHolidayByDateKey(this.selectedDateKey);
//   }

//   getStatusBadgeClass(status?: string): string {
//     switch ((status || 'Pending').toLowerCase()) {
//       case 'approved':
//         return 'bg-blue-100 text-blue-800 border-blue-200';
//       case 'in progress':
//         return 'bg-indigo-100 text-indigo-800 border-indigo-200';
//       case 'completed':
//         return 'bg-emerald-100 text-emerald-800 border-emerald-200';
//       case 'rejected':
//       case 'cancelled':
//         return 'bg-rose-100 text-rose-800 border-rose-200';
//       default:
//         return 'bg-amber-100 text-amber-800 border-amber-200';
//     }
//   }

//   private showAlert(message: string, type: 'success' | 'error'): void {
//     this.alertMessage = message;
//     this.alertType = type;
//     setTimeout(() => {
//       this.alertMessage = '';
//       this.alertType = '';
//     }, 4000);
//   }

// isPmsLogDisabled(req: PmsRequest): boolean {
//   if (req.Id == null) return true;
//   const status = (req.Status || 'Pending').trim().toLowerCase();
//   return status === 'completed' || status === 'rejected';
// }

// openPmsLog(req: PmsRequest): void {
//   if (this.isPmsLogDisabled(req)) return;

//   this.router.navigate(['/pms-log'], {
//     state: { pmsRequest: req }
//   });
// }

// }
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CalendarHoliday, PmsRequest, PmsService } from '../../../../services/UserServices/pms.service';
import { ToastrService } from 'ngx-toastr';

interface AgentHoliday {
  dateKey: string;
  name: string;
  type: 'Regular Holiday' | 'Public Holiday' | 'Tentative Holiday';
}

interface AgentCalendarDay {
  date: Date;
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  holiday?: AgentHoliday;
  requests: PmsRequest[];
}

@Component({
  selector: 'app-ito-pms-request',
  standalone: false,
  templateUrl: './ito-pms-request.component.html',
  styleUrl: './ito-pms-request.component.scss'
})
export class ItoPmsRequestComponent implements OnInit, OnDestroy {
  viewMode: 'table' | 'calendar' = 'table';

  allRequests: PmsRequest[] = [];
  filteredRequests: PmsRequest[] = [];

  // Filter & search state
  searchTerm = '';
  selectedStatusFilter = 'All';
  selectedDateFilter = '';

  statusOptions: string[] = [
    'Pending',
    'Approved',
    'In Progress',
    'Completed',
    'Rejected',
    'Cancelled'
  ];

  // Track pending status selections per request ID before saving
  pendingStatusMap: { [id: number]: string } = {};
  updatingId: number | null = null;
  isLoading = false;

  alertMessage = '';
  alertType: 'success' | 'error' | '' = '';

  // Calendar state
  currentMonthDate: Date = new Date();
  calendarDays: AgentCalendarDay[] = [];
  selectedDateKey: string = this.toLocalDateKey(new Date());
  weekDays: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  private pmsSignalSub?: Subscription;
private matchesActiveFilters(req: PmsRequest, dateKey?: string): boolean {
  const term = this.searchTerm.trim().toLowerCase();
  const currentStatus = (req.Status || 'Pending').toLowerCase();

  const matchesStatus =
    this.selectedStatusFilter === 'All' ||
    currentStatus === this.selectedStatusFilter.toLowerCase();

const matchesDateFilter = Boolean(
  !this.selectedDateFilter ||
    (req.PreferredDateTime && req.PreferredDateTime.startsWith(this.selectedDateFilter))
);

  let matchesDayKey = true;
  if (dateKey) {
    if (!req.PreferredDateTime) return false;
    const reqDate = new Date(req.PreferredDateTime);
    matchesDayKey = !isNaN(reqDate.getTime()) && this.toLocalDateKey(reqDate) === dateKey;
  }

  const matchesSearch =
    !term ||
    (req.EndUserCustodian || '').toLowerCase().includes(term) ||
    (req.Email || '').toLowerCase().includes(term) ||
    (req.OfficeLocation || '').toLowerCase().includes(term) ||
    String(req.Id || '').includes(term) ||
    (req.Items || []).some(
      (u) =>
        (u.ParNumber || '').toLowerCase().includes(term) ||
        (u.PropertyAssetTag || '').toLowerCase().includes(term) ||
        (u.EquipmentTypeBrand || '').toLowerCase().includes(term)
    );

  return matchesStatus && matchesDateFilter && matchesDayKey && matchesSearch;
}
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
    private pmsService: PmsService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.buildCalendar();
    this.loadAllRequests();

    // Connect SignalR and refresh table + calendar immediately on any PMS event
    this.pmsService.startConnection();
    this.pmsSignalSub = this.pmsService.pmsChanged$.subscribe(() => {
      this.loadAllRequests(true);
    });
  }

  ngOnDestroy(): void {
    this.pmsSignalSub?.unsubscribe();
  }

  setViewMode(mode: 'table' | 'calendar'): void {
    this.viewMode = mode;
    if (mode === 'calendar') {
      this.buildCalendar();
    }
  }

  loadAllRequests(silent: boolean = false): void {
    if (!silent) {
      this.isLoading = true;
    }

    this.pmsService.getAllRequests(500, 0).subscribe({
      next: (response) => {
        const requests: PmsRequest[] = response?.data || [];
        const previousMap = { ...this.pendingStatusMap };
        const previousById = new Map<number, PmsRequest>(
          this.allRequests.filter((r) => r.Id != null).map((r) => [r.Id!, r])
        );

        this.allRequests = [...requests];
        this.pendingStatusMap = {};

        for (const req of requests) {
          if (req.Id != null) {
            const oldReq = previousById.get(req.Id);
            const hadUnsavedDropdownChange =
              oldReq && previousMap[req.Id] && previousMap[req.Id] !== (oldReq.Status || 'Pending');

            this.pendingStatusMap[req.Id] = hadUnsavedDropdownChange
              ? previousMap[req.Id]
              : (req.Status || 'Pending');
          }
        }

        this.applyFilters();
        this.buildCalendar();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    error: () => {
        this.isLoading = false;
        if (!silent) {
          this.toastr.error('Failed to load PMS requests. Check API connection.', 'Error');
        }
        this.cdr.detectChanges();
      }
    });
  }
applyFilter(filterValue: any): void {
  const raw =
    typeof filterValue === 'string'
      ? filterValue
      : filterValue?.query ?? filterValue?.value ?? '';
  this.searchTerm = String(raw);
  this.applyFilters();
  this.buildCalendar();
}

applyFilters(): void {
  this.filteredRequests = this.allRequests.filter((req) =>
    this.matchesActiveFilters(req)
  );
}

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatusFilter = 'All';
    this.selectedDateFilter = '';
    this.applyFilters();
  }

  filterTableBySelectedDate(): void {
    this.selectedDateFilter = this.selectedDateKey;
    this.selectedStatusFilter = 'All';
    this.applyFilters();
    this.viewMode = 'table';
  }

  hasStatusChanged(req: PmsRequest): boolean {
    if (req.Id == null) return false;
    return this.pendingStatusMap[req.Id] !== (req.Status || 'Pending');
  }

  saveStatus(req: PmsRequest): void {
    if (req.Id == null) return;
    const newStatus = this.pendingStatusMap[req.Id];
    if (!newStatus || newStatus === req.Status) return;

    this.updatingId = req.Id;
this.pmsService.updateRequestStatus(req.Id, newStatus).subscribe({
      next: (res) => {
        req.Status = newStatus;
        this.updatingId = null;
        this.applyFilters();
        this.buildCalendar();
        this.toastr.success(res.message || `Status updated to ${newStatus}.`, 'Success');
      },
      error: (err) => {
        this.updatingId = null;
        this.pendingStatusMap[req.Id!] = req.Status || 'Pending';
        this.toastr.error(err?.error?.message || 'Failed to update status.', 'Error');
      }
    });
  }

  // --- Calendar Helpers ---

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

  buildCalendar(): void {
    const year = this.currentMonthDate.getFullYear();
    const month = this.currentMonthDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const startDayOfWeek = firstDayOfMonth.getDay();
    const startDate = new Date(year, month, 1 - startDayOfWeek);

    const todayKey = this.toLocalDateKey(new Date());
    const days: AgentCalendarDay[] = [];

    for (let i = 0; i < 42; i++) {
      const cellDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
      const key = this.toLocalDateKey(cellDate);
      const isWeekend = this.isWeekendDate(cellDate);
      const holiday = this.getHolidayByDateKey(key);

  const dayRequests = this.allRequests
  .filter((req) => this.matchesActiveFilters(req, key))
  .sort(
    (a, b) =>
      new Date(a.PreferredDateTime).getTime() - new Date(b.PreferredDateTime).getTime()
  );

      days.push({
        date: cellDate,
        dateKey: key,
        dayNumber: cellDate.getDate(),
        isCurrentMonth: cellDate.getMonth() === month,
        isToday: key === todayKey,
        isWeekend,
        holiday,
        requests: dayRequests
      });
    }

    this.calendarDays = days;
  }

  changeMonth(offset: number): void {
    this.currentMonthDate = new Date(
      this.currentMonthDate.getFullYear(),
      this.currentMonthDate.getMonth() + offset,
      1
    );
    this.buildCalendar();
  }

  goToToday(): void {
    const today = new Date();
    this.currentMonthDate = new Date(today.getFullYear(), today.getMonth(), 1);
    this.selectedDateKey = this.toLocalDateKey(today);
    this.buildCalendar();
  }

  selectCalendarDay(day: AgentCalendarDay): void {
    this.selectedDateKey = day.dateKey;
  }

get selectedDayRequests(): PmsRequest[] {
  return this.allRequests
    .filter((req) => this.matchesActiveFilters(req, this.selectedDateKey))
    .sort(
      (a, b) =>
        new Date(a.PreferredDateTime).getTime() - new Date(b.PreferredDateTime).getTime()
    );
}

  get selectedDayHoliday(): CalendarHoliday | undefined {
    return this.getHolidayByDateKey(this.selectedDateKey);
  }

  getStatusBadgeClass(status?: string): string {
    switch ((status || 'Pending').toLowerCase()) {
      case 'approved':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in progress':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'completed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'rejected':
      case 'cancelled':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  }

  isPmsLogDisabled(req: PmsRequest): boolean {
    if (req.Id == null) return true;
    const status = (req.Status || 'Pending').trim().toLowerCase();
    return status === 'completed' || status === 'rejected';
  }

  openPmsLog(req: PmsRequest): void {
    if (this.isPmsLogDisabled(req)) return;

    this.router.navigate(['/pms-log'], {
      state: { pmsRequest: req }
    });
  }
}