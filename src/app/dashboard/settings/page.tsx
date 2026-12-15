"use client";

import React from "react";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { SettingsView } from "@/components/views/SettingsView";

export default function SettingsPage() {
  const { isLightMode } = useDashboardUI();
  return <SettingsView isLightMode={isLightMode} />;
}

