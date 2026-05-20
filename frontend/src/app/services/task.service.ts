import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Task, CreateTaskDto, UpdateTaskDto, TaskStats, ApiHealth } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly api = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  // ── Health ──
  checkHealth(): Observable<ApiHealth> {
    return this.http.get<ApiHealth>(`${environment.apiUrl}/health`);
  }

  // ── GET /api/tasks ──
  getTasks(filters?: { priority?: string; done?: boolean; search?: string }): Observable<Task[]> {
    let params = new HttpParams();
    if (filters?.priority) params = params.set('priority', filters.priority);
    if (filters?.done !== undefined) params = params.set('done', String(filters.done));
    if (filters?.search) params = params.set('search', filters.search);
    return this.http.get<Task[]>(this.api, { params });
  }

  // ── GET /api/tasks/:id ──
  getTask(id: string): Observable<Task> {
    return this.http.get<Task>(`${this.api}/${id}`);
  }

  // ── GET /api/tasks/stats/summary ──
  getStats(): Observable<TaskStats> {
    return this.http.get<TaskStats>(`${this.api}/stats/summary`);
  }

  // ── POST /api/tasks ──
  createTask(dto: CreateTaskDto): Observable<Task> {
    return this.http.post<Task>(this.api, dto);
  }

  // ── PUT /api/tasks/:id ──
  updateTask(id: string, dto: UpdateTaskDto): Observable<Task> {
    return this.http.put<Task>(`${this.api}/${id}`, dto);
  }

  // ── PATCH /api/tasks/:id/toggle ──
  toggleTask(id: string): Observable<Task> {
    return this.http.patch<Task>(`${this.api}/${id}/toggle`, {});
  }

  // ── DELETE /api/tasks/:id ──
  deleteTask(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/${id}`);
  }
}
