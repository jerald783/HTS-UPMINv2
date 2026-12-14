import { Component, OnDestroy, OnInit, ChangeDetectorRef, HostListener } from '@angular/core';
import { Subject, of } from 'rxjs';
import { takeUntil, catchError } from 'rxjs/operators';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

import { TicketService } from '../../../../services/UserServices/ticket.service';
import { AdmZoomScheduleService } from '../../../../services/UserServices/zoom-schedule.service';
import { PmsRequest, PmsService } from '../../../../services/UserServices/pms.service';

Chart.register(...registerables);

export type StatTab = 'ticket' | 'zoom' | 'pms';
export type DatePreset = '7d' | '30d' | 'thisMonth' | 'ytd' | '';

interface TicketStat {
  year: number;
  month: number;
  day?: number;
  created: number;
  closed: number;
  reopened: number;
  assigned: number;
  overdue: number;
}

interface ZoomStat {
  year: number;
  month: number;
  day?: number;
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

interface DailyTicketSeries {
  created: number[];
  closed: number[];
  reopened: number[];
  assigned: number[];
  overdue: number[];
}

interface DailyZoomSeries {
  created: number[];
  pending: number[];
  approved: number[];
  rejected: number[];
}

const chartBackgroundPlugin = {
  id: 'customCanvasBackgroundColor',
  beforeDraw: (chart: Chart) => {
    const { ctx, chartArea } = chart;
    if (!chartArea) return;

    ctx.save();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(
      chartArea.left,
      chartArea.top,
      chartArea.width,
      chartArea.height * 0.5,
    );

    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(
      chartArea.left,
      chartArea.top + chartArea.height * 0.5,
      chartArea.width,
      chartArea.height * 0.5,
    );
    ctx.restore();
  },
};

@Component({
  selector: 'app-ito-dashboard',
  standalone: false,
  templateUrl: './ito-dashboard.component.html',
  styleUrl: './ito-dashboard.component.scss',
})
export class ItoDashboardComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private renderTimer?: ReturnType<typeof setTimeout>;

  chart?: Chart;
  pmsChartInstance?: Chart;

  readonly months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  selectedStatType: StatTab = 'ticket';
  selectedYear = new Date().getFullYear();
  availableYears: number[] = [];

  showFilters = false;
  isFloatingFilterOpen = false;
  showScrollTop = false;
  fromDate = '';
  toDate = '';
  activePreset: DatePreset = '';

  /* Ticket Data & KPI */
  allData: TicketStat[] = [];
  totalTickets = 0;
  resolvedTickets = 0;
  pendingTickets = 0;
  overdueTickets = 0;

  /* Zoom Data & KPI */
  zoomData: ZoomStat[] = [];
  totalZoomCreated = 0;
  zoomPending = 0;
  zoomApproved = 0;
  zoomRejected = 0;

  /* PMS Data & KPI */
  allPmsRequests: PmsRequest[] = [];
  filteredPmsRequests: PmsRequest[] = [];
  totalPmsRequests = 0;
  pmsPending = 0;
  pmsApproved = 0;
  pmsInProgress = 0;
  pmsCompleted = 0;
  pmsRejectedCancelled = 0;

  constructor(
    private ticketService: TicketService,
    private zoomService: AdmZoomScheduleService,
    private cdr: ChangeDetectorRef,
    private pmsService: PmsService,
  ) {}

  ngOnInit(): void {
    this.loadAllYears();
    this.loadData();
  }

