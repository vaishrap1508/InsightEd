import { CompanyDrive } from "@/types/student";

export function formatDriveDate(iso: string): string {
  // Midday avoids the date shifting by a day in other time zones.
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatPackage(drive: CompanyDrive): string {
  return drive.packageLpa === null ? "Package not listed" : `₹${drive.packageLpa} LPA`;
}

export function formatRules(drive: CompanyDrive): string {
  const cgpa = drive.minCgpa > 0 ? `CGPA ${drive.minCgpa}+` : "Any CGPA";
  const backlogs =
    drive.maxBacklogs === 0
      ? "no backlogs"
      : `up to ${drive.maxBacklogs} backlog${drive.maxBacklogs === 1 ? "" : "s"}`;
  return `${cgpa}, ${backlogs}`;
}
