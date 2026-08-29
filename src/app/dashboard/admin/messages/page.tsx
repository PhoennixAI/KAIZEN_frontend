'use client';

import React, { Suspense } from 'react';
import { AdminMessagesDashboard, LoadingScreen } from '@/components/dashboards';

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <AdminMessagesDashboard />
    </Suspense>
  );
}

