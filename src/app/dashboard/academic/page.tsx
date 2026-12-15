"use client";

import React from "react";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { AcademicIntelligenceView } from "@/components/views/AcademicIntelligenceView";

export default function AcademicPage() {
  const { isLightMode } = useDashboardUI();
  return <AcademicIntelligenceView isLightMode={isLightMode} />;
}

