import { AgentDashboard } from "@/components/AgentDashboard";
import { getAgentStatus } from "@/lib/agent";

export default async function Home() {
  const status = await getAgentStatus();

  return (
    <main className="flex min-h-screen w-full justify-center bg-zinc-50 px-6 py-10 text-zinc-950">
      <div className="w-full max-w-4xl">
        <AgentDashboard initialStatus={status} />
      </div>
    </main>
  );
}