  ngOnDestroy(): void {
    this.clearRenderTimer();
    this.destroy$.next();
    this.destroy$.complete();
    this.destroyCharts();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.showScrollTop = window.scrollY > 300;
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isFloatingFilterOpen) {
      this.isFloatingFilterOpen = false;
    }
  }

  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  trackByValue(_index: number, item: string | number): string | number {
    return item;
  }

  hasActiveFilters(): boolean {
    return Boolean(this.fromDate || this.toDate || this.activePreset);
  }

  onManualDateChange(): void {
    this.activePreset = '';
    if (this.fromDate && this.toDate && this.fromDate > this.toDate) {
      this.toDate = this.fromDate;
    }
  }

  setStatType(type: StatTab): void {
    if (this.selectedStatType !== type) {
      this.selectedStatType = type;
      this.loadData();
    }
  }

  onTabChange(): void {
    this.loadData();
  }

  loadAllYears(): void {
    this.ticketService
      .getTicketStats()
      .pipe(
        takeUntil(this.destroy$),
        catchError((err) => {
          console.error('Error loading years:', err);
          return of([]);
        }),
      )
      .subscribe((data: any[]) => {
        const years = [
          ...new Set(
            (data || [])
              .map((d) => Number(d.Year))
              .filter((y) => !Number.isNaN(y)),
          ),
        ].sort((a, b) => b - a);

        this.availableYears = years;

        if (
          this.availableYears.length > 0 &&
          !this.availableYears.includes(this.selectedYear)
        ) {
          this.selectedYear = this.availableYears[0];
        }
      });
  }

  onYearChange(): void {
    this.selectedYear = Number(this.selectedYear);
    this.fromDate = `${this.selectedYear}-01-01`;
    this.toDate = `${this.selectedYear}-12-31`;
    this.activePreset = '';
    this.loadData();
  }

  applyFilters(): void {
    if (this.fromDate) {
      const parsedYear = Number(this.fromDate.slice(0, 4));
      if (!Number.isNaN(parsedYear)) {
        this.selectedYear = parsedYear;
      }
    }
    this.loadData();
  }

  resetFilters(): void {
    this.fromDate = '';
    this.toDate = '';
    this.activePreset = '';
    this.selectedYear =
      this.availableYears.length > 0
        ? this.availableYears[0]
        : new Date().getFullYear();
    this.loadData();
  }

  setPreset(presetKey: Exclude<DatePreset, ''>): void {
    const today = new Date();
    let start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    switch (presetKey) {
      case '7d':
        start.setDate(today.getDate() - 7);
        break;
      case '30d':
        start.setDate(today.getDate() - 30);
        break;
      case 'thisMonth':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case 'ytd':
        start = new Date(today.getFullYear(), 0, 1);
        break;
    }

    this.fromDate = this.formatDateToString(start);
    this.toDate = this.formatDateToString(end);
    this.selectedYear = today.getFullYear();
    this.activePreset = presetKey;

    this.applyFilters();
  }

  private formatDateToString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private parseLocalDate(dateInput: string, endOfDay = false): Date | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput.trim());
    if (match) {
      const y = Number(match[1]);
      const m = Number(match[2]) - 1;
      const d = Number(match[3]);
      return endOfDay
        ? new Date(y, m, d, 23, 59, 59, 999)
        : new Date(y, m, d, 0, 0, 0, 0);
    }

    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) return null;
    if (endOfDay) {
      parsed.setHours(23, 59, 59, 999);
    } else {
      parsed.setHours(0, 0, 0, 0);
    }
    return parsed;
  }

  private scheduleChartRender(renderFn: () => void, delayMs = 0): void {
    this.clearRenderTimer();
    this.cdr.detectChanges();
    this.renderTimer = setTimeout(() => {
      this.renderTimer = undefined;
      renderFn();
    }, delayMs);
  }

  private clearRenderTimer(): void {
    if (this.renderTimer) {
      clearTimeout(this.renderTimer);
      this.renderTimer = undefined;
    }
  }

  private destroyCanvasChart(canvasId: string, instance?: Chart): void {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
    const existing = canvas ? Chart.getChart(canvas) : undefined;
    existing?.destroy();
    if (instance && instance !== existing) {
      instance.destroy();
    }
  }

  private destroyCharts(): void {
    this.destroyCanvasChart('ticketChart', this.chart);
    this.destroyCanvasChart('zoomChart', this.chart);
    this.chart = undefined;

    this.destroyCanvasChart('pmsChart', this.pmsChartInstance);
    this.pmsChartInstance = undefined;
  }

  loadData(): void {
    this.clearRenderTimer();
    this.destroyCharts();

    if (this.selectedStatType === 'ticket') {
      this.ticketService
        .getTicketStats(this.fromDate, this.toDate)
        .pipe(
          takeUntil(this.destroy$),
          catchError((err) => {
            console.error('Failed to load ticket stats:', err);
            return of([]);
          }),
        )
        .subscribe((data: any[]) => this.processTicketData(data || []));
    } else if (this.selectedStatType === 'zoom') {
      this.zoomService
        .getZoomStats(this.fromDate, this.toDate)
        .pipe(
          takeUntil(this.destroy$),
          catchError((err) => {
            console.error('Failed to load Zoom stats:', err);
            return of([]);
          }),
        )
        .subscribe((data: any[]) => this.processZoomData(data || []));
    } else if (this.selectedStatType === 'pms') {
      this.pmsService
        .getAllRequests(500, 0)
        .pipe(
          takeUntil(this.destroy$),
          catchError((err) => {
            console.error('Failed to load PMS stats:', err);
            return of({ data: [] });
          }),
        )
        .subscribe((response) => {
          this.processPmsData(response?.data || []);
        });
    }
  }

  private processTicketData(data: any[]): void {
    this.allData = data.map((d) => ({
      year: Number(d.Year),
      month: Number(d.Month),
      day: Number(d.Day || d.DayOfMonth || 1),
      created: Number(d.Created || 0),
      closed: Number(d.Closed || 0),
      reopened: Number(d.TotalReopenEvents || 0),
      assigned: Number(d.Assigned || 0),
      overdue: Number(d.Overdue || 0),
    }));

    this.updateTicketDashboardDaily(this.selectedYear);
  }

  private processZoomData(data: any[]): void {
    this.zoomData = data.map((d) => ({
      year: Number(d.Year),
      month: Number(d.Month),
      day: Number(d.Day || d.DayOfMonth || 1),
      total: Number(d.Total || 0),
      pending: Number(d.Pending || 0),
      approved: Number(d.Approved || 0),
      rejected: Number(d.Rejected || 0),
    }));

    this.updateZoomDashboardDaily(this.selectedYear);
  }

  processPmsData(data: PmsRequest[]): void {
    this.allPmsRequests = data || [];
    const fromBound = this.fromDate ? this.parseLocalDate(this.fromDate, false) : null;
    const toBound = this.toDate ? this.parseLocalDate(this.toDate, true) : null;

    this.filteredPmsRequests = this.allPmsRequests.filter((req) => {
      const rawDate = req.DateRequested || req.PreferredDateTime;
      if (!rawDate) return true;

      const d = new Date(rawDate);
      if (Number.isNaN(d.getTime())) return true;

      if (
        !fromBound &&
        !toBound &&
        this.selectedYear &&
        d.getFullYear() !== Number(this.selectedYear)
      ) {
        return false;
      }
      if (fromBound && d < fromBound) return false;
      if (toBound && d > toBound) return false;
      return true;
    });

    this.totalPmsRequests = this.filteredPmsRequests.length;
    this.pmsPending = this.filteredPmsRequests.filter(
      (r) => (r.Status || 'Pending').toLowerCase() === 'pending',
    ).length;
    this.pmsApproved = this.filteredPmsRequests.filter(
      (r) => (r.Status || '').toLowerCase() === 'approved',
    ).length;
    this.pmsInProgress = this.filteredPmsRequests.filter(
      (r) => (r.Status || '').toLowerCase() === 'in progress',
    ).length;
    this.pmsCompleted = this.filteredPmsRequests.filter(
      (r) => (r.Status || '').toLowerCase() === 'completed',
    ).length;
    this.pmsRejectedCancelled = this.filteredPmsRequests.filter((r) => {
      const st = (r.Status || '').toLowerCase();
      return st === 'rejected' || st === 'cancelled';
    }).length;

    if (this.selectedStatType === 'pms') {
      this.scheduleChartRender(() => this.renderPmsChart(), 50);
    }
  }

  private updateTicketDashboardDaily(year: number): void {
    const filtered = this.allData.filter((d) => d.year === year);
    const dailyMap = new Map<
      string,
      { created: number; closed: number; reopened: number; assigned: number; overdue: number }
    >();

    for (const d of filtered) {
      const dateKey = `${String(d.month).padStart(2, '0')}-${String(d.day || 1).padStart(2, '0')}-${year}`;
      const current = dailyMap.get(dateKey) ?? {
        created: 0,
        closed: 0,
        reopened: 0,
        assigned: 0,
        overdue: 0,
      };
      current.created += d.created;
      current.closed += d.closed;
      current.reopened += d.reopened;
      current.assigned += d.assigned;
      current.overdue += d.overdue;
      dailyMap.set(dateKey, current);
    }

    const dates = Array.from(dailyMap.keys());
    const series: DailyTicketSeries = {
      created: dates.map((k) => dailyMap.get(k)!.created),
      closed: dates.map((k) => dailyMap.get(k)!.closed),
      reopened: dates.map((k) => dailyMap.get(k)!.reopened),
      assigned: dates.map((k) => dailyMap.get(k)!.assigned),
      overdue: dates.map((k) => dailyMap.get(k)!.overdue),
    };

    this.totalTickets = series.created.reduce((a, b) => a + b, 0);
    this.resolvedTickets = series.closed.reduce((a, b) => a + b, 0);
    this.pendingTickets = Math.max(this.totalTickets - this.resolvedTickets, 0);
    this.overdueTickets = series.overdue.reduce((a, b) => a + b, 0);

    this.scheduleChartRender(() => this.renderDailyTicketChart(year, dates, series), 0);
  }

  private updateZoomDashboardDaily(year: number): void {
    const filtered = this.zoomData.filter((d) => d.year === year);
    const dailyMap = new Map<
      string,
      { created: number; pending: number; approved: number; rejected: number }
    >();

    for (const d of filtered) {
      const dateKey = `${String(d.month).padStart(2, '0')}-${String(d.day || 1).padStart(2, '0')}-${year}`;
      const current = dailyMap.get(dateKey) ?? {
        created: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
      };
      current.created += d.total;
      current.pending += d.pending;
      current.approved += d.approved;
      current.rejected += d.rejected;
      dailyMap.set(dateKey, current);
    }

    const dates = Array.from(dailyMap.keys());
    const series: DailyZoomSeries = {
      created: dates.map((k) => dailyMap.get(k)!.created),
      pending: dates.map((k) => dailyMap.get(k)!.pending),
      approved: dates.map((k) => dailyMap.get(k)!.approved),
      rejected: dates.map((k) => dailyMap.get(k)!.rejected),
    };

    this.totalZoomCreated = series.created.reduce((a, b) => a + b, 0);
    this.zoomPending = series.pending.reduce((a, b) => a + b, 0);
    this.zoomApproved = series.approved.reduce((a, b) => a + b, 0);
    this.zoomRejected = series.rejected.reduce((a, b) => a + b, 0);

    this.scheduleChartRender(() => this.renderDailyZoomChart(year, dates, series), 0);
  }

  private createLineChartConfig(
    titleText: string,
    labels: string[],
    datasets: ChartConfiguration<'line'>['data']['datasets'],
  ): ChartConfiguration<'line'> {
    return {
      type: 'line',
      plugins: [chartBackgroundPlugin],
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 10,
              boxHeight: 10,
              color: '#334155',
              font: { size: 12 },
              padding: 16,
            },
          },
          title: {
            display: true,
            text: titleText,
            font: { size: 15, weight: 'bold' },
          },
          tooltip: { backgroundColor: '#111827' },
          datalabels: {
            color: '#ffffff',
            font: { size: 8 },
          },
        },
        scales: {
          x: {
            grid: { color: '#cbd5e1', lineWidth: 1 },
            ticks: {
              color: '#1e293b',
              font: { size: 11 },
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 10,
            },
          },
          y: {
            beginAtZero: true,
            grid: { color: '#cbd5e1', lineWidth: 1 },
            ticks: { color: '#1e293b', font: { size: 11 }, precision: 0 },
          },
        },
      },
    };
  }

  private renderDailyTicketChart(
    year: number,
    labels: string[],
    series: DailyTicketSeries,
  ): void {
    this.destroyCanvasChart('ticketChart', this.chart);

    const canvas = document.getElementById('ticketChart') as HTMLCanvasElement | null;
    if (!canvas) return;

    const config = this.createLineChartConfig(
      `Daily Ticket Statistics (${year})`,
      labels,
      [
        { label: 'Created', data: series.created, borderColor: '#2563eb', backgroundColor: '#2563eb', tension: 0, borderWidth: 1.5, pointRadius: 4, pointHoverRadius: 6 },
        { label: 'Closed', data: series.closed, borderColor: '#10b981', backgroundColor: '#10b981', tension: 0, borderWidth: 1.5, pointRadius: 4, pointHoverRadius: 6 },
        { label: 'Reopened', data: series.reopened, borderColor: '#ef4444', backgroundColor: '#ef4444', tension: 0, borderWidth: 1.5, pointRadius: 4, pointHoverRadius: 6 },
        { label: 'Assigned', data: series.assigned, borderColor: '#f59e0b', backgroundColor: '#f59e0b', tension: 0, borderWidth: 1.5, pointRadius: 4, pointHoverRadius: 6 },
        { label: 'Overdue', data: series.overdue, borderColor: '#8b5cf6', backgroundColor: '#8b5cf6', tension: 0, borderWidth: 1.5, pointRadius: 4, pointHoverRadius: 6 },
      ],
    );

    this.chart = new Chart(canvas, config);
  }

  private renderDailyZoomChart(
    year: number,
    labels: string[],
    series: DailyZoomSeries,
  ): void {
    this.destroyCanvasChart('zoomChart', this.chart);

    const canvas = document.getElementById('zoomChart') as HTMLCanvasElement | null;
    if (!canvas) return;

    const config = this.createLineChartConfig(
      `Daily Zoom Statistics (${year})`,
      labels,
      [
        { label: 'Created', data: series.created, borderColor: '#2563eb', backgroundColor: '#2563eb', tension: 0, borderWidth: 1.5, pointRadius: 4, pointHoverRadius: 6 },
        { label: 'Pending', data: series.pending, borderColor: '#f59e0b', backgroundColor: '#f59e0b', tension: 0, borderWidth: 1.5, pointRadius: 4, pointHoverRadius: 6 },
        { label: 'Approved', data: series.approved, borderColor: '#10b981', backgroundColor: '#10b981', tension: 0, borderWidth: 1.5, pointRadius: 4, pointHoverRadius: 6 },
        { label: 'Rejected', data: series.rejected, borderColor: '#ef4444', backgroundColor: '#ef4444', tension: 0, borderWidth: 1.5, pointRadius: 4, pointHoverRadius: 6 },
      ],
    );

    this.chart = new Chart(canvas, config);
  }

  renderPmsChart(): void {
    const canvas = document.getElementById('pmsChart') as HTMLCanvasElement | null;
    if (!canvas) {
      console.warn('pmsChart canvas not found in DOM');
      return;
    }

    this.destroyCanvasChart('pmsChart', this.pmsChartInstance);

    this.pmsChartInstance = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['Pending', 'Approved', 'In Progress', 'Completed', 'Rejected / Cancelled'],
        datasets: [
          {
            label: 'PMS Requests',
            data: [
              this.pmsPending,
              this.pmsApproved,
              this.pmsInProgress,
              this.pmsCompleted,
              this.pmsRejectedCancelled,
            ],
            backgroundColor: ['#f59e0b', '#0ea5e9', '#6366f1', '#10b981', '#ef4444'],
            borderRadius: 8,
            maxBarThickness: 60,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0 },
          },
        },
      },
    });
  }

  exportToExcel(): void {
    if (this.selectedStatType === 'ticket') {
      const exportData = this.allData
        .filter((d) => d.year === this.selectedYear)
        .map((d) => ({
          Year: d.year,
          Month: this.months[d.month - 1] || d.month,
          Created: d.created,
          Closed: d.closed,
          'Reopened (Total Events)': d.reopened,
          Assigned: d.assigned,
          Overdue: d.overdue,
        }));

      if (!exportData.length) return;
      this.saveExcelBlob(exportData, 'Ticket Stats', `Ticket_Stats_${this.selectedYear}.xlsx`);
    } else if (this.selectedStatType === 'zoom') {
      const exportData = this.zoomData
        .filter((d) => d.year === this.selectedYear)
        .map((d) => ({
          Year: d.year,
          Month: this.months[d.month - 1] || d.month,
          Created: d.total,
          Pending: d.pending,
          Approved: d.approved,
          Rejected: d.rejected,
        }));

      if (!exportData.length) return;
      this.saveExcelBlob(exportData, 'Zoom Stats', `Zoom_Stats_${this.selectedYear}.xlsx`);
    } else if (this.selectedStatType === 'pms') {
      if (!this.filteredPmsRequests.length) return;
      const exportData = this.filteredPmsRequests.map((req) => ({
        'Date Requested': req.DateRequested || '',
        'Preferred Date/Time': req.PreferredDateTime || '',
        Status: req.Status || 'Pending',
      }));
      this.saveExcelBlob(exportData, 'PMS Requests', `PMS_Requests_${this.selectedYear}.xlsx`);
    }
  }

  private saveExcelBlob(
    data: Record<string, unknown>[],
    sheetName: string,
    fileName: string,
  ): void {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(
      new Blob([buf], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      fileName,
    );
  }
}