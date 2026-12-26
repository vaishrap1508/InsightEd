import { StaffShell } from "@/components/staff/StaffShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <StaffShell role="admin" title="InsightED Admin">
      {children}
    </StaffShell>
  );
}
