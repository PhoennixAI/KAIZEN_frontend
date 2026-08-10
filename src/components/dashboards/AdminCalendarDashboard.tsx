'use client';

import React from 'react';
import { StaffCalendarDashboard } from './StaffCalendarDashboard';

export function AdminCalendarDashboard() {
  return <StaffCalendarDashboard useShell={false} requiredRole="admin" />;
}
