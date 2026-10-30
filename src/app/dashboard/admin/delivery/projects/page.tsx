import React, { Suspense } from 'react';
import { AdminDeliveryDashboard } from '@/components/dashboards/delivery/AdminDeliveryDashboard';

export default function DeliveryProjectsRoute() {
  return (
    <Suspense fallback={<div className="p-8 font-mono text-xs text-ink-4">Loading Projects...</div>}>
      <AdminDeliveryDashboard />
    </Suspense>
  );
}
