import { createFileRoute } from "@tanstack/react-router";
import { DetailShell } from "@/components/site/DetailShell";
import { Contact } from "@/components/site/Contact";
import { EnquiryForm } from "@/components/site/EnquiryForm";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Start a conversation | OmniTridentAi" },
      {
        name: "description",
        content:
          "Discuss your AI, cloud, or domain intelligence challenge with OmniTridentAi in Kathmandu, Nepal.",
      },
    ],
  }),
  component: ContactPage,
});
function ContactPage() {
  return (
    <DetailShell>
      <Contact>
        <EnquiryForm />
      </Contact>
    </DetailShell>
  );
}
