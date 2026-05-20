import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { Task, CreateTaskDto, ApiHealth } from '../../models/task.model';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskCardComponent, TaskFormComponent],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})
export class TaskListComponent implements OnInit {
  tasks: Task[]      = [];
  loading            = true;
  error              = '';
  filterMode         = 'all';
  searchQuery        = '';
  editTask: Task | null = null;
  pendingDeleteId: string | null = null;
  toastMsg           = '';
  toastIcon          = '';
  toastTimer: any;

  // MongoDB connection status
  dbStatus: 'connected' | 'disconnected' | 'checking' = 'checking';
  dbName   = '';

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.checkHealth();
    this.load();
  }

  // ── Vérifier la connexion MongoDB ──
  checkHealth(): void {
    this.taskService.checkHealth().subscribe({
      next: (h: ApiHealth) => {
        this.dbStatus = h.mongodb;
        this.dbName   = h.database;
      },
      error: () => { this.dbStatus = 'disconnected'; }
    });
  }

  // ── Charger les tâches depuis MongoDB ──
  load(): void {
    this.loading = true;
    this.error   = '';
    this.taskService.getTasks().subscribe({
      next:  tasks => { this.tasks = tasks; this.loading = false; },
      error: () => {
        this.error   = '❌  Impossible de contacter le serveur. Vérifiez que Node.js et MongoDB sont démarrés.';
        this.loading = false;
      }
    });
  }

  // ── Filtres ──
  get filtered(): Task[] {
    let result = [...this.tasks];
    if (this.filterMode === 'todo')   result = result.filter(t => !t.done);
    if (this.filterMode === 'done')   result = result.filter(t => t.done);
    if (this.filterMode === 'high')   result = result.filter(t => t.priority === 'high');
    if (this.filterMode === 'medium') result = result.filter(t => t.priority === 'medium');
    if (this.filterMode === 'low')    result = result.filter(t => t.priority === 'low');
    if (this.searchQuery) {
      const s = this.searchQuery.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(s) ||
        t.description.toLowerCase().includes(s) ||
        t.category.toLowerCase().includes(s)
      );
    }
    return result;
  }

  // ── Stats ──
  get totalCount():  number { return this.tasks.length; }
  get doneCount():   number { return this.tasks.filter(t => t.done).length; }
  get todoCount():   number { return this.tasks.filter(t => !t.done).length; }
  get highCount():   number { return this.tasks.filter(t => t.priority === 'high').length; }
  get mediumCount(): number { return this.tasks.filter(t => t.priority === 'medium').length; }
  get lowCount():    number { return this.tasks.filter(t => t.priority === 'low').length; }
  get progress():    number { return this.totalCount ? Math.round(this.doneCount / this.totalCount * 100) : 0; }

  count(mode: string): number {
    const map: Record<string, number> = {
      all: this.totalCount, todo: this.todoCount, done: this.doneCount,
      high: this.highCount, medium: this.mediumCount, low: this.lowCount
    };
    return map[mode] ?? 0;
  }

  // ── CRUD ──
  onCreateTask(dto: CreateTaskDto): void {
    this.taskService.createTask(dto).subscribe({
      next: task => { this.tasks.unshift(task); this.toast('✅', 'Tâche créée et sauvegardée dans MongoDB'); },
      error: err => this.toast('⚠️', err.error?.error || 'Erreur lors de la création')
    });
  }

  onUpdateTask(dto: CreateTaskDto): void {
    if (!this.editTask) return;
    this.taskService.updateTask(this.editTask.id, dto).subscribe({
      next: updated => {
        this.tasks = this.tasks.map(t => t.id === updated.id ? updated : t);
        this.editTask = null;
        this.toast('✏️', 'Tâche mise à jour dans MongoDB');
      },
      error: err => this.toast('⚠️', err.error?.error || 'Erreur lors de la modification')
    });
  }

  onToggle(id: string): void {
    this.taskService.toggleTask(id).subscribe({
      next: updated => {
        this.tasks = this.tasks.map(t => t.id === updated.id ? updated : t);
        this.toast(updated.done ? '✅' : '↩️', updated.done ? 'Tâche marquée terminée' : 'Tâche réouverte');
      }
    });
  }

  onEdit(task: Task): void { this.editTask = task; }
  onCancelEdit(): void { this.editTask = null; }
  onDelete(id: string): void { this.pendingDeleteId = id; }

  confirmDelete(): void {
    if (!this.pendingDeleteId) return;
    this.taskService.deleteTask(this.pendingDeleteId).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(t => t.id !== this.pendingDeleteId);
        this.pendingDeleteId = null;
        this.toast('🗑', 'Tâche supprimée de MongoDB');
      },
      error: err => this.toast('⚠️', err.error?.error || 'Erreur lors de la suppression')
    });
  }

  cancelDelete(): void { this.pendingDeleteId = null; }

  get pendingDeleteTitle(): string {
    return this.tasks.find(t => t.id === this.pendingDeleteId)?.title || '';
  }

  // ── Toast ──
  toast(icon: string, msg: string): void {
    this.toastIcon = icon;
    this.toastMsg  = msg;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastMsg = '', 3000);
  }

  trackById(index: number, task: Task): string { return task.id; }
}
