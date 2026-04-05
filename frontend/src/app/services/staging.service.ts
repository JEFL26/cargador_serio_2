import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StagingService {

  private baseUrl = `${environment.apiUrl}/staging`;

  constructor(private http: HttpClient) {}

  // Obtener detalles de un staging
  getStagingDetails(stagingId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${stagingId}`);
  }

  // Obtener hojas de un staging
  getStagingSheets(stagingId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${stagingId}/sheets`);
  }

  // Obtener filas de una hoja
  getSheetRows(sheetId: string, limit = 50, offset = 0): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/sheet/${sheetId}/rows?limit=${limit}&offset=${offset}`);
  }

  // Analizar el staging
  analyzeStaging(stagingId: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${stagingId}/analyze`, {});
  }

  // Confirmar el staging
  confirmStaging(stagingId: string, templateId: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${stagingId}/confirm`, { templateId });
  }

  // Obtener errores de validación
  getValidationErrors(stagingId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${stagingId}/validation-errors`);
  }
}