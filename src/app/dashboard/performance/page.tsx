"use client";

import React from "react";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { SkillRadarView } from "@/components/views/SkillRadarView";

export default function PerformancePage() {
  const { isLightMode } = useDashboardUI();
  return <SkillRadarView isLightMode={isLightMode} />;
}

