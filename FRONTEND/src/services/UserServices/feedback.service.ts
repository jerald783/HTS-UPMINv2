
// import { Injectable } from '@angular/core';
// import { HttpClient, HttpParams } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { AppInitService } from '../app-init.service';

// /* =========================
//    INTERFACES
// ========================= */
// export interface FeedbackStat {
//   Year: number;
//   Month: number;
//   SupportAgent: string;
//   TotalFeedbacks: number;
//   AvgRating: number;
//   AvgResponseTime: number;
//   AvgTechnicalKnowledge: number;
//   AvgProfessionalism: number;
//   AvgCommunication: number;
//   AvgResolution: number;
// }

// // feedback.service.ts

// export interface TicketFeedback {
//   TicketNumber?: string;
//   CompanyName?: string;
//   Unit?: string;
//   FullName?: string;
//   Email?: string;
//   Phone?: string;
//   SupportAgent?: string;
//   OtherIssue?: string;
//   IssueType?: string;
//   SupportChannel?: string;
//   DateRequested?: string;
//   SignatureImagePath?: string;
//   Rating?: number;
//   [key: string]: any; // Allows additional dynamic properties flexible matching
// }

// /* =========================
//    SERVICE
// ========================= */
// @Injectable({
//   providedIn: 'root',
// })
// export class FeedbackService {
//   constructor(
//     private http: HttpClient,
//     private appInit: AppInitService
//   ) {}

//   /**
//    * Dynamic base URL resolver
//    */
//   get apiUrlFeedback(): string {
//     return `${this.appInit.apiURL}/api/TicketFeedback`;
//   }

//   /**
//    * POST: Submit new feedback for a ticket
//    */
//   submitFeedback(feedback: TicketFeedback): Observable<any> {
//     return this.http.post(this.apiUrlFeedback, feedback);
//   }

//   /**
//    * GET: Retrieve feedback submitted by a specific user email
//    */
//   getFeedbackByUser(email: string): Observable<TicketFeedback[]> {
//     return this.http.get<TicketFeedback[]>(
//       `${this.apiUrlFeedback}/byUser/${encodeURIComponent(email)}`
//     );
//   }

//   /**
//    * GET: Retrieve feedback metrics grouped by agent and date range
//    */
//   getFeedbackStats(
//     fromDate?: string,
//     toDate?: string
//   ): Observable<FeedbackStat[]> {
//     let params = new HttpParams();

//     if (fromDate) params = params.set('fromDate', fromDate);
//     if (toDate) params = params.set('toDate', toDate);

//     return this.http.get<FeedbackStat[]>(`${this.apiUrlFeedback}/stats`, {
//       params,
//     });
//   }
// getAllFeedback(): Observable<any[]> {
//     return this.http.get<any[]>(this.apiUrlFeedback);
//   }
// }
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppInitService } from '../app-init.service';

/* =========================
   INTERFACES
========================= */
export interface FeedbackStat {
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
}

export interface TicketFeedback {
  TicketNumber?: string;
  CompanyName?: string;
  Unit?: string;
  FullName?: string;
  Email?: string;
  Phone?: string;
  SupportAgent?: string;
  OtherIssue?: string;
  IssueType?: string;
  SupportChannel?: string;
  DateRequested?: string;
  SignatureImagePath?: string;
  Rating?: number;
  [key: string]: any; 
}

/* =========================
   SERVICE
========================= */
@Injectable({
  providedIn: 'root',
})
export class FeedbackService {
  constructor(
    private http: HttpClient,
    private appInit: AppInitService
  ) {}

  /**
   * Dynamic base URL resolver
   */
  get apiUrlFeedback(): string {
    return `${this.appInit.apiURL}/api/TicketFeedback`;
  }

  /**
   * POST: Submit new feedback for a ticket
   */
  submitFeedback(feedback: TicketFeedback): Observable<any> {
    return this.http.post(this.apiUrlFeedback, feedback);
  }

  /**
   * GET: Retrieve paginated feedback submitted by a specific user email
   */
  getFeedbackByUser(email: string, limit: number = 50, offset: number = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<any>(
      `${this.apiUrlFeedback}/byUser/${encodeURIComponent(email)}`,
      { params }
    );
  }

  /**
   * GET: Retrieve feedback metrics grouped by agent and date range
   */
  getFeedbackStats(
    fromDate?: string,
    toDate?: string
  ): Observable<FeedbackStat[]> {
    let params = new HttpParams();

    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);

    return this.http.get<FeedbackStat[]>(`${this.apiUrlFeedback}/stats`, {
      params,
    });
  }

  /**
   * GET: Retrieve all feedback paginated
   */
  getAllFeedback(limit: number = 50, offset: number = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<any>(this.apiUrlFeedback, { params });
  }
}