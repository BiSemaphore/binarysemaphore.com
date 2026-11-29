import { Breadcrumbs, type Crumb } from "@/components/field/breadcrumbs";
import { Tabs, type Tab } from "@/components/field/tabs";

/**
 * The top of a dense page, the way a GitHub repository opens: where you are,
 * what this is, what you can do, and the tabs into it. It sits on a flat
 * green band edge to edge, so none of its text lands on the leaf light, and
 * the tabs sit on the band's bottom rule.
 */
export function PageHead({
  title,
  description,
  crumbs,
  actions,
  tabs,
  current,
  tabsLabel = "Sections",
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  crumbs?: Crumb[];
  actions?: React.ReactNode;
  tabs?: Tab[];
  current?: string;
  tabsLabel?: string;
}) {
  return (
    <div className="border-b border-border-strong bg-background">
      <div className={`mx-auto w-full max-w-6xl px-4 pt-8 sm:px-8 ${tabs ? "" : "pb-8"}`}>
        {crumbs ? <Breadcrumbs items={crumbs} className="mb-4" /> : null}
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="min-w-0">
            <h1 className="font-sheet text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h1>
            {description ? <p className="mt-2 max-w-[65ch] text-base leading-7 text-muted">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
        {tabs ? (
          <div className="mt-6">
            <Tabs tabs={tabs} current={current ?? tabs[0].href} label={tabsLabel} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
