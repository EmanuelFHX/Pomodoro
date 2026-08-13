import PomodoroApp from "./PomodoroApp";

type View = "timer" | "stats" | "history" | "goals" | "settings";

const searchToView: Record<string, View> = {
  timer: "timer",
  stats: "stats",
  statistics: "stats",
  history: "history",
  goals: "goals",
  settings: "settings",
};

export default async function Home({
  searchParams,
}: {
  searchParams?: Promise<{ view?: string }>;
}) {
  const params = await searchParams;
  const initialView = searchToView[params?.view ?? "timer"] ?? "timer";

  return <PomodoroApp initialView={initialView} />;
}
