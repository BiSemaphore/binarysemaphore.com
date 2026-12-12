import { PRODUCT_TONE, ProductArt } from "@/components/product-art";
import type { Project } from "@/lib/site";
import { projectLink } from "@/lib/subdomains";
import { CardChip, CardTile, TrayCard } from "@/components/team-member/tray-card";

/** A product the member builds at the studio, linked to where it lives. */
export function StudioBuildCard({ project }: { project: Project }) {
  const { href, internal, host } = projectLink(project);
  const art = project.slug ?? project.art ?? project.name;

  return (
    <TrayCard
      href={href}
      internal={internal}
      footer={host ?? (internal ? "Product page" : "Source")}
    >
      {/* The product's drawing on its colour, as everywhere else in the new
          look; decorative, since the name and tagline below say what it is. */}
      <div className={`-mx-2 -mt-2 mb-5 flex aspect-[1200/627] items-center overflow-hidden rounded-[1.25rem] ${PRODUCT_TONE[art] ?? "bg-mist"}`}>
        <ProductArt name={art} className="mx-auto h-full w-auto" />
      </div>
      <div className="flex items-center gap-3">
        <CardTile label={project.name} mark={project.mark} />
        <span className="text-sm font-semibold text-foreground">
          {project.name}
        </span>
      </div>
      <h3 className="mt-5 font-punch text-xl font-extrabold leading-snug tracking-[-0.03em] text-foreground">
        {project.tagline}
      </h3>
      <ul className="mt-auto flex flex-wrap gap-2 pt-5">
        {project.tags.map((tag) => (
          <li key={tag}>
            <CardChip>{tag}</CardChip>
          </li>
        ))}
      </ul>
    </TrayCard>
  );
}
