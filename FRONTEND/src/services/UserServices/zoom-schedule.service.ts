// import { HttpClient } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import { BehaviorSubject, Observable } from 'rxjs';
// import { AppInitService } from '../app-init.service';
// import * as signalR from '@microsoft/signalr'
// @Injectable({
//   providedIn: 'root',
// })
// export class AdmZoomScheduleService {

//   constructor(
//     private http: HttpClient,
//     private appInit: AppInitService
//   ) {}
// private hubConnection!: signalR.HubConnection;

//   // 🔹 Base API
//   private get apiUrl(): string {
//     return `${this.appInit.apiURL}/api`;
//   }
//   private ZoomScheduleAddedSubject = new BehaviorSubject<any>(null);
//   ZoomScheduleAdded$ = this.ZoomScheduleAddedSubject.asObservable();

// startConnection(): Promise<void> {
//   const signalRUrl = `${this.appInit.apiURL}/hubs/notification`;

//   this.hubConnection = new signalR.HubConnectionBuilder()
//     .withUrl(signalRUrl, { withCredentials: true })
//     .withAutomaticReconnect()
//     .build();

//   // Subscribe to hub events
//   this.hubConnection.on('ZoomScheduleAdded', (schedule) => {
//     this.ZoomScheduleAddedSubject.next(schedule);
//   });

//   // Return the Promise from start()
//   return this.hubConnection
//     .start()
//     .then(() => console.log('✅ SignalR connected'))
//     .catch((err) => {
//       console.error('❌ SignalR error:', err);
//       throw err; // rethrow so the caller can handle it
//     });
// }



//   // 🔹 Zoom Schedule API
//   get apiUrlZoomSchedule(): string {
//     return `${this.appInit.apiURL}/api/ZoomSchedule`;
//   }

//   // ===============================
//   // 📌 REPOSITORY METHODS
//   // ===============================

//   // GET ALL SCHEDULES
//   getZoomSchedules(): Observable<any[]> {
//     return this.http.get<any[]>(this.apiUrlZoomSchedule);
//   }

//   // GET SCHEDULES BY DATE (CALENDAR CLICK)
//   getZoomSchedulesByDate(date: string): Observable<any[]> {
//     return this.http.get<any[]>(
//       `${this.apiUrlZoomSchedule}/bydate/${date}`
//     );
//   }
//   getZoomScheduleById(id: number) {
//   return this.http.get<any[]>(`${this.apiUrl}/ZoomSchedule/${id}`);
// }
// getAttachment(fileName: string) {
//   return this.http.get(`${this.apiUrlZoomSchedule}/attachment/${fileName}`, {
//     responseType: 'blob',
//   });

// }


//   // ADD NEW SCHEDULE
// addZoomSchedule(data: FormData) {
//   return this.http.post(this.apiUrl + '/ZoomSchedule', data);
// }

// updateZoomSchedule(id: number, formData: FormData) {
//   return this.http.put(`${this.apiUrl}/ZoomSchedule/${id}`, formData);
// }

//   // UPDATE SCHEDULE
// updateZoomScheduleStatus(id: number, status: string) {
//   return this.http.put(
//     this.apiUrl + '/ZoomSchedule/status/' + id,
//     { status: status }
//   );
// }


//   // DELETE SCHEDULE
//   deleteZoomSchedule(id: number) {
//     return this.http.delete(
//       `${this.apiUrlZoomSchedule}/${id}`
//     );
//   }
// getZoomSchedulesByUser(email: string) {
//   return this.http.get<any[]>(`${this.apiUrl}/ZoomSchedule/user/${email}`);
// }

// // ===============================
// // GET ZOOM STATS BY MONTH/YEAR
// // ===============================
// getZoomStats(fromDate?: string, toDate?: string): Observable<any[]> {
//   let url = `${this.apiUrlZoomSchedule}/zoomstats`;

//   // Add query parameters if provided
//   const params: string[] = [];
//   if (fromDate) params.push(`fromDate=${fromDate}`);
//   if (toDate) params.push(`toDate=${toDate}`);
//   if (params.length) url += `?${params.join('&')}`;

//   return this.http.get<any[]>(url);
// }
// // }





// import { Injectable } from '@angular/core';
// import { HttpClient, HttpParams } from '@angular/common/http';
// import { BehaviorSubject, Observable } from 'rxjs';
// import { AppInitService } from '../app-init.service';
// import * as signalR from '@microsoft/signalr'

// @Injectable({
//   providedIn: 'root',
// })
// export class AdmZoomScheduleService {

//   constructor(
//     private http: HttpClient,
//     private appInit: AppInitService
//   ) {}
//   private hubConnection!: signalR.HubConnection;

//   // 🔹 Base API
//   private get apiUrl(): string {
//     return `${this.appInit.apiURL}/api`;
//   }
//   private ZoomScheduleAddedSubject = new BehaviorSubject<any>(null);
//   ZoomScheduleAdded$ = this.ZoomScheduleAddedSubject.asObservable();

