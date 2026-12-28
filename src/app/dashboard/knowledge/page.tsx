import { ComingSoonView } from "@/components/views/ComingSoonView";

export default function KnowledgePage() {
  return (
    <ComingSoonView
      description="This page will hold study material shared by your college."
      planned={[
        "Lecture notes",
        "Previous question papers",
        "Library books and due dates",
      ]}
    />
  );
}
