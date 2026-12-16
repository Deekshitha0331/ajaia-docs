import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { TopBar } from "@/components/TopBar";
import { DocEditor } from "@/components/DocEditor";

export const dynamic = "force-dynamic";

export default async function DocPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const { id } = await params;
  return (
    <>
      <TopBar user={user} />
      <DocEditor id={id} />
    </>
  );
}
