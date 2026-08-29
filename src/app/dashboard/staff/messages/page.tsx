'use client';

import React, { Suspense } from 'react';
import { StaffMessagesDashboard, LoadingScreen } from '@/components/dashboards';

export default function StaffMessagesPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <StaffMessagesDashboard />
    </Suspense>
  );
}

