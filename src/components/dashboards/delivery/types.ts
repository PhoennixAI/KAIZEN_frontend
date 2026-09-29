export interface DeliverySprint {
  id: string;
  name: string;
  date: string;
  status: 'completed' | 'active' | 'upcoming';
}

export interface DeliveryProject {
  id: string;
  name: string;
  iconColor: string;
  lastActive: string;
  isPinned: boolean;
  isStarred: boolean;
  sprints?: DeliverySprint[];
}

export type DeliveryTab =
  | 'overview'
  | 'list'
  | 'board'
  | 'timeline'
  | 'dashboard'
  | 'calendar'
  | 'workload'
  | 'portfolios'
  | 'backlog'
  | 'files'
  | 'archive';

export interface TaskCard {
  id: string;
  ticketId: string;
  project: string;
  title: string;
  tags: string[];
  priority?: 'HIGH' | 'MED' | 'LOW' | 'P0';
  status: 'todo' | 'in_progress' | 'in_review' | 'done' | string;
  dueDate?: string;
  dueAlert?: string;
  assigneeInitials?: string;
  aiNote?: string;
  humanReviewNote?: string;
  points?: number;
}
