import { getCurrentUser } from "@/lib/session";
import { LoginPicker } from "@/components/LoginPicker";
import { TopBar } from "@/components/TopBar";
import { Dashboard } from "@/components/Dashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) return <LoginPicker />;
  return (
    <>
      <TopBar user={user} />
      <Dashboard />
    </>
  );
}
