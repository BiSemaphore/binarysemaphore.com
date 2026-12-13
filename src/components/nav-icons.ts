import { CapIcon, GridIcon, HomeIcon, InfoIcon, PageIcon, PenIcon, SparkIcon, UsersIcon } from "@/components/icons";

/** Every place in the navigation, drawn as one line icon (header and tab bar). */
export const NAV_ICONS = {
  home: HomeIcon,
  guide: SparkIcon,
  products: GridIcon,
  threads: PenIcon,
  engineers: UsersIcon,
  learn: CapIcon,
  resume: PageIcon,
  about: InfoIcon,
} as const;

export type NavIconName = keyof typeof NAV_ICONS;
