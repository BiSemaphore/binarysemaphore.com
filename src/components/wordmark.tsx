import { BrandLogo } from "@/components/brand-logo";

/**
 * The Binary Semaphore lockup, still: the "b." tile and the wordmark, drawn by
 * BrandLogo in the `logo-*` colours. The header uses BrandLogo directly so it
 * can play the logo once on a visit.
 */
export function Wordmark({ textClassName = "" }: { className?: string; textClassName?: string }) {
  return <BrandLogo textClassName={textClassName} />;
}
