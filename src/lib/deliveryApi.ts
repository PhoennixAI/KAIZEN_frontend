import api from './api';
import {
  TaskCard,
  DeliveryPortfolio,
  DeliverySprint,
  DeliveryProject,
  DeliveryLabel,
  DeliveryTeamMember,
  DeliveryActivity,
} from '@/components/dashboards/delivery/types';

export interface DeliveryBootstrapPayload {
  projects: DeliveryProject[];
  portfolios: DeliveryPortfolio[];
  sprints: DeliverySprint[];
  columns: Array<{ id: string; label: string; dotColor: string; position: number }>;
  labels: DeliveryLabel[];
  tasks: TaskCard[];
  teamMembers: DeliveryTeamMember[];
  activities: DeliveryActivity[];
}

/**
 * Fetch complete bootstrap state for the delivery dashboard
 */
export async function fetchDeliveryBootstrap(): Promise<DeliveryBootstrapPayload> {
  const res = await api.get('/delivery/bootstrap');
  return res.data.data;
}

/**
 * Fetch all portfolios with calculated initiative counts and completion %
 */
export async function fetchDeliveryPortfolios(): Promise<DeliveryPortfolio[]> {
  const res = await api.get('/delivery/portfolios');
  return res.data.data;
}

/**
 * Create a new portfolio
 */
export async function createDeliveryPortfolio(data: {
  name: string;
  description?: string;
  color?: string;
}): Promise<DeliveryPortfolio> {
  const res = await api.post('/delivery/portfolios', data);
  return res.data.data;
}

/**
 * Fetch all projects from the database
 */
export async function fetchDeliveryProjects(): Promise<DeliveryProject[]> {
  const res = await api.get('/delivery/projects');
  return res.data.data;
}

/**
 * Fetch sprints from the database (optionally filtered by projectId)
 */
export async function fetchDeliverySprints(projectId?: string): Promise<DeliverySprint[]> {
  const res = await api.get('/delivery/sprints', {
    params: projectId ? { projectId } : undefined,
  });
  return res.data.data;
}

/**
 * Toggle project pinned state
 */
export async function toggleProjectPin(id: string, isPinned: boolean): Promise<DeliveryProject> {
  const res = await api.patch(`/delivery/projects/${id}/pin`, { isPinned });
  return res.data.data;
}

/**
 * Toggle project starred / favourite state
 */
export async function toggleProjectStar(id: string, isStarred: boolean): Promise<DeliveryProject> {
  const res = await api.patch(`/delivery/projects/${id}/star`, { isStarred });
  return res.data.data;
}

/**
 * Toggle project archive state
 */
export async function toggleProjectArchive(id: string, isArchived: boolean): Promise<DeliveryProject> {
  const res = await api.patch(`/delivery/projects/${id}/archive`, { isArchived });
  return res.data.data;
}

/**
 * Create a new project
 */
export async function createDeliveryProject(data: {
  name: string;
  code?: string;
  portfolioId?: string;
  description?: string;
  owner?: string;
  dates?: string;
  iconColor?: string;
  accentColor?: string;
}): Promise<DeliveryProject> {
  const res = await api.post('/delivery/projects', data);
  return res.data.data;
}

/**
 * Filtered tasks fetch
 */
export async function fetchDeliveryTasks(filters?: {
  projectId?: string;
  sprintId?: string;
  portfolioId?: string;
  priority?: string;
  label?: string;
  owner?: string;
  search?: string;
}): Promise<TaskCard[]> {
  const res = await api.get('/delivery/tasks', { params: filters });
  return res.data.data;
}

/**
 * Create a new task
 */
export async function createDeliveryTask(taskData: Partial<TaskCard>): Promise<TaskCard> {
  const res = await api.post('/delivery/tasks', taskData);
  return res.data.data;
}

/**
 * Update task
 */
export async function updateDeliveryTask(id: string, taskData: Partial<TaskCard>): Promise<TaskCard> {
  const res = await api.put(`/delivery/tasks/${id}`, taskData);
  return res.data.data;
}

/**
 * Move task between status boards
 */
export async function moveDeliveryTask(id: string, targetStatus: string, position?: number): Promise<void> {
  await api.patch(`/delivery/tasks/${id}/move`, { targetStatus, position });
}

/**
 * Delete a task
 */
export async function deleteDeliveryTask(id: string): Promise<void> {
  await api.delete(`/delivery/tasks/${id}`);
}

/**
 * Create a new label / tag
 */
export async function createDeliveryLabel(name: string, color?: string): Promise<DeliveryLabel> {
  const res = await api.post('/delivery/labels', { name, color });
  return res.data.data;
}

/**
 * Fetch team status and activities for footer ticker
 */
export async function fetchDeliveryTeamStatus(): Promise<{
  team: DeliveryTeamMember[];
  activities: DeliveryActivity[];
}> {
  const res = await api.get('/delivery/team-status');
  return res.data.data;
}
