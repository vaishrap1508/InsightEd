import { ComingSoonView } from "@/components/views/ComingSoonView";

export default function ServicesPage() {
  return (
    <ComingSoonView
      description="This page will bring everyday college services into one place."
      planned={[
        "Fee details",
        "Hostel",
        "Bus routes",
        "Leave requests",
      ]}
    />
  );
}
