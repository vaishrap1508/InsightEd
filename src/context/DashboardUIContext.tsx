"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { mockDashboardSummary } from "@/lib/mock/dashboard";
import { getDashboardSummary } from "@/lib/api/dashboard";
import { DashboardSummaryResponse } from "@/types/student";

interface DashboardUIContextType {
  isSidebarExpanded: boolean;
  setIsSidebarExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  isProfileOpen: boolean;
  setIsProfileOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isLightMode: boolean;
  setIsLightMode: React.Dispatch<React.SetStateAction<boolean>>;
  is3DMode: boolean;
  setIs3DMode: React.Dispatch<React.SetStateAction<boolean>>;
  dashboardData: DashboardSummaryResponse;
  setDashboardData: React.Dispatch<React.SetStateAction<DashboardSummaryResponse>>;
  activeTab: string;
}

const DashboardUIContext = createContext<DashboardUIContextType | undefined>(undefined);

export const DashboardUIProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();

  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);
  const [is3DMode, setIs3DMode] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardSummaryResponse>(mockDashboardSummary);

  // Derive active tab from pathname:
  // e.g. /dashboard -> "dashboard"
  // e.g. /dashboard/academic -> "academic"
  // e.g. /dashboard/performance -> "performance"
  const activeTab = React.useMemo(() => {
    if (!pathname || pathname === "/dashboard") return "dashboard";
    const segment = pathname.replace("/dashboard/", "").split("/")[0];
    return segment || "dashboard";
  }, [pathname]);

  // Fetch live dashboard summary on initial mount
  useEffect(() => {
    let isSubscribed = true;
    getDashboardSummary()
      .then((data) => {
        if (isSubscribed) setDashboardData(data);
      })
      .catch((err) => {
        console.error("Failed to load dashboard summary:", err);
      });

    return () => {
      isSubscribed = false;
    };
  }, []);

  return (
    <DashboardUIContext.Provider
      value={{
        isSidebarExpanded,
        setIsSidebarExpanded,
        isProfileOpen,
        setIsProfileOpen,
        isModalOpen,
        setIsModalOpen,
        isLightMode,
        setIsLightMode,
        is3DMode,
        setIs3DMode,
        dashboardData,
        setDashboardData,
        activeTab,
      }}
    >
      {children}
    </DashboardUIContext.Provider>
  );
};

export function useDashboardUI() {
  const context = useContext(DashboardUIContext);
  if (!context) {
    throw new Error("useDashboardUI must be used within a DashboardUIProvider");
  }
  return context;
}

