import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { AppShell, type ViewKey } from "@/components/ironpeak/AppShell";
import {
  DashboardView,
  WorkoutsView,
  NutritionView,
  WaterView,
  MeasurementsView,
  GoalsView,
  AnalyticsView,
  AchievementsView,
  BmiView,
  ProfileView,
  SettingsView,
} from "@/components/ironpeak/Views";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "IronPeak — Forge your fitness journey" },
      {
        name: "description",
        content:
          "Track workouts, nutrition, hydration, body measurements, goals and progress in one beautiful dashboard.",
      },
      { property: "og:title", content: "IronPeak — Forge your fitness journey" },
      {
        property: "og:description",
        content: "All-in-one fitness dashboard for serious athletes.",
      },
    ],
  }),
  component: IronPeakApp,
});

function IronPeakApp() {
  const [view, setView] = useState<ViewKey>("dashboard");

  return (
    <>
      <Toaster theme="dark" position="top-right" richColors />
      <AppShell view={view} setView={setView}>
        {view === "dashboard" && <DashboardView setView={setView} />}
        {view === "workouts" && <WorkoutsView />}
        {view === "nutrition" && <NutritionView />}
        {view === "water" && <WaterView />}
        {view === "measurements" && <MeasurementsView />}
        {view === "goals" && <GoalsView />}
        {view === "analytics" && <AnalyticsView />}
        {view === "achievements" && <AchievementsView />}
        {view === "bmi" && <BmiView />}
        {view === "profile" && <ProfileView />}
        {view === "settings" && <SettingsView />}
      </AppShell>
    </>
  );
}
