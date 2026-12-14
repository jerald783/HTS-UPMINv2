/* =========================
   IMPORTS
========================= */
import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

import { TicketService } from '../../../../services/UserServices/ticket.service';
import { AdmZoomScheduleService } from '../../../../services/UserServices/zoom-schedule.service';
import { FeedbackService } from '../../../../services/UserServices/feedback.service';
import { PmsRequest, PmsService } from '../../../../services/UserServices/pms.service';

Chart.register(...registerables, ChartDataLabels);

/* =========================
   TYPES & INTERFACES
========================= */
export type ExportDataset = 'ticket' | 'zoom' | 'feedback' | 'sla' | 'pms';
export type DatePreset = '7d' | '30d' | 'thisMonth' | 'ytd' | '';

interface TicketStat {
  year: number;
  month: number;
  day: number;
  created: number;
  closed: number;
  reopened: number;
  assigned: number;
  overdue: number;
}

interface ZoomStat {
  year: number;
  month: number;
  day: number;
  total: number;
  pending: number;
  approved: number;
  completed: number;
  rejected: number;
}

interface FeedbackStat {
  Year: number;
  Month: number;
  SupportAgent: string;
  TotalFeedbacks: number;
  AvgRating: number;
  AvgResponseTime: number;
  AvgTechnicalKnowledge: number;
  AvgProfessionalism: number;
  AvgCommunication: number;
  AvgResolution: number;
  FeedbackText?: string;
}

interface SlaStat {
  priority: string;
  totalResolved: number;
  withinSLA: number;
  beyondSLA: number;
  slaPercentage: number;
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
  completed: number[];
  rejected: number[];
}

/* =========================
   CUSTOM CHART.JS PLUGIN
   Dual-tone chart background area
========================= */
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

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(
      chartArea.left,
      chartArea.top + chartArea.height * 0.5,
      chartArea.width,
      chartArea.height * 0.5,
    );
    ctx.restore();
  },
};

/* =========================
   COMPONENT
========================= */
@Component({
  selector: 'app-ito-admin-dashboard',
  standalone: false,
  templateUrl: './ito-admin-dashboard.component.html',
  styleUrl: './ito-admin-dashboard.component.scss',
})
export class ItoAdminDashboardComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private renderTimer?: ReturnType<typeof setTimeout>;

  /* =========================
     CHARTS
  ========================= */
  private chart?: Chart;
  private zoomChart?: Chart;
  private agentChart?: Chart;
  private feedbackChart?: Chart;
  private slaChart?: Chart;
  private pmsChartInstance?: Chart;

  /* =========================
     COMMON
  ========================= */
  readonly months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
isFloatingFilterOpen = false;
  selectedYear = new Date().getFullYear();
  availableYears: number[] = [];

  showFilters = false;
  fromDate = '';
  toDate = '';
  activePreset: DatePreset = '';
  exportTarget: ExportDataset = 'ticket';

  /* =========================
     TICKET DATA & KPI
  ========================= */
  allData: TicketStat[] = [];
  totalTickets = 0;
  resolvedTickets = 0;
  pendingTickets = 0;
  overdueTickets = 0;

  /* =========================
     ZOOM DATA & KPI
  ========================= */
  zoomData: ZoomStat[] = [];
  totalZoomCreated = 0;
  zoomPending = 0;
  zoomApproved = 0;
  zoomCompleted = 0;
  zoomRejected = 0;

  /* =========================
     FEEDBACK DATA
  ========================= */
  feedbackStats: FeedbackStat[] = [];

  /* =========================
     SLA COMPLIANCE DATA
  ========================= */
  slaStats: SlaStat[] = [];
  overallSlaPercentage = 0;
  totalSlaResolved = 0;
  totalWithinSla = 0;
  totalBeyondSla = 0;

  /* =========================
     PMS DATA & KPI
  ========================= */
  allPmsRequests: PmsRequest[] = [];
  filteredPmsRequests: PmsRequest[] = [];
  totalPmsRequests = 0;
  pmsPending = 0;
  pmsApproved = 0;
  pmsInProgress = 0;
  pmsCompleted = 0;
  pmsRejectedCancelled = 0;

  /* =========================
     COMMENT MODAL STATE
  ========================= */
  isCommentModalOpen = false;
  selectedCommentAgent = '';
  selectedComments: string[] = [];

  constructor(
    private ticketService: TicketService,
    private zoomService: AdmZoomScheduleService,
    private feedbackService: FeedbackService,
    private pmsService: PmsService,
  ) {}

  /* =========================
     LIFECYCLE
  ========================= */
  ngOnInit(): void {
    this.loadAllYears();
    this.loadData();
  }

  ngOnDestroy(): void {
    if (this.renderTimer) {
      clearTimeout(this.renderTimer);
    }
    this.destroy$.next();
    this.destroy$.complete();
    this.destroyAllCharts();
  }

