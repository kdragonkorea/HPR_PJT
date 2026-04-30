import type { ReactNode } from "react";
import { RecentSlideShell } from "@/components/recent/RecentSlideShell";

export default function RecentSlideLayout({ children }: { children: ReactNode }) {
  return <RecentSlideShell>{children}</RecentSlideShell>;
}
