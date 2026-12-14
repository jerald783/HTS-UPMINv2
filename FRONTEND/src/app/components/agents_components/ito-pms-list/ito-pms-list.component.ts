import { Component, OnInit, Output, EventEmitter, ElementRef, HostListener } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { SavedPmLogHeader, ItoPmsLogService } from '../../../../services/UserServices/ito-pms-log.service';

@Component({
  selector: 'app-ito-pms-list',
  standalone: false,
  templateUrl: './ito-pms-list.component.html',
  styleUrls: ['./ito-pms-list.component.scss']
})
export class ItoPmsListComponent implements OnInit {
  savedLogs: SavedPmLogHeader[] = [];
  filteredLogs: SavedPmLogHeader[] = [];

  // Filter values
  searchTerm: string = '';
  selectedYear: string = '';
  selectedMonth: string = '';
  selectedClass: string = '';

  // Dropdown search queries & open states
  openDropdown: 'year' | 'month' | 'class' | null = null;
  yearSearch: string = '';
  monthSearch: string = '';
  classSearch: string = '';

  // Dropdown master options
  availableYears: number[] = [];
  availableClasses: string[] = [];
  readonly months = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];

  isLoading: boolean = true;
  errorMessage: string = '';

  @Output() selectLog = new EventEmitter<number>();
  @Output() createNew = new EventEmitter<void>();

  constructor(
    private pmsLogService: ItoPmsLogService,
    private toastr: ToastrService,
    private elRef: ElementRef
  ) {}

  ngOnInit(): void {
    this.loadAllSavedLogs();
  }

  // Close dropdowns when clicking outside the component or dropdown area
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('[data-searchable-dropdown]')) {
      this.openDropdown = null;
    }
  }

  // --- Filtered Dropdown Options ---
  get filteredYearOptions(): number[] {
    const q = this.yearSearch.trim().toLowerCase();
    if (!q) return this.availableYears;
    return this.availableYears.filter((y) => String(y).includes(q));
  }

  get filteredMonthOptions() {
    const q = this.monthSearch.trim().toLowerCase();
    if (!q) return this.months;
    return this.months.filter(
      (m) => m.label.toLowerCase().includes(q) || m.value === q
    );
  }

  get filteredClassOptions(): string[] {
    const q = this.classSearch.trim().toLowerCase();
    if (!q) return this.availableClasses;
    return this.availableClasses.filter((c) => c.toLowerCase().includes(q));
  }

  get selectedMonthLabel(): string {
    return this.months.find((m) => m.value === this.selectedMonth)?.label || 'All Months';
  }

  get hasActiveFilters(): boolean {
    return Boolean(
      this.searchTerm.trim() ||
      this.selectedYear ||
      this.selectedMonth ||
      this.selectedClass
    );
  }

  // --- Dropdown Toggle & Select Handlers ---
  toggleDropdown(type: 'year' | 'month' | 'class', event: Event): void {
    event.stopPropagation();
    if (this.openDropdown === type) {
      this.openDropdown = null;
    } else {
      this.openDropdown = type;
      // Clear inner search query when opening so all options show initially
      if (type === 'year') this.yearSearch = '';
      if (type === 'month') this.monthSearch = '';
      if (type === 'class') this.classSearch = '';
    }
  }

  selectYear(year: string): void {
    this.selectedYear = year;
    this.openDropdown = null;
    this.runAllFilters();
  }

  selectMonth(month: string): void {
    this.selectedMonth = month;
    this.openDropdown = null;
    this.runAllFilters();
  }

  selectClass(cls: string): void {
    this.selectedClass = cls;
    this.openDropdown = null;
    this.runAllFilters();
  }

  applyFilter(filterValue: any): void {
    const raw =
      typeof filterValue === 'string'
        ? filterValue
        : filterValue?.query ?? filterValue?.value ?? '';

    this.searchTerm = String(raw);
    this.runAllFilters();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedYear = '';
    this.selectedMonth = '';
    this.selectedClass = '';
    this.yearSearch = '';
    this.monthSearch = '';
    this.classSearch = '';
    this.openDropdown = null;
    this.runAllFilters();
  }

  private runAllFilters(): void {
    const term = this.searchTerm.toLowerCase().trim();

    this.filteredLogs = this.savedLogs.filter((log) => {
      // 1. Text Search Match
      const matchesSearch =
        !term ||
        Boolean(
          (log.DocumentCode && log.DocumentCode.toLowerCase().includes(term)) ||
          (log.Department && log.Department.toLowerCase().includes(term)) ||
          (log.BuildingRoom && log.BuildingRoom.toLowerCase().includes(term)) ||
          (log.Custodian && log.Custodian.toLowerCase().includes(term)) ||
          (log.TechName && log.TechName.toLowerCase().includes(term))
        );

      if (!matchesSearch) return false;

      // 2. Maintenance Class Match
      if (this.selectedClass && log.MaintenanceClass !== this.selectedClass) {
        return false;
      }

      // 3. Year & Month Match
      if (this.selectedYear || this.selectedMonth) {
        const parsed = this.extractYearAndMonth(log.ServicingDate);
        if (!parsed) return false;

        if (this.selectedYear && parsed.year !== Number(this.selectedYear)) {
          return false;
        }
        if (this.selectedMonth && parsed.month !== Number(this.selectedMonth)) {
          return false;
        }
      }

      return true;
    });
  }

  private extractYearAndMonth(dateStr: string | null | undefined): { year: number; month: number } | null {
    if (!dateStr) return null;

    const isoMatch = String(dateStr).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
      return {
        year: Number(isoMatch[1]),
        month: Number(isoMatch[2])
      };
    }

    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return {
        year: d.getFullYear(),
        month: d.getMonth() + 1
      };
    }

    return null;
  }

  private populateFilterOptions(logs: SavedPmLogHeader[]): void {
    const yearSet = new Set<number>([new Date().getFullYear()]);
    const classSet = new Set<string>();

    for (const log of logs) {
      const parsed = this.extractYearAndMonth(log.ServicingDate);
      if (parsed) {
        yearSet.add(parsed.year);
      }
      if (log.MaintenanceClass) {
        classSet.add(log.MaintenanceClass);
      }
    }

    this.availableYears = Array.from(yearSet).sort((a, b) => b - a);
    this.availableClasses = Array.from(classSet).sort();
  }

  loadAllSavedLogs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.pmsLogService.getAllLogs(500, 0).subscribe({
      next: (response) => {
        const logs = response?.data || [];
        this.savedLogs = logs;
        this.populateFilterOptions(logs);
        this.runAllFilters();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching logs:', err);
        this.errorMessage = 'Unable to connect to database or fetch saved logs.';
        this.isLoading = false;
        this.toastr.error('Unable to connect to database or fetch saved logs.', 'Error');
      }
    });
  }

  onSearchInput(event: Event): void {
    this.applyFilter((event.target as HTMLInputElement).value);
  }

  viewForm(id: number): void {
    this.selectLog.emit(id);
  }

  createNewForm(): void {
    this.createNew.emit();
  }

  deleteForm(id: number, event: Event): void {
    event.stopPropagation();
    if (confirm(`Are you sure you want to delete log record #${id}?`)) {
      this.pmsLogService.deleteLog(id).subscribe({
        next: () => {
          this.toastr.success(`Log record #${id} deleted.`, 'Success');
          this.loadAllSavedLogs();
        },
        error: (err) =>
          this.toastr.error(
            err?.error?.message || err?.message || 'Server error',
            'Error deleting record'
          )
      });
    }
  }
}