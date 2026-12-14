

// import { Injectable } from '@angular/core';
// import { HttpClient, HttpParams } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { map } from 'rxjs/operators';
// import { AppInitService } from '../app-init.service';

// export interface SavedPmLogHeader {
//   Id: number;
//   DocumentCode: string;
//   Department: string;
//   BuildingRoom: string;
//   Custodian: string;
//   ServicingDate: string;
//   MaintenanceClass: string;
//   TechName: string;
//   TechDate: string;
//   CustodianName: string;
//   CustodianDate: string;
// }

// export interface MaintenanceItem {
//   id?: number;
//   pmLogId?: number;
//   propertyTag: string;
//   serialNumber: string;
//   deviceModel: string;
//   hw: boolean;
//   os: boolean;
//   sec: boolean;
//   status: 'P' | 'W' | 'J' | 'U' | '';
//   remarks: string;
// }

// export interface Signatures {
//   techName: string;
//   techDate: string;
//   techSignatureBase64?: string;
//   custodianName: string;
//   custodianDate: string;
//   custodianSignatureBase64?: string;
// }

// export interface PmLogPayload {
//   id: number;
//   documentCode: string;
//   department: string;
//   buildingRoom: string;
//   custodian: string;
//   servicingDate: string;
//   maintenanceClass: string;
//   signatures: Signatures;
//   items: MaintenanceItem[];
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class ItoPmsLogService {

//   constructor(
//     private http: HttpClient,
//     private appInit: AppInitService,
//   ) {}

//   private get apiUrl(): string {
//     return `${this.appInit.apiURL}/api/PMlog`; 
//   }

//   // =====================================================
//   // GET ALL LOGS (PAGINATED)
//   // =====================================================
//   getAllLogs(limit: number = 50, offset: number = 0): Observable<any> {
//     const params = new HttpParams()
//       .set('limit', limit.toString())
//       .set('offset', offset.toString());

//     return this.http.get<any>(this.apiUrl, { params }).pipe(
//       map((res) => {
//         const rows = res?.data || res || [];
//         const mappedRows = rows.map((r: any) => ({
//           Id: r.Id ?? r.id,
//           DocumentCode: r.DocumentCode ?? r.document_code ?? '',
//           Department: r.Department ?? r.department ?? '',
//           BuildingRoom: r.BuildingRoom ?? r.building_room ?? '',
//           Custodian: r.Custodian ?? r.custodian ?? '',
//           ServicingDate: r.ServicingDate ?? r.servicing_date ?? '',
//           MaintenanceClass: r.MaintenanceClass ?? r.maintenance_class ?? '',
//           TechName: r.TechName ?? r.tech_name ?? '',
//           TechDate: r.TechDate ?? r.tech_date ?? '',
//           CustodianName: r.CustodianName ?? r.custodian_name ?? '',
//           CustodianDate: r.CustodianDate ?? r.custodian_date ?? ''
//         }));

//         return res?.data ? { ...res, data: mappedRows } : mappedRows;
//       })
//     );
//   }

//   getLogById(id: number): Observable<any> {
//     return this.http.get<any>(`${this.apiUrl}/${id}`);
//   }

//   postLog(payload: PmLogPayload): Observable<{ message: string; id: number }> {
//     return this.http.post<{ message: string; id: number }>(this.apiUrl, payload);
//   }

//   putLog(payload: PmLogPayload): Observable<{ message: string }> {
//     return this.http.put<{ message: string }>(this.apiUrl, payload);
//   }

//   deleteLog(id: number): Observable<any> {
//     return this.http.delete<any>(`${this.apiUrl}/${id}`);
//   }
// }




import { Injectable, NgZone } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, merge, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import * as signalR from '@microsoft/signalr';
import { AppInitService } from '../app-init.service';

export interface SavedPmLogHeader {
  Id: number;
  DocumentCode: string;
  Department: string;
  BuildingRoom: string;
  Custodian: string;
  ServicingDate: string;
  MaintenanceClass: string;
  TechName: string;
  TechDate: string;
  CustodianName: string;
  CustodianDate: string;
}

export interface MaintenanceItem {
  id?: number;
  pmLogId?: number;
  propertyTag: string;
  serialNumber: string;
  deviceModel: string;
  hw: boolean;
  os: boolean;
  sec: boolean;
  status: 'P' | 'W' | 'J' | 'U' | '';
  remarks: string;
}

export interface Signatures {
  techName: string;
  techDate: string;
  techSignatureBase64?: string;
  custodianName: string;
  custodianDate: string;
  custodianSignatureBase64?: string;
}

export interface PmLogPayload {
  id: number;
  documentCode: string;
  department: string;
  buildingRoom: string;
  custodian: string;
  servicingDate: string;
  maintenanceClass: string;
  signatures: Signatures;
  items: MaintenanceItem[];
}

@Injectable({
  providedIn: 'root'
})
export class ItoPmsLogService {
  private hubConnection?: signalR.HubConnection;

  private pmLogAddedSubject = new BehaviorSubject<any>(null);
  private pmLogUpdatedSubject = new BehaviorSubject<any>(null);
  private pmLogDeletedSubject = new BehaviorSubject<any>(null);

  pmLogAdded$ = this.pmLogAddedSubject.asObservable();
  pmLogUpdated$ = this.pmLogUpdatedSubject.asObservable();
  pmLogDeleted$ = this.pmLogDeletedSubject.asObservable();

  pmLogChanged$ = merge(
    this.pmLogAdded$,
    this.pmLogUpdated$,
    this.pmLogDeleted$
  ).pipe(filter((event) => event !== null));

  constructor(
    private http: HttpClient,
    private appInit: AppInitService,
    private ngZone: NgZone
  ) {}

  private get apiUrl(): string {
    return `${this.appInit.apiURL}/api/PMlog`;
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
    .withUrl(signalRUrl, { 
            transport: signalR.HttpTransportType.ServerSentEvents,
            withCredentials: true,
          })
    .withAutomaticReconnect()
    .build();

  this.hubConnection.off('PmLogAdded');
  this.hubConnection.off('PmLogUpdated');
  this.hubConnection.off('PmLogDeleted');

  this.hubConnection.on('PmLogAdded', (payload) => {
    this.ngZone.run(() => this.pmLogAddedSubject.next(payload));
  });

  this.hubConnection.on('PmLogUpdated', (payload) => {
    this.ngZone.run(() => this.pmLogUpdatedSubject.next(payload));
  });

  this.hubConnection.on('PmLogDeleted', (payload) => {
    this.ngZone.run(() => this.pmLogDeletedSubject.next(payload));
  });

  this.hubConnection
    .start()
    .then(() => console.log('✅ PM Log SignalR connected'))
    .catch((err) => console.error('❌ PM Log SignalR error:', err));
}

  stopConnection(): void {
    if (this.hubConnection) {
      this.hubConnection.stop().catch(() => {});
    }
  }

  // =====================================================
  // GET ALL LOGS (PAGINATED)
  // =====================================================
  getAllLogs(limit: number = 50, offset: number = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<any>(this.apiUrl, { params }).pipe(
      map((res) => {
        const rows = res?.data || res || [];
        const mappedRows = rows.map((r: any) => ({
          Id: r.Id ?? r.id,
          DocumentCode: r.DocumentCode ?? r.document_code ?? '',
          Department: r.Department ?? r.department ?? '',
          BuildingRoom: r.BuildingRoom ?? r.building_room ?? '',
          Custodian: r.Custodian ?? r.custodian ?? '',
          ServicingDate: r.ServicingDate ?? r.servicing_date ?? '',
          MaintenanceClass: r.MaintenanceClass ?? r.maintenance_class ?? '',
          TechName: r.TechName ?? r.tech_name ?? '',
          TechDate: r.TechDate ?? r.tech_date ?? '',
          CustodianName: r.CustodianName ?? r.custodian_name ?? '',
          CustodianDate: r.CustodianDate ?? r.custodian_date ?? ''
        }));

        return res?.data ? { ...res, data: mappedRows } : mappedRows;
      })
    );
  }

  getLogById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  postLog(payload: PmLogPayload): Observable<{ message: string; id: number }> {
    return this.http.post<{ message: string; id: number }>(this.apiUrl, payload);
  }

  putLog(payload: PmLogPayload): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(this.apiUrl, payload);
  }

  deleteLog(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}