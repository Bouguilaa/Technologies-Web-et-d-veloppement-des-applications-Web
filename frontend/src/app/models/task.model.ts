export interface Task {
  id: string;          // _id MongoDB transformé en id
  title: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  due: string | null;
  done: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  category?: string;
  priority?: 'high' | 'medium' | 'low';
  due?: string | null;
}

export interface UpdateTaskDto extends Partial<CreateTaskDto> {
  done?: boolean;
}

export interface TaskStats {
  total:      number;
  done:       number;
  todo:       number;
  byPriority: { high: number; medium: number; low: number };
  progress:   number;
}

export interface ApiHealth {
  status:   string;
  message:  string;
  mongodb:  'connected' | 'disconnected';
  database: string;
}
