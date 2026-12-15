"use client";

import React from "react";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { PlacementHubView } from "@/components/views/PlacementHubView";

export default function CareerPage() {
  const { isLightMode } = useDashboardUI();
  return <PlacementHubView isLightMode={isLightMode} />;
}