@HostListener('document:keydown.escape')
onEscapeKey(): void {
  if (this.isCommentModalOpen) {
    this.closeCommentModal();
  } else if (this.isFloatingFilterOpen) {
    this.isFloatingFilterOpen = false;
  }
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
  /* =========================
     TEMPLATE TRACKBY & UI HELPERS
  ========================= */
  trackByValue(_index: number, item: string | number): string | number {
    return item;
  }

  trackByIndex(index: number): number {
    return index;
  }

  trackByPriority(_index: number, stat: SlaStat): string {
    return stat.priority;
  }

  trackByAgent(index: number, stat: FeedbackStat): string {
  return stat.SupportAgent || `agent-${index}`;
}

  scrollToSection(sectionId: string): void {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  getSlaBadgeClass(percentage: number): string {
    if (percentage >= 90) return 'bg-emerald-100 text-emerald-800';
    if (percentage >= 75) return 'bg-amber-100 text-amber-800';
    return 'bg-rose-100 text-rose-800';
  }

  getSlaBarClass(percentage: number): string {
    if (percentage >= 90) return 'bg-emerald-500';
    if (percentage >= 75) return 'bg-amber-500';
    return 'bg-rose-500';
  }

  /* =========================
     INITIAL YEARS & DATA LOADERS
  ========================= */
  loadAllYears(): void {
    this.ticketService
      .getTicketStats()
      .pipe(
        takeUntil(this.destroy$),
        catchError((err) => {
          console.error('Error loading available years:', err);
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

  loadData(): void {
    this.destroyAllCharts();

    const fromParam = this.fromDate || undefined;
    const toParam = this.toDate || undefined;
    const yearForAgent = !fromParam && !toParam ? this.selectedYear : undefined;

    forkJoin({
      tickets: this.ticketService.getTicketStats(this.fromDate, this.toDate).pipe(
        catchError((err) => {
          console.error('Error loading ticket stats:', err);
          return of([]);
        }),
      ),
      zoom: this.zoomService.getZoomStats(this.fromDate, this.toDate).pipe(
        catchError((err) => {
          console.error('Error loading Zoom stats:', err);
          return of([]);
        }),
      ),
      agents: this.ticketService
        .getAgentClosingStats(fromParam, toParam, yearForAgent)
        .pipe(
          catchError((err) => {
            console.error('Error loading agent stats:', err);
            return of([]);
          }),
        ),
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe(({ tickets, zoom, agents }) => {
        this.processTicketData(tickets || []);
        this.processZoomData(zoom || []);
        this.renderAgentPieChart(agents || []);

        this.loadFeedbackStats();
        this.loadSlaStats();
        this.loadPmsStats();
      });
  }

  /* =========================
     FILTER EVENTS & PRESETS
  ========================= */
  onYearChange(): void {
    this.selectedYear = Number(this.selectedYear);
    this.fromDate = `${this.selectedYear}-01-01`;
    this.toDate = `${this.selectedYear}-12-31`;
    this.activePreset = '';
    this.loadData();
  }

  applyFilters(): void {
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

  private getEffectiveDateBounds(): { from: string; to: string } {
    return {
      from: this.fromDate || (this.selectedYear ? `${this.selectedYear}-01-01` : ''),
      to: this.toDate || (this.selectedYear ? `${this.selectedYear}-12-31` : ''),
    };
  }

  /* =========================
     TICKET PROCESSING & KPI
  ========================= */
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

    this.renderDailyTicketChart(year, dates, series);
  }

  /* =========================
     ZOOM PROCESSING & KPI
  ========================= */
  private processZoomData(data: any[]): void {
    this.zoomData = data.map((d) => ({
      year: Number(d.Year),
      month: Number(d.Month),
      day: Number(d.Day || d.DayOfMonth || 1),
      total: Number(d.Total || 0),
      pending: Number(d.Pending || 0),
      approved: Number(d.Approved || 0),
      completed: Number(d.Completed || 0),
      rejected: Number(d.Rejected || 0),
    }));

    this.updateZoomDashboardDaily(this.selectedYear);
  }

  private updateZoomDashboardDaily(year: number): void {
    const filtered = this.zoomData.filter((d) => d.year === year);
    const dailyMap = new Map<
      string,
      { created: number; pending: number; approved: number; completed: number; rejected: number }
    >();

    for (const d of filtered) {
      const dateKey = `${String(d.month).padStart(2, '0')}-${String(d.day || 1).padStart(2, '0')}-${year}`;
      const current = dailyMap.get(dateKey) ?? {
        created: 0,
        pending: 0,
        approved: 0,
        completed: 0,
        rejected: 0,
      };
      current.created += d.total;
      current.pending += d.pending;
      current.approved += d.approved;
      current.completed += d.completed;
      current.rejected += d.rejected;
      dailyMap.set(dateKey, current);
    }

    const dates = Array.from(dailyMap.keys());
    const series: DailyZoomSeries = {
      created: dates.map((k) => dailyMap.get(k)!.created),
      pending: dates.map((k) => dailyMap.get(k)!.pending),
      approved: dates.map((k) => dailyMap.get(k)!.approved),
      completed: dates.map((k) => dailyMap.get(k)!.completed),
      rejected: dates.map((k) => dailyMap.get(k)!.rejected),
    };

    this.totalZoomCreated = series.created.reduce((a, b) => a + b, 0);
    this.zoomPending = series.pending.reduce((a, b) => a + b, 0);
    this.zoomApproved = series.approved.reduce((a, b) => a + b, 0);
    this.zoomCompleted = series.completed.reduce((a, b) => a + b, 0);
    this.zoomRejected = series.rejected.reduce((a, b) => a + b, 0);

    this.renderDailyZoomChart(year, dates, series);
  }

  /* =========================
     FEEDBACK API & PROCESSING
  ========================= */
  private loadFeedbackStats(): void {
    const { from, to } = this.getEffectiveDateBounds();

    this.feedbackService
      .getFeedbackStats(from || undefined, to || undefined)
      .pipe(
        takeUntil(this.destroy$),
        catchError((err) => {
          console.error('Error fetching feedback stats:', err);
          return of([]);
        }),
      )
      .subscribe((data) => {
        this.feedbackStats = data || [];
        this.renderFeedbackChart();
      });
  }

  /* =========================
     SLA API & PROCESSING
  ========================= */
  private loadSlaStats(): void {
    const { from, to } = this.getEffectiveDateBounds();

    this.ticketService
      .getSlaComplianceStats(from || undefined, to || undefined)
      .pipe(
        takeUntil(this.destroy$),
        catchError((err) => {
          console.error('Error fetching SLA compliance stats:', err);
          return of([]);
        }),
      )
      .subscribe((data: any[]) => {
        this.slaStats = (data || []).map((s) => ({
          priority: s.priority || s.Priority || 'Unknown',
          totalResolved: Number(s.totalResolved ?? s.TotalResolved ?? 0),
          withinSLA: Number(s.withinSLA ?? s.WithinSLA ?? 0),
          beyondSLA: Number(s.beyondSLA ?? s.BeyondSLA ?? 0),
          slaPercentage: Number(s.slaPercentage ?? s.SlaPercentage ?? 0),
        }));

        this.totalSlaResolved = this.slaStats.reduce((sum, s) => sum + s.totalResolved, 0);
        this.totalWithinSla = this.slaStats.reduce((sum, s) => sum + s.withinSLA, 0);
        this.totalBeyondSla = this.slaStats.reduce((sum, s) => sum + s.beyondSLA, 0);

        this.overallSlaPercentage =
          this.totalSlaResolved > 0
            ? Number(((this.totalWithinSla / this.totalSlaResolved) * 100).toFixed(2))
            : 0;

        this.renderSlaChart();
      });
  }

  /* =========================
     PMS API & PROCESSING
  ========================= */
  private loadPmsStats(): void {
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

  processPmsData(data: PmsRequest[]): void {
    this.allPmsRequests = data || [];
    const fromBound = this.fromDate ? this.parseLocalDate(this.fromDate, false) : null;
    const toBound = this.toDate ? this.parseLocalDate(this.toDate, true) : null;

    this.filteredPmsRequests = this.allPmsRequests.filter((req) => {
      const rawDate = req.DateRequested || req.PreferredDateTime;
      if (!rawDate) return true;

      const d = new Date(rawDate);
      if (Number.isNaN(d.getTime())) return true;

      if (!fromBound && !toBound && this.selectedYear && d.getFullYear() !== Number(this.selectedYear)) {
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

    if (this.renderTimer) {
      clearTimeout(this.renderTimer);
    }
    this.renderTimer = setTimeout(() => this.renderPmsChart(), 50);
  }

  /* =========================
     CHARTS RENDERING
  ========================= */
  private destroyCanvasChart(canvasId: string, instance?: Chart): void {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
    const existing = canvas ? Chart.getChart(canvas) : undefined;
    existing?.destroy();
    if (instance && instance !== existing) {
      instance.destroy();
    }
  }

  private destroyAllCharts(): void {
    this.destroyCanvasChart('ticketChart', this.chart);
    this.chart = undefined;

    this.destroyCanvasChart('zoomChart', this.zoomChart);
    this.zoomChart = undefined;

    this.destroyCanvasChart('agentPieChart', this.agentChart);
    this.agentChart = undefined;

    this.destroyCanvasChart('feedbackChart', this.feedbackChart);
    this.feedbackChart = undefined;

    this.destroyCanvasChart('slaChart', this.slaChart);
    this.slaChart = undefined;

    this.destroyCanvasChart('pmsChart', this.pmsChartInstance);
    this.pmsChartInstance = undefined;
  }

  private createDailyLineChartConfig(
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
            align: 'center',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 12,
              boxHeight: 12,
              color: '#6b7280',
              font: { size: 13, weight: 'normal' },
              padding: 20,
            },
          },
          title: {
            display: true,
            text: titleText,
            font: { size: 16, weight: 'bold' },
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
              color: '#334155',
              font: { size: 11, weight: 500 },
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 10,
            },
          },
          y: {
            beginAtZero: true,
            grid: { color: '#cbd5e1', lineWidth: 1 },
            ticks: {
              color: '#334155',
              font: { size: 11, weight: 500 },
              precision: 0,
            },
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

    const config = this.createDailyLineChartConfig(
      `Daily Ticket Statistics (${year})`,
      labels,
      [
        { label: 'Created', data: series.created, borderColor: '#2563eb', backgroundColor: '#2563eb', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
        { label: 'Closed', data: series.closed, borderColor: '#10b981', backgroundColor: '#10b981', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
        { label: 'Reopened', data: series.reopened, borderColor: '#ef4444', backgroundColor: '#ef4444', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
        { label: 'Assigned', data: series.assigned, borderColor: '#f59e0b', backgroundColor: '#f59e0b', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
        { label: 'Overdue', data: series.overdue, borderColor: '#8b5cf6', backgroundColor: '#8b5cf6', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
      ],
    );

    this.chart = new Chart('ticketChart', config);
  }

  private renderDailyZoomChart(
    year: number,
    labels: string[],
    series: DailyZoomSeries,
  ): void {
    this.destroyCanvasChart('zoomChart', this.zoomChart);

    const config = this.createDailyLineChartConfig(
      `Daily Zoom Statistics (${year})`,
      labels,
      [
        { label: 'Created', data: series.created, borderColor: '#2563eb', backgroundColor: '#2563eb', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
        { label: 'Pending', data: series.pending, borderColor: '#f59e0b', backgroundColor: '#f59e0b', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
        { label: 'Approved', data: series.approved, borderColor: '#10b981', backgroundColor: '#10b981', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
        { label: 'Completed', data: series.completed, borderColor: '#751011', backgroundColor: '#751011', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
        { label: 'Rejected', data: series.rejected, borderColor: '#ef4444', backgroundColor: '#ef4444', tension: 0, borderWidth: 1.5, pointRadius: 4.5, pointHoverRadius: 6 },
      ],
    );

    this.zoomChart = new Chart('zoomChart', config);
  }

  private renderAgentPieChart(data: any[]): void {
    this.destroyCanvasChart('agentPieChart', this.agentChart);

    const labels = data.map((d) => d.Agent || 'Unassigned');
    const values = data.map((d) => Number(d.ClosedTickets || 0));

    this.agentChart = new Chart('agentPieChart', {
      type: 'pie',
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: [
              '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
              '#8b5cf6', '#14b8a6', '#f97316',
            ],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
          title: {
            display: true,
            text: 'Tickets per Agent',
            font: { size: 16, weight: 'bold' },
          },
          datalabels: {
            color: '#ffffff',
            font: { size: 11 },
          },
        },
      },
    });
  }

  private renderFeedbackChart(): void {
    this.destroyCanvasChart('feedbackChart', this.feedbackChart);

    const agentMap = new Map<string, { totalRating: number; count: number }>();

    for (const stat of this.feedbackStats) {
      const agent = stat.SupportAgent || 'Unassigned';
      const entry = agentMap.get(agent) ?? { totalRating: 0, count: 0 };
      entry.totalRating += Number(stat.AvgRating || 0) * Number(stat.TotalFeedbacks || 0);
      entry.count += Number(stat.TotalFeedbacks || 0);
      agentMap.set(agent, entry);
    }

    const labels = Array.from(agentMap.keys());
    const scores = labels.map((agent) => {
      const entry = agentMap.get(agent)!;
      return entry.count > 0
        ? Number((entry.totalRating / entry.count).toFixed(2))
        : 0;
    });

    this.feedbackChart = new Chart('feedbackChart', {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Overall Rating (Out of 5)',
            data: scores,
            backgroundColor: '#005b36',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true } },
          title: {
            display: true,
            text: 'Support Agent Average Overall Performance Rating',
            font: { size: 16, weight: 'bold' },
          },
          datalabels: {
            color: '#ffffff',
            font: { size: 11 },
          },
        },
        scales: {
          y: { beginAtZero: true, max: 5 },
          x: { grid: { display: false } },
        },
      },
    });
  }

  private renderSlaChart(): void {
    this.destroyCanvasChart('slaChart', this.slaChart);

    const priorities = this.slaStats.map((s) => s.priority);

    const withinSlaData = this.slaStats.map((s) => {
      const total = s.withinSLA + s.beyondSLA;
      return total > 0 ? Number(((s.withinSLA / total) * 100).toFixed(2)) : 0;
    });

    const beyondSlaData = this.slaStats.map((s) => {
      const total = s.withinSLA + s.beyondSLA;
      return total > 0 ? Number(((s.beyondSLA / total) * 100).toFixed(2)) : 0;
    });

    this.slaChart = new Chart('slaChart', {
      type: 'bar',
      data: {
        labels: priorities,
        datasets: [
          {
            label: 'Resolved Within SLA',
            data: withinSlaData,
            backgroundColor: '#1E4D2B',
            borderRadius: 0,
          },
          {
            label: 'Resolved Beyond SLA',
            data: beyondSlaData,
            backgroundColor: '#751011',
            borderRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true },
          },
          title: {
            display: true,
            text: 'SLA Compliance by Priority Level',
            font: { size: 16, weight: 'bold' },
          },
          datalabels: {
            color: '#ffffff',
            font: { size: 11 },
            formatter: (value: number) => `${value}%`,
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const stat = this.slaStats[context.dataIndex];
                const count =
                  context.datasetIndex === 0 ? stat?.withinSLA : stat?.beyondSLA;
                return `${context.dataset.label}: ${count ?? 0}`;
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
          },
          y: {
            stacked: true,
            beginAtZero: true,
            max: 100,
            ticks: {
              callback: (value: string | number) => `${value}%`,
            },
          },
        },
      },
    });
  }

  renderPmsChart(): void {
    const canvas = document.getElementById('pmsChart') as HTMLCanvasElement | null;
    if (!canvas) return;

    this.destroyCanvasChart('pmsChart', this.pmsChartInstance);

    this.pmsChartInstance = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: [
          'Pending',
          'Approved',
          'In Progress',
          'Completed',
          'Rejected / Cancelled',
        ],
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
            backgroundColor: [
              '#f59e0b',
              '#0ea5e9',
              '#6366f1',
              '#10b981',
              '#ef4444',
            ],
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
          datalabels: {
            color: '#ffffff',
            font: { size: 11 },
          },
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

  /* =========================
     EXPORT EXCEL
  ========================= */
  exportToExcel(dataset: ExportDataset = this.exportTarget): void {
    if (dataset === 'ticket') {
      const exportData = this.allData
        .filter((d) => d.year === this.selectedYear)
        .map((d) => ({
          Year: d.year,
          Month: this.months[d.month - 1] || d.month,
          Day: d.day,
          Created: d.created,
          Closed: d.closed,
          'Reopened (Total Events)': d.reopened,
          Assigned: d.assigned,
          Overdue: d.overdue,
        }));

      if (!exportData.length) return;
      this.saveExcelBlob(exportData, 'Ticket Stats', `Ticket_Stats_${this.selectedYear}.xlsx`);
    } else if (dataset === 'zoom') {
      const exportData = this.zoomData
        .filter((d) => d.year === this.selectedYear)
        .map((d) => ({
          Year: d.year,
          Month: this.months[d.month - 1] || d.month,
          Day: d.day,
          Created: d.total,
          Pending: d.pending,
          Approved: d.approved,
          Completed: d.completed,
          Rejected: d.rejected,
        }));

      if (!exportData.length) return;
      this.saveExcelBlob(exportData, 'Zoom Stats', `Zoom_Stats_${this.selectedYear}.xlsx`);
    } else if (dataset === 'feedback') {
      if (!this.feedbackStats.length) return;
      const exportData = this.feedbackStats.map((stat) => ({
        Year: stat.Year,
        Month: this.months[stat.Month - 1] || stat.Month,
        'Support Agent': stat.SupportAgent,
        'Total Feedbacks': stat.TotalFeedbacks,
        'Avg Rating': stat.AvgRating,
        'Avg Response Time': stat.AvgResponseTime,
        'Avg Technical Knowledge': stat.AvgTechnicalKnowledge,
        'Avg Professionalism': stat.AvgProfessionalism,
        'Avg Communication': stat.AvgCommunication,
        'Avg Resolution': stat.AvgResolution,
        'Comments / Feedback': stat.FeedbackText || 'No comments',
      }));
      this.saveExcelBlob(exportData, 'Feedback Stats', `Feedback_Stats_${this.selectedYear}.xlsx`);
    } else if (dataset === 'sla') {
      if (!this.slaStats.length) return;
      const exportData = this.slaStats.map((stat) => ({
        Priority: stat.priority,
        'Total Resolved': stat.totalResolved,
        'Within SLA': stat.withinSLA,
        'Beyond SLA': stat.beyondSLA,
        'SLA Compliance (%)': `${stat.slaPercentage}%`,
      }));
      this.saveExcelBlob(exportData, 'SLA Compliance Stats', `SLA_Compliance_Stats_${this.selectedYear}.xlsx`);
    } else if (dataset === 'pms') {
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

  /* =========================
     MODAL STATE & METHODS
  ========================= */
  openCommentModal(stat: FeedbackStat): void {
    this.selectedCommentAgent = stat.SupportAgent || 'Unassigned';
    this.selectedComments = stat.FeedbackText
      ? stat.FeedbackText.split(/\s*\|\s*/).map((c) => c.trim()).filter(Boolean)
      : [];
    this.isCommentModalOpen = true;
  }

  closeCommentModal(): void {
    this.isCommentModalOpen = false;
    this.selectedComments = [];
    this.selectedCommentAgent = '';
  }
  showScrollTop = false;

@HostListener('window:scroll')
onWindowScroll(): void {
  this.showScrollTop = window.scrollY > 300;
}

scrollToTop(): void {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
}
}