//   startConnection(): Promise<void> {
//     const signalRUrl = `${this.appInit.apiURL}/hubs/notification`;

//     this.hubConnection = new signalR.HubConnectionBuilder()
//       .withUrl(signalRUrl, { withCredentials: true })
//       .withAutomaticReconnect()
//       .build();

//     // Subscribe to hub events
//     this.hubConnection.on('ZoomScheduleAdded', (schedule) => {
//       this.ZoomScheduleAddedSubject.next(schedule);
//     });

//     // Return the Promise from start()
//     return this.hubConnection
//       .start()
//       .then(() => console.log('✅ SignalR connected'))
//       .catch((err) => {
//         console.error('❌ SignalR error:', err);
//         throw err;
//       });
//   }

//   // 🔹 Zoom Schedule API
//   get apiUrlZoomSchedule(): string {
//     return `${this.appInit.apiURL}/api/ZoomSchedule`;
//   }

//   // ===============================
//   // 📌 REPOSITORY METHODS
//   // ===============================

//   // GET ALL SCHEDULES (PAGINATED)
//   getZoomSchedules(limit: number = 50, offset: number = 0): Observable<any> {
//     const params = new HttpParams()
//       .set('limit', limit.toString())
//       .set('offset', offset.toString());

//     return this.http.get<any>(this.apiUrlZoomSchedule, { params });
//   }

//   // GET SCHEDULES BY DATE (CALENDAR CLICK - Not paginated)
//   getZoomSchedulesByDate(date: string): Observable<any[]> {
//     return this.http.get<any[]>(
//       `${this.apiUrlZoomSchedule}/bydate/${date}`
//     );
//   }

//   getZoomScheduleById(id: number) {
//     return this.http.get<any[]>(`${this.apiUrl}/ZoomSchedule/${id}`);
//   }

//   getAttachment(fileName: string) {
//     return this.http.get(`${this.apiUrlZoomSchedule}/attachment/${fileName}`, {
//       responseType: 'blob',
//     });
//   }

//   // ADD NEW SCHEDULE
//   addZoomSchedule(data: FormData) {
//     return this.http.post(this.apiUrl + '/ZoomSchedule', data);
//   }

//   updateZoomSchedule(id: number, formData: FormData) {
//     return this.http.put(`${this.apiUrl}/ZoomSchedule/${id}`, formData);
//   }

//   // UPDATE SCHEDULE STATUS
//   updateZoomScheduleStatus(id: number, status: string) {
//     return this.http.put(
//       this.apiUrl + '/ZoomSchedule/status/' + id,
//       { status: status }
//     );
//   }

//   // DELETE SCHEDULE
//   deleteZoomSchedule(id: number) {
//     return this.http.delete(
//       `${this.apiUrlZoomSchedule}/${id}`
//     );
//   }

//   // GET SCHEDULES BY USER (PAGINATED)
//   getZoomSchedulesByUser(email: string, limit: number = 50, offset: number = 0): Observable<any> {
//     const params = new HttpParams()
//       .set('limit', limit.toString())
//       .set('offset', offset.toString());

//     return this.http.get<any>(`${this.apiUrl}/ZoomSchedule/user/${email}`, { params });
//   }

//   // ===============================
//   // GET ZOOM STATS BY MONTH/YEAR
//   // ===============================
//   getZoomStats(fromDate?: string, toDate?: string): Observable<any[]> {
//     let url = `${this.apiUrlZoomSchedule}/zoomstats`;

//     const params: string[] = [];
//     if (fromDate) params.push(`fromDate=${fromDate}`);
//     if (toDate) params.push(`toDate=${toDate}`);
//     if (params.length) url += `?${params.join('&')}`;

//     return this.http.get<any[]>(url);
//   }
// }


import { Injectable, NgZone } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { merge, Observable, Subject } from 'rxjs';
import { AppInitService } from '../app-init.service';
import * as signalR from '@microsoft/signalr';

@Injectable({
  providedIn: 'root',
})
export class AdmZoomScheduleService {
  private hubConnection?: signalR.HubConnection;
  private startPromise?: Promise<void>;

  private ZoomScheduleAddedSubject = new Subject<any>();
  private ZoomScheduleUpdatedSubject = new Subject<any>();
  private ZoomStatusUpdatedSubject = new Subject<any>();
  private ZoomScheduleDeletedSubject = new Subject<any>();
  private ZoomReconnectedSubject = new Subject<void>();

  ZoomScheduleAdded$ = this.ZoomScheduleAddedSubject.asObservable();
  ZoomScheduleUpdated$ = this.ZoomScheduleUpdatedSubject.asObservable();
  ZoomStatusUpdated$ = this.ZoomStatusUpdatedSubject.asObservable();
  ZoomScheduleDeleted$ = this.ZoomScheduleDeletedSubject.asObservable();

