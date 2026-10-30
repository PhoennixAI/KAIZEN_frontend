export interface DeliverySprint {
  id: string;
  projectId?: string;
  name: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  progressPercentage?: number;
  status: 'completed' | 'active' | 'upcoming' | string;
}

export interface DeliveryProject {
  id: string;
  name: string;
  key?: string;
  portfolioId?: string;
  portfolioName?: string;
  iconColor: string;
  lastActive: string;
  isPinned: boolean;
  isStarred: boolean;
  isArchived?: boolean;
  description?: string;
  owner?: string;
  dates?: string;
  progress?: number;
  openTasks?: number;
  blockersCount?: number;
  sprints?: DeliverySprint[];
}

export type DeliveryTab =
  | 'projects'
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

export interface TaskCriteria {
  id: string;
  text: string;
  done?: boolean;
}

export interface TaskPredecessor {
  id: string;
  ticketId: string;
  title: string;
  status?: string;
}

export interface TaskArtifact {
  id: string;
  name: string;
  url?: string;
  type?: string;
  date?: string;
}

export interface TaskSubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskComment {
  id: string;
  author: string;
  authorInitials: string;
  text: string;
  timestamp: string;
}

export interface DeliveryPortfolio {
  id: string;
  name: string;
  description?: string;
  initiativesCount?: number;
  completionPercentage?: number;
  color?: string;
}

export interface DeliveryLabel {
  id: string;
  name: string;
  color?: string;
}

export interface DeliveryTeamMember {
  id: string;
  name: string;
  initials: string;
  email?: string;
  avatarUrl?: string;
  role?: string;
  department?: string;
  status: string;
  statusColor?: string;
}

export interface DeliveryActivity {
  id: number | string;
  text: string;
  authorName?: string;
  authorInitials?: string;
  type?: string;
  dotColor: string;
  time?: string;
  createdAt?: string;
}

export interface TaskCard {
  id: string;
  ticketId: string;
  project: string;
  projectId?: string;
  sprintId?: string;
  portfolioId?: string;
  portfolioName?: string;
  title: string;
  tags: string[];
  priority?: 'HIGH' | 'MED' | 'LOW' | 'P0' | 'Medium' | 'High' | 'Low' | 'Due soon' | 'Urgent' | string;
  status: 'todo' | 'in_progress' | 'in_review' | 'done' | string;
  dueDate?: string;
  dueAlert?: string;
  assigneeInitials?: string;
  assigneeName?: string;
  assigneeId?: string;
  aiNote?: string;
  humanReviewNote?: string;
  points?: number;
  objective?: string;
  acceptanceCriteria?: TaskCriteria[];
  predecessors?: TaskPredecessor[];
  artifacts?: TaskArtifact[];
  subtasks?: TaskSubtask[];
  comments?: TaskComment[];
  isCheckpointApproved?: boolean;
  checkpointAssignee?: string;
  kairosBundleStatus?: {
    title: string;
    subtitle: string;
    confidence: number;
  };
}
