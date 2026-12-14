
// import { Injectable } from '@angular/core';
// import { HttpClient, HttpParams } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { map } from 'rxjs/operators';
// import { AppInitService } from '../app-init.service';

// export interface PmsEquipmentItem {
//   Id?: number;
//   PmsRequestId?: number;
//   ParNumber: string;
//   EquipmentTypeBrand: string;
//   PropertyAssetTag: string;
//   ReasonRemarks: string;
// }

// export interface PmsRequest {
//   Id?: number;
//   Email: string;
//   EndUserCustodian: string;
//   OfficeLocation: string;
//   PreferredDateTime: string;
//   Status?: string;
//   DateRequested?: string;
//   Items: PmsEquipmentItem[];
// }

// export interface PmsScheduleSlot {
//   Id: number;
//   PreferredDateTime: string;
//   OfficeLocation: string;
//   Status: string;
//   UnitCount: number;
// }

// export type HolidayType = 'Regular Holiday' | 'Public Holiday' | 'Tentative Holiday';

// export interface CalendarHoliday {
//   dateKey: string; // YYYY-MM-DD
//   name: string;
//   type: HolidayType;
// }

// export interface CalendarDay {
//   date: Date;
//   dateKey: string;
//   dayNumber: number;
//   isCurrentMonth: boolean;
//   isToday: boolean;
//   isWeekend: boolean;
//   isDisabled: boolean;
//   holiday?: CalendarHoliday;
//   bookings: PmsScheduleSlot[];
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class PmsService {
//   constructor(
//     private http: HttpClient,
//     private appInit: AppInitService,
//   ) {}

//   private get apiUrl(): string {
//     return `${this.appInit.apiURL}/api/PmsRequest`;
//   }

//   // =====================================================
//   // GET REQUESTS BY USER (PAGINATED)
//   // =====================================================
//   getRequestsByUser(email: string, limit: number = 50, offset: number = 0): Observable<any> {
//     const params = new HttpParams()
//       .set('limit', limit.toString())
//       .set('offset', offset.toString());

//     return this.http.get<any>(`${this.apiUrl}/byUser/${encodeURIComponent(email.trim())}`, { params }).pipe(
//       map((res) => {
//         const rows = res?.data || res || []; // Fallback for safety
//         const mappedRows = rows.map((r: any) => ({
//           Id: r.Id ?? r.id,
//           Email: r.Email ?? r.email ?? '',
//           EndUserCustodian: r.EndUserCustodian ?? r.endUserCustodian ?? '',
//           OfficeLocation: r.OfficeLocation ?? r.officeLocation ?? '',
//           PreferredDateTime: r.PreferredDateTime ?? r.preferredDateTime ?? '',
//           Status: r.Status ?? r.status ?? 'Pending',
//           DateRequested: r.DateRequested ?? r.dateRequested ?? '',
//           Items: (r.Items ?? r.items ?? []).map((i: any) => ({
//             Id: i.Id ?? i.id,
//             PmsRequestId: i.PmsRequestId ?? i.pmsRequestId,
//             ParNumber: i.ParNumber ?? i.parNumber ?? '',
//             EquipmentTypeBrand: i.EquipmentTypeBrand ?? i.equipmentTypeBrand ?? '',
//             PropertyAssetTag: i.PropertyAssetTag ?? i.propertyAssetTag ?? '',
//             ReasonRemarks: i.ReasonRemarks ?? i.reasonRemarks ?? ''
//           }))
//         }));

//         // Return wrapper object if pagination metadata exists, otherwise return array
//         return res?.data ? { ...res, data: mappedRows } : mappedRows;
//       })
//     );
//   }

//   getBookedSchedule(): Observable<PmsScheduleSlot[]> {
//     return this.http.get<any[]>(`${this.apiUrl}/schedule`).pipe(
//       map((slots) =>
//         (slots || []).map((s) => ({
//           Id: s.Id ?? s.id,
//           PreferredDateTime: s.PreferredDateTime ?? s.preferredDateTime ?? '',
//           OfficeLocation: s.OfficeLocation ?? s.officeLocation ?? '',
//           Status: s.Status ?? s.status ?? 'Pending',
//           UnitCount: s.UnitCount ?? s.unitCount ?? 0
//         }))
//       )
//     );
//   }

//   submitRequest(payload: PmsRequest): Observable<{ message: string }> {
//     return this.http.post<{ message: string }>(this.apiUrl, payload);
//   }

//   updateRequest(id: number | string, payload: PmsRequest): Observable<{ message: string }> {
//     return this.http.put<{ message: string }>(`${this.apiUrl}/${encodeURIComponent(String(id))}`, payload);
//   }

//   // =====================================================
//   // GET ALL REQUESTS (PAGINATED)
//   // =====================================================
//   getAllRequests(limit: number = 50, offset: number = 0): Observable<any> {
//     const params = new HttpParams()
//       .set('limit', limit.toString())
//       .set('offset', offset.toString());

//     return this.http.get<any>(`${this.apiUrl}/all`, { params }).pipe(
//       map((res) => {
//         const rows = res?.data || res || [];
//         const mappedRows = rows.map((r: any) => ({
//           Id: r.Id ?? r.id,
//           Email: r.Email ?? r.email ?? '',
//           EndUserCustodian: r.EndUserCustodian ?? r.endUserCustodian ?? '',
//           OfficeLocation: r.OfficeLocation ?? r.officeLocation ?? '',
//           PreferredDateTime: r.PreferredDateTime ?? r.preferredDateTime ?? '',
//           Status: r.Status ?? r.status ?? 'Preventive Maintenance',
//           DateRequested: r.DateRequested ?? r.dateRequested ?? '',
//           Items: (r.Items ?? r.items ?? []).map((i: any) => ({
//             Id: i.Id ?? i.id,
//             PmsRequestId: i.PmsRequestId ?? i.pmsRequestId,
//             ParNumber: i.ParNumber ?? i.parNumber ?? '',
//             EquipmentTypeBrand: i.EquipmentTypeBrand ?? i.equipmentTypeBrand ?? '',
//             PropertyAssetTag: i.PropertyAssetTag ?? i.propertyAssetTag ?? '',
//             ReasonRemarks: i.ReasonRemarks ?? i.reasonRemarks ?? ''
//           }))
//         }));

//         return res?.data ? { ...res, data: mappedRows } : mappedRows;
//       })
//     );
//   }

//   updateRequestStatus(id: number, status: string): Observable<{ message: string }> {
//     return this.http.put<{ message: string }>(`${this.apiUrl}/${id}/status`, { Status: status });
//   }
//   cancelRequest(id: number | string): Observable<{ message: string }> {
//   return this.updateRequestStatus(Number(id), 'Cancelled');
// }
// }


// import { Injectable } from '@angular/core';
// import { HttpClient, HttpParams } from '@angular/common/http';
// import { BehaviorSubject, merge, Observable } from 'rxjs';
// import { filter, map } from 'rxjs/operators';
// import * as signalR from '@microsoft/signalr';
// import { AppInitService } from '../app-init.service';

// export interface PmsEquipmentItem {
//   Id?: number;
//   PmsRequestId?: number;
//   ParNumber: string;
//   EquipmentTypeBrand: string;
//   PropertyAssetTag: string;
//   ReasonRemarks: string;
// }

// export interface PmsRequest {
//   Id?: number;
//   Email: string;
//   EndUserCustodian: string;
//   OfficeLocation: string;
//   PreferredDateTime: string;
//   Status?: string;
//   DateRequested?: string;
//   Items: PmsEquipmentItem[];
// }

// export interface PmsScheduleSlot {
//   Id: number;
//   PreferredDateTime: string;
//   OfficeLocation: string;
//   Status: string;
//   UnitCount: number;
// }

// export type HolidayType = 'Regular Holiday' | 'Public Holiday' | 'Tentative Holiday';

// export interface CalendarHoliday {
//   dateKey: string; // YYYY-MM-DD
//   name: string;
//   type: HolidayType;
// }

// export interface CalendarDay {
//   date: Date;
//   dateKey: string;
//   dayNumber: number;
//   isCurrentMonth: boolean;
//   isToday: boolean;
//   isWeekend: boolean;
//   isDisabled: boolean;
//   holiday?: CalendarHoliday;
//   bookings: PmsScheduleSlot[];
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class PmsService {
//   private hubConnection?: signalR.HubConnection;

//   private pmsAddedSubject = new BehaviorSubject<any>(null);
//   private pmsUpdatedSubject = new BehaviorSubject<any>(null);
//   private pmsStatusUpdatedSubject = new BehaviorSubject<any>(null);

//   pmsAdded$ = this.pmsAddedSubject.asObservable();
//   pmsUpdated$ = this.pmsUpdatedSubject.asObservable();
//   pmsStatusUpdated$ = this.pmsStatusUpdatedSubject.asObservable();

//   // Emits whenever any PMS request is created, edited, approved, rejected, or cancelled
//   pmsChanged$ = merge(
//     this.pmsAdded$,
//     this.pmsUpdated$,
//     this.pmsStatusUpdated$
//   ).pipe(filter((event) => event !== null));

//   constructor(
//     private http: HttpClient,
//     private appInit: AppInitService,
//   ) {}

//   private get apiUrl(): string {
//     return `${this.appInit.apiURL}/api/PmsRequest`;
//   }

//   // =====================================================
//   // SIGNALR REAL-TIME CONNECTION
//   // =====================================================
//   startConnection(): void {
//     if (
//       this.hubConnection &&
//       this.hubConnection.state !== signalR.HubConnectionState.Disconnected
//     ) {
//       return;
//     }

//     const signalRUrl = '/hubs/notification';

//     this.hubConnection = new signalR.HubConnectionBuilder()
//       .withUrl(signalRUrl)
//       .withAutomaticReconnect()
//       .build();

//     this.hubConnection
//       .start()
//       .then(() => console.log('✅ PMS SignalR connected'))
//       .catch((err) => console.error('❌ PMS SignalR error:', err));

//     // Register listeners (remove existing first to prevent duplicate handlers on reconnect)
//     this.hubConnection.off('PmsRequestAdded');
//     this.hubConnection.off('PmsRequestUpdated');
//     this.hubConnection.off('PmsStatusUpdated');

//     this.hubConnection.on('PmsRequestAdded', (payload) =>
//       this.pmsAddedSubject.next(payload)
//     );

//     this.hubConnection.on('PmsRequestUpdated', (payload) =>
//       this.pmsUpdatedSubject.next(payload)
//     );

//     this.hubConnection.on('PmsStatusUpdated', (payload) =>
//       this.pmsStatusUpdatedSubject.next(payload)
//     );
//   }

//   stopConnection(): void {
//     if (this.hubConnection) {
//       this.hubConnection.stop().catch(() => {});
//     }
//   }

//   // =====================================================
//   // GET REQUESTS BY USER (PAGINATED)
//   // =====================================================
//   getRequestsByUser(email: string, limit: number = 50, offset: number = 0): Observable<any> {
//     const params = new HttpParams()
//       .set('limit', limit.toString())
//       .set('offset', offset.toString());

//     return this.http.get<any>(`${this.apiUrl}/byUser/${encodeURIComponent(email.trim())}`, { params }).pipe(
//       map((res) => {
//         const rows = res?.data || res || [];
//         const mappedRows = rows.map((r: any) => ({
//           Id: r.Id ?? r.id,
//           Email: r.Email ?? r.email ?? '',
//           EndUserCustodian: r.EndUserCustodian ?? r.endUserCustodian ?? '',
//           OfficeLocation: r.OfficeLocation ?? r.officeLocation ?? '',
//           PreferredDateTime: r.PreferredDateTime ?? r.preferredDateTime ?? '',
//           Status: r.Status ?? r.status ?? 'Pending',
//           DateRequested: r.DateRequested ?? r.dateRequested ?? '',
//           Items: (r.Items ?? r.items ?? []).map((i: any) => ({
//             Id: i.Id ?? i.id,
//             PmsRequestId: i.PmsRequestId ?? i.pmsRequestId,
//             ParNumber: i.ParNumber ?? i.parNumber ?? '',
//             EquipmentTypeBrand: i.EquipmentTypeBrand ?? i.equipmentTypeBrand ?? '',
//             PropertyAssetTag: i.PropertyAssetTag ?? i.propertyAssetTag ?? '',
//             ReasonRemarks: i.ReasonRemarks ?? i.reasonRemarks ?? ''
//           }))
//         }));

//         return res?.data ? { ...res, data: mappedRows } : mappedRows;
//       })
//     );
//   }

//   getBookedSchedule(): Observable<PmsScheduleSlot[]> {
//     return this.http.get<any[]>(`${this.apiUrl}/schedule`).pipe(
//       map((slots) =>
//         (slots || []).map((s) => ({
//           Id: s.Id ?? s.id,
//           PreferredDateTime: s.PreferredDateTime ?? s.preferredDateTime ?? '',
//           OfficeLocation: s.OfficeLocation ?? s.officeLocation ?? '',
//           Status: s.Status ?? s.status ?? 'Pending',
//           UnitCount: s.UnitCount ?? s.unitCount ?? 0
//         }))
//       )
//     );
//   }

//   submitRequest(payload: PmsRequest): Observable<{ message: string }> {
//     return this.http.post<{ message: string }>(this.apiUrl, payload);
//   }

//   updateRequest(id: number | string, payload: PmsRequest): Observable<{ message: string }> {
//     return this.http.put<{ message: string }>(`${this.apiUrl}/${encodeURIComponent(String(id))}`, payload);
//   }

//   // =====================================================
//   // GET ALL REQUESTS (PAGINATED)
//   // =====================================================
//   getAllRequests(limit: number = 50, offset: number = 0): Observable<any> {
//     const params = new HttpParams()
//       .set('limit', limit.toString())
//       .set('offset', offset.toString());

//     return this.http.get<any>(`${this.apiUrl}/all`, { params }).pipe(
//       map((res) => {
//         const rows = res?.data || res || [];
//         const mappedRows = rows.map((r: any) => ({
//           Id: r.Id ?? r.id,
//           Email: r.Email ?? r.email ?? '',
//           EndUserCustodian: r.EndUserCustodian ?? r.endUserCustodian ?? '',
//           OfficeLocation: r.OfficeLocation ?? r.officeLocation ?? '',
//           PreferredDateTime: r.PreferredDateTime ?? r.preferredDateTime ?? '',
//           Status: r.Status ?? r.status ?? 'Preventive Maintenance',
//           DateRequested: r.DateRequested ?? r.dateRequested ?? '',
//           Items: (r.Items ?? r.items ?? []).map((i: any) => ({
//             Id: i.Id ?? i.id,
//             PmsRequestId: i.PmsRequestId ?? i.pmsRequestId,
//             ParNumber: i.ParNumber ?? i.parNumber ?? '',
//             EquipmentTypeBrand: i.EquipmentTypeBrand ?? i.equipmentTypeBrand ?? '',
//             PropertyAssetTag: i.PropertyAssetTag ?? i.propertyAssetTag ?? '',
//             ReasonRemarks: i.ReasonRemarks ?? i.reasonRemarks ?? ''
//           }))
//         }));

//         return res?.data ? { ...res, data: mappedRows } : mappedRows;
//       })
//     );
//   }

//   updateRequestStatus(id: number, status: string): Observable<{ message: string }> {
//     return this.http.put<{ message: string }>(`${this.apiUrl}/${id}/status`, { Status: status });
//   }

//   cancelRequest(id: number | string): Observable<{ message: string }> {
//     return this.updateRequestStatus(Number(id), 'Cancelled');
//   }
// }


import { Injectable, NgZone } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { merge, Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import * as signalR from '@microsoft/signalr';
import { AppInitService } from '../app-init.service';

export interface PmsEquipmentItem {
  Id?: number;
  PmsRequestId?: number;
  ParNumber: string;
  EquipmentTypeBrand: string;
  PropertyAssetTag: string;
  ReasonRemarks: string;
}

export interface PmsRequest {
  Id?: number;
  Email: string;
  EndUserCustodian: string;
  OfficeLocation: string;
  PreferredDateTime: string;
  Status?: string;
  DateRequested?: string;
  Items: PmsEquipmentItem[];
}

export interface PmsScheduleSlot {
  Id: number;
  PreferredDateTime: string;
  OfficeLocation: string;
  Status: string;
  UnitCount: number;
}

export type HolidayType = 'Regular Holiday' | 'Public Holiday' | 'Tentative Holiday';

export interface CalendarHoliday {
  dateKey: string;
  name: string;
  type: HolidayType;
}

export interface CalendarDay {
  date: Date;
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  isDisabled: boolean;
  holiday?: CalendarHoliday;
  bookings: PmsScheduleSlot[];
}

@Injectable({
  providedIn: 'root'
})
export class PmsService {
  private hubConnection?: signalR.HubConnection;

  private pmsAddedSubject = new Subject<any>();
  private pmsUpdatedSubject = new Subject<any>();
  private pmsStatusUpdatedSubject = new Subject<any>();
  private pmsReconnectedSubject = new Subject<void>();

  pmsAdded$ = this.pmsAddedSubject.asObservable();
  pmsUpdated$ = this.pmsUpdatedSubject.asObservable();
  pmsStatusUpdated$ = this.pmsStatusUpdatedSubject.asObservable();

  // Emits inside Angular's NgZone whenever any PMS request changes or SignalR reconnects
  pmsChanged$ = merge(
    this.pmsAdded$,
    this.pmsUpdated$,
    this.pmsStatusUpdated$,
    this.pmsReconnectedSubject.asObservable()
  );

  constructor(
    private http: HttpClient,
    private appInit: AppInitService,
    private ngZone: NgZone
  ) {}

  private get apiUrl(): string {
    return `${this.appInit.apiURL}/api/PmsRequest`;
  }

  // =====================================================
  // SIGNALR REAL-TIME CONNECTION
  // =====================================================
startConnection(): void {
  if (
    this.hubConnection &&
    this.hubConnection.state !== signalR.HubConnectionState.Disconnected
  ) {
    return;
  }

  const baseUrl = (this.appInit.apiURL || '').replace(/\/+$/, '');
  const signalRUrl = `${baseUrl}/hubs/notification`;

  this.hubConnection = new signalR.HubConnectionBuilder()
    .withUrl(signalRUrl)
    .withAutomaticReconnect()
    .build();

  this.hubConnection.off('PmsRequestAdded');
  this.hubConnection.off('PmsRequestUpdated');
  this.hubConnection.off('PmsStatusUpdated');

  this.hubConnection.on('PmsRequestAdded', (payload) => {
    this.ngZone.run(() => this.pmsAddedSubject.next(payload));
  });

  this.hubConnection.on('PmsRequestUpdated', (payload) => {
    this.ngZone.run(() => this.pmsUpdatedSubject.next(payload));
  });

  this.hubConnection.on('PmsStatusUpdated', (payload) => {
    this.ngZone.run(() => this.pmsStatusUpdatedSubject.next(payload));
  });

  this.hubConnection.onreconnected(() => {
    this.ngZone.run(() => this.pmsReconnectedSubject.next());
  });

  this.hubConnection
    .start()
    .then(() => console.log('✅ PMS SignalR connected to:', signalRUrl))
    .catch((err) => console.error('❌ PMS SignalR error:', err));
}
  stopConnection(): void {
    if (this.hubConnection) {
      this.hubConnection.stop().catch(() => {});
    }
  }

  // =====================================================
  // GET REQUESTS BY USER (PAGINATED)
  // =====================================================
  getRequestsByUser(email: string, limit: number = 50, offset: number = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<any>(`${this.apiUrl}/byUser/${encodeURIComponent(email.trim())}`, { params }).pipe(
      map((res) => {
        const rows = res?.data || res || [];
        const mappedRows = rows.map((r: any) => ({
          Id: r.Id ?? r.id,
          Email: r.Email ?? r.email ?? '',
          EndUserCustodian: r.EndUserCustodian ?? r.endUserCustodian ?? '',
          OfficeLocation: r.OfficeLocation ?? r.officeLocation ?? '',
          PreferredDateTime: r.PreferredDateTime ?? r.preferredDateTime ?? '',
          Status: r.Status ?? r.status ?? 'Pending',
          DateRequested: r.DateRequested ?? r.dateRequested ?? '',
          Items: (r.Items ?? r.items ?? []).map((i: any) => ({
            Id: i.Id ?? i.id,
            PmsRequestId: i.PmsRequestId ?? i.pmsRequestId,
            ParNumber: i.ParNumber ?? i.parNumber ?? '',
            EquipmentTypeBrand: i.EquipmentTypeBrand ?? i.equipmentTypeBrand ?? '',
            PropertyAssetTag: i.PropertyAssetTag ?? i.propertyAssetTag ?? '',
            ReasonRemarks: i.ReasonRemarks ?? i.reasonRemarks ?? ''
          }))
        }));

        return res?.data ? { ...res, data: mappedRows } : mappedRows;
      })
    );
  }

  getBookedSchedule(): Observable<PmsScheduleSlot[]> {
    return this.http.get<any[]>(`${this.apiUrl}/schedule`).pipe(
      map((slots) =>
        (slots || []).map((s) => ({
          Id: s.Id ?? s.id,
          PreferredDateTime: s.PreferredDateTime ?? s.preferredDateTime ?? '',
          OfficeLocation: s.OfficeLocation ?? s.officeLocation ?? '',
          Status: s.Status ?? s.status ?? 'Pending',
          UnitCount: s.UnitCount ?? s.unitCount ?? 0
        }))
      )
    );
  }

  submitRequest(payload: PmsRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(this.apiUrl, payload);
  }

  updateRequest(id: number | string, payload: PmsRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/${encodeURIComponent(String(id))}`, payload);
  }

  // =====================================================
  // GET ALL REQUESTS (PAGINATED)
  // =====================================================
  getAllRequests(limit: number = 50, offset: number = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<any>(`${this.apiUrl}/all`, { params }).pipe(
      map((res) => {
        const rows = res?.data || res || [];
        const mappedRows = rows.map((r: any) => ({
          Id: r.Id ?? r.id,
          Email: r.Email ?? r.email ?? '',
          EndUserCustodian: r.EndUserCustodian ?? r.endUserCustodian ?? '',
          OfficeLocation: r.OfficeLocation ?? r.officeLocation ?? '',
          PreferredDateTime: r.PreferredDateTime ?? r.preferredDateTime ?? '',
          Status: r.Status ?? r.status ?? 'Pending',
          DateRequested: r.DateRequested ?? r.dateRequested ?? '',
          Items: (r.Items ?? r.items ?? []).map((i: any) => ({
            Id: i.Id ?? i.id,
            PmsRequestId: i.PmsRequestId ?? i.pmsRequestId,
            ParNumber: i.ParNumber ?? i.parNumber ?? '',
            EquipmentTypeBrand: i.EquipmentTypeBrand ?? i.equipmentTypeBrand ?? '',
            PropertyAssetTag: i.PropertyAssetTag ?? i.propertyAssetTag ?? '',
            ReasonRemarks: i.ReasonRemarks ?? i.reasonRemarks ?? ''
          }))
        }));

        return res?.data ? { ...res, data: mappedRows } : mappedRows;
      })
    );
  }

  updateRequestStatus(id: number, status: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/${id}/status`, { Status: status });
  }

  cancelRequest(id: number | string): Observable<{ message: string }> {
    return this.updateRequestStatus(Number(id), 'Cancelled');
  }
}