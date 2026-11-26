import { ContentEditor } from "@/components/admin/ContentEditor";
import { PageHeader } from "@/components/admin/ui";

export default function AboutAdminPage() {
  return (
    <>
      <PageHeader title="About Page" description="Every heading and paragraph on the About page. Separate paragraphs with a blank line. The tools list and process come from Skills & Technologies and Working Process." />
      <ContentEditor groups={["aboutPage"]} />
    </>
  );
}
