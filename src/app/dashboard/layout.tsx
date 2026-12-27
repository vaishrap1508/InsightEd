"use client";

import React from "react";
import { RemindersProvider, useReminders } from "@/context/RemindersContext";
import { DashboardUIProvider, useDashboardUI } from "@/context/DashboardUIContext";
import { SidebarNav } from "@/components/SidebarNav";
import { HeaderBar } from "@/components/HeaderBar";
import { ProfileModal } from "@/components/ProfileModal";
import { CreateReminderModal } from "@/components/CreateReminderModal";
import { ToastNotification } from "@/components/ToastNotification";
import { RouteScrollToTop } from "@/components/RouteScrollToTop";
import MobileBottomNav from "@/components/MobileBottomNav";
import { useRouter } from "next/navigation";
import { homePath, logout, useAuth } from "@/lib/auth";

function DashboardLayoutShell({ children }: { children: React.ReactNode }) {
  const {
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
    activeTab,
  } = useDashboardUI();

  const router = useRouter();
  const { user, isLoaded, isLoggedIn } = useAuth();
  const home = homePath(user?.role);
  const isStaff = home !== "/dashboard";
  const needsSetup = dashboardData.profile.needsSetup === true;

  // Cookie present but no stored session: go to login instead of showing an empty dashboard.
  React.useEffect(() => {
    if (!isLoaded) return;
    if (!isLoggedIn) logout();
    else if (isStaff) router.replace(home);
    else if (needsSetup) router.replace("/setup");
  }, [isLoaded, isLoggedIn, isStaff, needsSetup, home, router]);

  const { stats } = useReminders();
  const effectiveProfile = React.useMemo(
    () =>
      user
        ? {
            ...dashboardData.profile,
            name: user.full_name,
            email: user.email,
            rollNo: user.roll_no || dashboardData.profile.rollNo,
          }
        : dashboardData.profile,
    [user, dashboardData.profile]
  );
  const firstName = effectiveProfile.name.split(" ")[0] || "Student";

  const getHeaderInfo = () => {
    switch (activeTab) {
      case "academic":
        return {
          title: "Academic Intelligence",
          subtitle: "Subject analytics, attendance safe bunks & What-If CGPA simulator",
        };
      case "performance":
        return {
          title: "Performance & Skill Radar",
          subtitle: "Multi-axis competency telemetry & industry benchmark gaps",
        };
      case "career":
        return {
          title: "Career & Placement Hub",
          subtitle: "Resume score, role matches and company drives",
        };
      case "knowledge":
        return {
          title: "Knowledge Hub",
          subtitle: "Study material from your college",
        };
      case "ai-advisor":
        return {
          title: "AI Advisor Suite",
          subtitle: "Answers from your attendance, marks and resume",
        };
      case "services":
        return {
          title: "Student Services & Campus Living",
          subtitle: "Fees, hostel, transport and leave",
        };
      case "campus":
        return {
          title: "Campus Life & Events",
          subtitle: "Announcements, events and clubs",
        };
      case "settings":
        return {
          title: "Platform Settings",
          subtitle: "Career target calibration & notification alerts",
        };
      case "dashboard":
      default:
        return {
          title: "My Dashboard",
          subtitle: `Welcome back, ${firstName}!`,
        };
    }
  };

  const headerInfo = getHeaderInfo();

  // Faculty and admins have their own areas; don't flash an empty student dashboard.
  if (isStaff) return <div className="min-h-screen bg-[#090A0E]" />;

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-2 sm:p-4 lg:p-8 ${
        isLightMode
          ? "theme-light bg-[#D2DDD4] text-[#010101]"
          : "bg-[#090A0E] text-white"
      }`}
    >
      <RouteScrollToTop />
      {/* Perspective Container for 3D Motion Exploration */}
      <div
        className={`w-full max-w-[1640px] ${
          is3DMode ? "perspective-container py-8" : ""
        }`}
      >
        <div
          className={`relative overflow-visible rounded-[36px] shadow-2xl ${
            is3DMode ? "perspective-board" : ""
          } ${
            isLightMode
              ? "bg-[#F0F4F8] border border-[#A1ACAC]/30 shadow-[0_30px_70px_rgba(35,62,66,0.15)]"
              : "bg-[#0D0F13] border border-white/[0.08] shadow-[0_30px_90px_rgba(0,0,0,0.8)]"
          }`}
        >
          {/* Main App Container */}
          <div className="relative flex flex-col md:flex-row min-h-[920px]">
            {/* Left Nav Dock with Student Profile Button - Lives permanently in layout */}
            <div className="hidden md:block">
              <SidebarNav
                activeTab={activeTab}
                isExpanded={isSidebarExpanded}
                setIsExpanded={setIsSidebarExpanded}
                onOpenProfile={() => setIsProfileOpen(true)}
                isLightMode={isLightMode}
                profile={effectiveProfile}
              />
            </div>

            {/* Dashboard Workspace */}
            <main
              id="main-content"
              tabIndex={-1}
              className="flex-1 p-6 lg:p-8 pb-24 md:pb-0 flex flex-col justify-start overflow-x-hidden min-w-0 focus:outline-none"
            >
              {/* Header Bar */}
              <HeaderBar
                title={headerInfo.title}
                subtitle={headerInfo.subtitle}
                stats={{
                  classesToday: stats.classesToday,
                  assignmentsDue: stats.assignmentsDue,
                  daysToNextExam: stats.daysToNextExam,
                }}
                is3DMode={is3DMode}
                setIs3DMode={setIs3DMode}
                isLightMode={isLightMode}
                setIsLightMode={setIsLightMode}
                onAddReminder={() => setIsModalOpen(true)}
                showActions={activeTab === "dashboard"}
              />

              {/* Dynamic Module Content */}
              <div className="flex-1 min-w-0 w-full mt-2">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* Shared Modals and Toast */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        isLightMode={isLightMode}
        profile={effectiveProfile}
        academic={dashboardData.academic}
      />

      <CreateReminderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        subjects={dashboardData.subjects}
        isLightMode={isLightMode}
      />

      <ToastNotification />

      <MobileBottomNav onOpenProfile={() => setIsProfileOpen(true)} />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RemindersProvider>
      <DashboardUIProvider>
        <DashboardLayoutShell>{children}</DashboardLayoutShell>
      </DashboardUIProvider>
    </RemindersProvider>
  );
}

