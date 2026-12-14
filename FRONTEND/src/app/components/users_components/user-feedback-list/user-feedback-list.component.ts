import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { FeedbackService } from '../../../../services/UserServices/feedback.service';

@Component({
  selector: 'app-user-feedback-list',
  standalone: false,
  templateUrl: './user-feedback-list.component.html',
  styleUrl: './user-feedback-list.component.scss',
})
export class UserFeedbackListComponent implements OnInit, AfterViewInit {
  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = [
    'TicketNumber',
    'FullName',
    'SupportAgent',
    'DateRequested',
    'Rating',
    'Action',
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  selectedFeedback: any = null;
  searchTerm: string = '';
  isLoading: boolean = false;

  constructor(private feedbackService: FeedbackService) {
    this.dataSource.filterPredicate = (data: any, filter: string): boolean => {
      const term = filter.trim().toLowerCase();
      return (
        data.TicketNumber?.toLowerCase().includes(term) ||
        data.FullName?.toLowerCase().includes(term) ||
        data.CompanyName?.toLowerCase().includes(term) ||
        data.SupportAgent?.toLowerCase().includes(term) ||
        false
      );
    };
  }

  ngOnInit(): void {
    this.loadFeedback();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadFeedback(): void {
    this.isLoading = true;
    this.feedbackService.getAllFeedback(500, 0).subscribe({
      next: (response) => {
        this.dataSource.data = response?.data || [];
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching feedback list:', err);
        this.isLoading = false;
      },
    });
  }

  filterFeedback(): void {
    this.dataSource.filter = this.searchTerm.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  viewFeedback(item: any): void {
    this.selectedFeedback = {
      ...item,
      ratingsDetail: {
        responseTime: item.ResponseTime,
        technicalKnowledge: item.TechnicalKnowledge,
        professionalism: item.Professionalism,
        communication: item.Communication,
        resolution: item.Resolution,
      },
    };
  }

  closeModal(): void {
    this.selectedFeedback = null;
  }
}