  // Emits inside Angular's NgZone whenever any Zoom schedule is added, edited, updated, or deleted
  zoomChanged$ = merge(
    this.ZoomScheduleAdded$,
    this.ZoomScheduleUpdated$,
    this.ZoomStatusUpdated$,
    this.ZoomScheduleDeleted$,
    this.ZoomReconnectedSubject.asObservable()
  );

  constructor(
    private http: HttpClient,
    private appInit: AppInitService,
    private ngZone: NgZone
  ) {}

  // 🔹 Base API
  private get apiUrl(): string {
    return `${this.appInit.apiURL}/api`;
  }

  // 🔹 Zoom Schedule API
  get apiUrlZoomSchedule(): string {
    return `${this.appInit.apiURL}/api/ZoomSchedule`;
  }

  // ===============================
  // SIGNALR REAL-TIME CONNECTION
  // ===============================
  startConnection(): Promise<void> {
    if (
      this.hubConnection &&
      this.hubConnection.state !== signalR.HubConnectionState.Disconnected
    ) {
      return this.startPromise ?? Promise.resolve();
    }

    const baseUrl = (this.appInit.apiURL || '').replace(/\/+$/, '');
    const signalRUrl = `${baseUrl}/hubs/notification`;

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(signalRUrl, { 
        transport: signalR.HttpTransportType.ServerSentEvents,
        withCredentials: true,
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection.off('ZoomScheduleAdded');
    this.hubConnection.off('ZoomScheduleUpdated');
    this.hubConnection.off('ZoomStatusUpdated');
    this.hubConnection.off('ZoomScheduleDeleted');

    this.hubConnection.on('ZoomScheduleAdded', (schedule) => {
      this.ngZone.run(() => this.ZoomScheduleAddedSubject.next(schedule));
    });

    this.hubConnection.on('ZoomScheduleUpdated', (schedule) => {
      this.ngZone.run(() => this.ZoomScheduleUpdatedSubject.next(schedule));
    });

    this.hubConnection.on('ZoomStatusUpdated', (payload) => {
      this.ngZone.run(() => this.ZoomStatusUpdatedSubject.next(payload));
    });

    this.hubConnection.on('ZoomScheduleDeleted', (payload) => {
      this.ngZone.run(() => this.ZoomScheduleDeletedSubject.next(payload));
    });

    this.hubConnection.onreconnected(() => {
      this.ngZone.run(() => this.ZoomReconnectedSubject.next());
    });

    this.startPromise = this.hubConnection
      .start()
      .then(() => console.log('✅ Zoom SignalR connected'))
      .catch((err) => {
        this.startPromise = undefined;
        console.error('❌ Zoom SignalR error:', err);
        throw err;
      });

    return this.startPromise;
  }

  // ===============================
  // 📌 REPOSITORY METHODS
  // ===============================

  // GET ALL SCHEDULES (PAGINATED)
  getZoomSchedules(limit: number = 50, offset: number = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<any>(this.apiUrlZoomSchedule, { params });
  }

  // GET SCHEDULES BY DATE (CALENDAR CLICK - Not paginated)
  getZoomSchedulesByDate(date: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrlZoomSchedule}/bydate/${date}`
    );
  }

  getZoomScheduleById(id: number) {
    return this.http.get<any[]>(`${this.apiUrl}/ZoomSchedule/${id}`);
  }

  getAttachment(fileName: string) {
    return this.http.get(`${this.apiUrlZoomSchedule}/attachment/${fileName}`, {
      responseType: 'blob',
    });
  }

  // ADD NEW SCHEDULE
  addZoomSchedule(data: FormData) {
    return this.http.post(this.apiUrl + '/ZoomSchedule', data);
  }

  updateZoomSchedule(id: number, formData: FormData) {
    return this.http.put(`${this.apiUrl}/ZoomSchedule/${id}`, formData);
  }

  // UPDATE SCHEDULE STATUS
  updateZoomScheduleStatus(id: number, status: string) {
    return this.http.put(
      this.apiUrl + '/ZoomSchedule/status/' + id,
      { status: status }
    );
  }

  // DELETE SCHEDULE
  deleteZoomSchedule(id: number) {
    return this.http.delete(
      `${this.apiUrlZoomSchedule}/${id}`
    );
  }

  // GET SCHEDULES BY USER (PAGINATED)
  getZoomSchedulesByUser(email: string, limit: number = 50, offset: number = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<any>(`${this.apiUrl}/ZoomSchedule/user/${email}`, { params });
  }

  // ===============================
  // GET ZOOM STATS BY MONTH/YEAR
  // ===============================
  getZoomStats(fromDate?: string, toDate?: string): Observable<any[]> {
    let url = `${this.apiUrlZoomSchedule}/zoomstats`;

    const params: string[] = [];
    if (fromDate) params.push(`fromDate=${fromDate}`);
    if (toDate) params.push(`toDate=${toDate}`);
    if (params.length) url += `?${params.join('&')}`;

    return this.http.get<any[]>(url);
  }
}