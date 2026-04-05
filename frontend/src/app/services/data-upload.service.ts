import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DataUploadService {

  private baseUrl = `${environment.apiUrl}/data-uploads`;
  private stagingUrl = `${environment.apiUrl}/staging`;

  constructor(private http: HttpClient) {}

  // Uploads confirmados (data_uploads)
  getUploads(limit = 10, offset = 0): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}?limit=${limit}&offset=${offset}`);
  }

  // Uploads en staging (recién subidos)
  getStagingUploads(limit = 10, offset = 0): Observable<any> {
    return this.http.get<any>(`${this.stagingUrl}?limit=${limit}&offset=${offset}`);
  }
}