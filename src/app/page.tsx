import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const demoMode = process.env.DEMO_MODE !== "false";
  return <AppShell demoMode={demoMode} />;
}
