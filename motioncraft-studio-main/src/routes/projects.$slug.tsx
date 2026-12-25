import { createFileRoute, notFound } from "@tanstack/react-router";
import { projects } from "@/lib/projects";
import { WorkDetail } from "@/components/site/WorkDetail";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const project = projects.find((item) => item.slug === params.slug);
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name || "Work"} | OmniTridentAi` },
      { name: "description", content: loaderData?.summary || "Selected work from OmniTridentAi." },
    ],
  }),
  component: WorkPage,
});
function WorkPage() {
  return <WorkDetail project={Route.useLoaderData()} />;
}
