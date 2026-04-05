import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Template, CreateTemplateRequest } from '../models/template.model';

@Injectable({ providedIn: 'root' })
export class TemplateService {

  private baseUrl = `${environment.apiUrl}/templates`;

  constructor(private http: HttpClient) {}

  // Listar todos los templates
  getTemplates(): Observable<any> {
    return this.http.get<any>(this.baseUrl);
  }

  // Obtener un template específico
  getTemplateById(templateId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${templateId}`);
  }

  // Crear un nuevo template
  createTemplate(template: CreateTemplateRequest): Observable<any> {
    return this.http.post<any>(this.baseUrl, template);
  }

  // Eliminar un template (si implementas el endpoint)
  deleteTemplate(templateId: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${templateId}`);
  }
}