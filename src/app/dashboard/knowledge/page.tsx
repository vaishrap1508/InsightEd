"use client";

import React, { useState } from "react";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { KnowledgeHubView } from "@/components/views/KnowledgeHubView";

export default function KnowledgePage() {
  const { isLightMode } = useDashboardUI();
  const [subPage, setSubPage] = useState("library");

  return (
    <KnowledgeHubView
      isLightMode={isLightMode}
      activeSubPageId={subPage}
      onSelectSubPage={setSubPage}
    />
  );
}

