"use client";

import React, { useState } from "react";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { CampusView } from "@/components/views/CampusView";

export default function CampusPage() {
  const { isLightMode } = useDashboardUI();
  const [subPage, setSubPage] = useState("announcements");

  return (
    <CampusView
      isLightMode={isLightMode}
      activeSubPageId={subPage}
      onSelectSubPage={setSubPage}
    />
  );
}

