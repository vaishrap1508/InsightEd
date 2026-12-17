"use client";

import React from "react";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { ProfileCard } from "@/components/ProfileCard";
import { QuickMetricsGrid } from "@/components/QuickMetricsGrid";
import { SegmentedArcGauge } from "@/components/SegmentedArcGauge";
import { DualWorkModelCard } from "@/components/DualWorkModelCard";
import { CalendarTasksCard } from "@/components/CalendarTasksCard";
import { PredictedPerformanceCard } from "@/components/PredictedPerformanceCard";
import { StickyNotesDock } from "@/components/StickyNotesDock";

export default function DashboardOverviewPage() {
  const { dashboardData, setIsModalOpen } = useDashboardUI();

  return (
    <div className="w-full flex flex-col gap-6">
      {/* 3-Column Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Column 1: Profile & Academic Quick Metrics (Width: 4 / 12) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <ProfileCard profile={dashboardData.profile} />
          <QuickMetricsGrid summary={dashboardData.academic} />
        </div>

        {/* Column 2: Weekly Learning Activity & Attendance Split (Width: 4 / 12) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <SegmentedArcGauge activity={dashboardData.weeklyActivity} />
          <DualWorkModelCard split={dashboardData.attendanceSplit} />
        </div>

        {/* Column 3: Academic Calendar & Daily To-Do Timeline (Width: 4 / 12) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <CalendarTasksCard
            onOpenAddReminder={() => setIsModalOpen(true)}
          />
        </div>
      </div>

      {/* Full-Width ML Risk & Grade Prediction Card */}
      <PredictedPerformanceCard />

      {/* Ambient AI Sticky Notes Dock */}
      <StickyNotesDock insights={dashboardData.insights} />
    </div>
  );
}
