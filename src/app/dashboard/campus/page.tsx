import { ComingSoonView } from "@/components/views/ComingSoonView";

export default function CampusPage() {
  return (
    <ComingSoonView
      description="This page will show what's happening at your college."
      planned={[
        "Announcements",
        "Events",
        "Clubs",
      ]}
    />
  );
}
