export interface User {
  id?: string;
  first_name: string;
  last_name: string;
  email: string;
  roles: string[];
  permissions: string[];
  avatar_url?: string | null;
}

export interface PolicyItem {
  id: string;
  title: string;
  category_id?: string;
  category: string;
  summary?: string;
  content_markdown?: string;
  file_url?: string;
  read_time_minutes: number;
  is_mandatory: boolean;
  requires_signature: boolean;
  is_signed?: boolean;
  is_published?: boolean;
}

export interface PolicyCategory {
  id: string;
  name: string;
}

export interface PolicyAnalyticsItem {
  id: string;
  title: string;
  total_signatures: number;
  total_users: number;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  dateStr: string; // 'YYYY-MM-DD'
  timeStr: string; // '10:00 - 11:00'
  hour: number;
  category: string;
  calendarId: string;
  colorBadge: string;
  borderStyle?: string;
  description?: string;
}

export interface CalendarItem {
  id: string;
  name: string;
  description?: string;
  color: string;
  assignments?: {
    id: string;
    assignment_type: 'all_staff' | 'department' | 'user';
    assignment_value: string;
  }[];
}
