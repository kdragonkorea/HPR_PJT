import { HomeAsideIntro } from "@/components/home/HomeAsideIntro";
import { HomeSlideShell } from "@/components/home/HomeSlideShell";
import { HomeUserPicker } from "@/components/home/HomeUserPicker";
import { getUserARecentCopyOptions } from "@/lib/recent-copy-options";

export default async function Home() {
  const userARecentCopyOptions = await getUserARecentCopyOptions();
  const userAOptions = userARecentCopyOptions.map((o) => ({
    id: o.id,
    title: o.title,
  }));
  const defaultCopyKey = userAOptions[0]?.id ?? "";

  return (
    <HomeSlideShell aside={<HomeAsideIntro />}>
      <HomeUserPicker userAOptions={userAOptions} defaultCopyKey={defaultCopyKey} />
    </HomeSlideShell>
  );
}
