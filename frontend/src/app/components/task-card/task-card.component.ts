import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.css']
})
export class TaskCardComponent {
  @Input() task!: Task;
  @Output() toggle = new EventEmitter<string>();
  @Output() edit   = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<string>();

  onToggle(): void { this.toggle.emit(this.task.id); }
  onEdit():   void { this.edit.emit(this.task); }
  onDelete(): void { this.delete.emit(this.task.id); }

  get priorityLabel(): string {
    return { high: 'Haute', medium: 'Moy.', low: 'Basse' }[this.task.priority] || '';
  }

  get priorityClass(): string {
    return `p-${this.task.priority}`;
  }

  get isLate(): boolean {
    if (!this.task.due || this.task.done) return false;
    return new Date(this.task.due) < new Date();
  }

  get dueFormatted(): string {
    if (!this.task.due) return '';
    return new Date(this.task.due).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  }

  get timeAgo(): string {
    const diff = Date.now() - new Date(this.task.createdAt).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1)  return "À l'instant";
    if (mins < 60) return `il y a ${mins}min`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)  return `il y a ${hrs}h`;
    return `il y a ${Math.floor(hrs / 24)}j`;
  }
}
