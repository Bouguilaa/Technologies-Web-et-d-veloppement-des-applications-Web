import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, CreateTaskDto } from '../../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent implements OnInit, OnChanges {
  @Input() editTask: Task | null = null;
  @Output() taskSubmit = new EventEmitter<CreateTaskDto>();
  @Output() cancelEdit = new EventEmitter<void>();

  title       = '';
  description = '';
  category    = '';
  priority: 'high' | 'medium' | 'low' = 'medium';
  due         = '';
  error       = '';

  ngOnInit(): void {
    if (this.editTask) this.populate(this.editTask);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editTask']?.currentValue) {
      this.populate(changes['editTask'].currentValue);
    } else if (changes['editTask']?.currentValue === null) {
      this.reset();
    }
  }

  populate(task: Task): void {
    this.title       = task.title;
    this.description = task.description;
    this.category    = task.category;
    this.priority    = task.priority;
    this.due         = task.due || '';
    this.error       = '';
  }

  submit(): void {
    if (!this.title.trim()) {
      this.error = 'Le titre est obligatoire.';
      return;
    }
    this.error = '';
    this.taskSubmit.emit({
      title:       this.title.trim(),
      description: this.description,
      category:    this.category,
      priority:    this.priority,
      due:         this.due || null,
    });
    if (!this.editTask) this.reset();
  }

  cancel(): void {
    this.reset();
    this.cancelEdit.emit();
  }

  reset(): void {
    this.title = '';
    this.description = '';
    this.category = '';
    this.priority = 'medium';
    this.due = '';
    this.error = '';
  }

  get isEditing(): boolean {
    return !!this.editTask;
  }
}
