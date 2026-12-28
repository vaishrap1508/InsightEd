"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { mockDashboardSummary } from "@/lib/mock/dashboard";
import { getDashboardSummary } from "@/lib/api/dashboard";
import { useAuth } from "@/lib/auth";
import { DashboardSummaryResponse } from "@/types/student";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

const emptyDashboardSummary: DashboardSummaryResponse = {
  profile: {
    id: "",
    name: "Student",
    rollNo: "—",
    branch: "—",
    year: 0,
    semester: 0,
    section: "—",
    email: "",
    avatarUrl: null,
    isOnline: false,
    mentorName: "Unassigned",
  },
  academic: {
    cgpa: 0,
    attendancePercent: 0,
    activeBacklogs: 0,
    creditsEarned: 0,
    totalCredits: 160,
    assignmentsSubmitted: 0,
    assignmentsPending: 0,
    certificationsCount: 0,
    weeklyStudyHours: 0,
    hasAcademicData: false,
  },
  headerStats: { classesToday: 0, assignmentsDue: 0, daysToNextExam: "--" },
  attendanceSplit: { theoryPercent: 0, labPercent: 0 },
  weeklyActivity: { percent: 0, hours: 0, targetHours: 34 },
  calendarEvents: [],
  insights: [],
  subjects: [],
};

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
  refreshDashboard: () => void;
  activeTab: string;
}

const DashboardUIContext = createContext<DashboardUIContextType | undefined>(undefined);

export const DashboardUIProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();
  const { user, isLoggedIn, isLoaded } = useAuth();

  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);
  const [is3DMode, setIs3DMode] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardSummaryResponse>(
    USE_MOCK ? mockDashboardSummary : emptyDashboardSummary
  );

  const [refreshKey, setRefreshKey] = useState(0);
  const refreshDashboard = useCallback(() => setRefreshKey((k) => k + 1), []);

  // Derive active tab from pathname:
  // e.g. /dashboard -> "dashboard"
  // e.g. /dashboard/academic -> "academic"
  // e.g. /dashboard/performance -> "performance"
  const activeTab = React.useMemo(() => {
    if (!pathname || pathname === "/dashboard") return "dashboard";
    const segment = pathname.replace("/dashboard/", "").split("/")[0];
    return segment || "dashboard";
  }, [pathname]);

  // Fetch live dashboard summary whenever auth state resolves
  useEffect(() => {
    if (!USE_MOCK && (!isLoaded || !isLoggedIn)) {
      return;
    }

    let isSubscribed = true;
    getDashboardSummary()
      .then((data) => {
        if (isSubscribed) setDashboardData(data);
      })
      .catch((err) => {
        console.warn("Failed to load dashboard summary:", err);
      });

    return () => {
      isSubscribed = false;
    };
  }, [isLoaded, isLoggedIn, user?.id, refreshKey]);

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
        refreshDashboard,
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

