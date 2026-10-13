'use client';

import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { toast } from '@/lib/toast';

export interface WidgetVisibilityConfig {
  healthTrend: boolean;
  tasksByStatus: boolean;
  completionDonut: boolean;
  tasksByAssignee: boolean;
  completionOverTime: boolean;
  kairosDonut: boolean;
  evidenceIntegrity: boolean;
}

interface ConfigureWidgetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: WidgetVisibilityConfig;
  onSaveConfig: (newConfig: WidgetVisibilityConfig) => void;
}

export function ConfigureWidgetsModal({
  isOpen,
  onClose,
  config,
  onSaveConfig,
}: ConfigureWidgetsModalProps) {
  const [localConfig, setLocalConfig] = useState<WidgetVisibilityConfig>(config);

  if (!isOpen) return null;

  const toggleWidget = (key: keyof WidgetVisibilityConfig) => {
    setLocalConfig((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleApply = () => {
    onSaveConfig(localConfig);
    toast.success('Widgets Updated', 'Dashboard layout updated successfully.');
    onClose();
  };

  const widgetItems: {
    key: keyof WidgetVisibilityConfig;
    title: string;
    description: string;
  }[] = [
    {
      key: 'healthTrend',
      title: 'Project Health Trend (Line Chart)',
      description: '4-week trajectory & stability index with Recharts',
    },
    {
      key: 'tasksByStatus',
      title: 'Tasks by Status (Bar Chart)',
      description: 'Distribution across To Do, Progress, Review, Done, Blockers',
    },
    {
      key: 'completionDonut',
      title: 'Task Completion Status (Donut)',
      description: 'Incomplete vs Complete ratio with center count',
    },
    {
      key: 'tasksByAssignee',
      title: 'Upcoming Tasks by Assignee (Lollipops)',
      description: 'Workload distribution per team member with avatar tags',
    },
    {
      key: 'completionOverTime',
      title: 'Task Completion Over Time (Trend)',
      description: 'Cumulative burnup tracking throughout sprint dates',
    },
    {
      key: 'kairosDonut',
      title: 'Kairos Agent Performance (80/20 Donut)',
      description: '80/20 automation ratio stats with minimal Recharts donut chart',
    },
    {
      key: 'evidenceIntegrity',
      title: 'Delivery Evidence Integrity',
      description: 'Verification status across criteria & artifacts',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white dark:bg-[#1A1F22] rounded-3xl w-full max-w-lg border border-stone/30 dark:border-stone/20 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-stone/20 dark:border-stone/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-base font-bold text-ink-3 dark:text-off-white">+</span>
            <h2 className="font-serif text-lg font-bold text-ink dark:text-off-white">
              Configure Widgets
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl border border-stone/25 hover:bg-stone/10 text-ink-4 hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Description & Widget List */}
        <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
          <p className="font-mono text-xs text-ink-4 leading-relaxed">
            Toggle charts and analytics widgets visible on this dashboard:
          </p>

          <div className="space-y-2.5 pt-1">
            {widgetItems.map((item) => {
              const isChecked = localConfig[item.key];

              return (
                <div
                  key={item.key}
                  onClick={() => toggleWidget(item.key)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                    isChecked
                      ? 'border-[#3E4F55]/40 bg-[#FAF9F5] dark:bg-[#202528] shadow-2xs'
                      : 'border-stone/20 hover:border-stone/40 bg-white dark:bg-[#181C1E] opacity-70'
                  }`}
                >
                  {/* Custom Checkbox Box */}
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isChecked
                        ? 'bg-[#3E4F55] border-[#3E4F55] text-white'
                        : 'border-stone/40 bg-white dark:bg-[#1A1F22]'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>

                  {/* Title & Subtitle */}
                  <div className="flex-1 min-w-0">
                    <div className="font-serif text-xs font-bold text-ink dark:text-off-white">
                      {item.title}
                    </div>
                    <div className="font-serif text-[11px] text-ink-4 mt-0.5 leading-normal">
                      {item.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone/20 dark:border-stone/10 flex items-center justify-end bg-[#FAF9F5] dark:bg-[#202528]">
          <button
            type="button"
            onClick={handleApply}
            className="px-5 py-2 rounded-xl bg-[#3E4F55] hover:bg-[#2F3B40] text-white font-serif text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
}
