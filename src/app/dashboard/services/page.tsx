"use client";

import React, { useState } from "react";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { ServicesView } from "@/components/views/ServicesView";

export default function ServicesPage() {
  const { isLightMode } = useDashboardUI();
  const [subPage, setSubPage] = useState("fee-details");

  return (
    <ServicesView
      isLightMode={isLightMode}
      activeSubPageId={subPage}
      onSelectSubPage={setSubPage}
    />
  );
}

