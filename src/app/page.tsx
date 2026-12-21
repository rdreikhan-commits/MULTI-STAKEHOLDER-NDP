import { AppShell } from "@/components/AppShell";

export default function HomePage() {
  const demoMode = process.env.DEMO_MODE === "true";
  return <AppShell demoMode={demoMode} />;
}
