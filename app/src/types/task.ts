export type Priority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Todo' | 'In Progress' | 'Completed';

export interface SubStep {
  id: string;
  text: string;
  isCompleted: boolean;
  order: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  course?: string;
  dueDate?: string; // YYYY-MM-DD or empty
  priority: Priority;
  status: TaskStatus;
  createdAt: string;
  subSteps: SubStep[];
}
