import { InkFigure, type InkPose } from "@/components/field/figures";

/**
 * What a list says when it has nothing in it: a small figure, one line on
 * why it is empty, and what to do instead. Never a blank box.
 */
export function Blankslate({
  title,
  children,
  action,
  pose = "think",
  headingLevel: H = "h2",
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  pose?: InkPose;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <InkFigure pose={pose} className="h-16" />
      <H className="mt-4 font-sheet text-xl font-extrabold">{title}</H>
      {children ? <p className="mt-2 max-w-[48ch] text-sm leading-6 text-muted">{children}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
