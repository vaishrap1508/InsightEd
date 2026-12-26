import { StaffShell } from "@/components/staff/StaffShell";

export default function FacultyLayout({ children }: { children: React.ReactNode }) {
  return (
    <StaffShell role="faculty" title="InsightED Faculty">
      {children}
    </StaffShell>
  );
}
