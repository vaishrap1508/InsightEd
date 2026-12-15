"use client";

import React from "react";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { AICopilotView } from "@/components/views/AICopilotView";

export default function AIAdvisorPage() {
  const { isLightMode } = useDashboardUI();
  return <AICopilotView isLightMode={isLightMode} />;
}

