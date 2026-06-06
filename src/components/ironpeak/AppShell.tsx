import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Dumbbell,
  Apple,
  Droplets,
  Ruler,
  Target,
  TrendingUp,
  Trophy,
  Calculator,
  User,
  Settings as SettingsIcon,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewKey =
  | "dashboard"
  | "workouts"
  | "nutrition"
  | "water"
  | "measurements"
  | "goals"
  | "analytics"
  | "achievements"
  | "bmi"
  | "profile"
  | "settings";

const NAV: { key: ViewKey; label: string; icon: typeof Dumbbell }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "workouts", label: "Workouts", icon: Dumbbell },
  { key: "nutrition", label: "Nutrition", icon: Apple },
  { key: "water", label: "Water", icon: Droplets },
  { key: "measurements", label: "Measurements", icon: Ruler },
  { key: "goals", label: "Goals", icon: Target },
  { key: "analytics", label: "Analytics", icon: TrendingUp },
  { key: "achievements", label: "Achievements", icon: Trophy },
  { key: "bmi", label: "BMI", icon: Calculator },
  { key: "profile", label: "Profile", icon: User },
  { key: "settings", label: "Settings", icon: SettingsIcon },
];

export function AppShell({
  view,
  setView,
  children,
}: {
  view: ViewKey;
  setView: (v: ViewKey) => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 w-64 bg-card border-r border-border flex flex-col transition-transform",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="h-16 flex items-center gap-2 px-5 border-b border-border">
          <div className="size-9 rounded-lg bg-primary flex items-center justify-center">
            <Dumbbell className="size-5 text-primary-foreground" />
          </div>
          <div>
            <div className="font-display text-lg leading-none">
              IronPeak<span className="text-primary">.</span>
            </div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              Forge your journey
            </div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = view === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setView(item.key);
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border text-xs text-muted-foreground">
          v1.0 · Local-first
        </div>
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border flex items-center px-4 lg:px-8 gap-3 sticky top-0 bg-background/80 backdrop-blur z-20">
          <button
            onClick={() => setOpen((o) => !o)}
            className="lg:hidden p-2 rounded-md hover:bg-secondary"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <div className="font-display text-sm uppercase tracking-wider text-muted-foreground">
            {NAV.find((n) => n.key === view)?.label}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:block text-xs text-muted-foreground">
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="text-3xl lg:text-4xl font-display">{title}</h1>
        {subtitle && (
          <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: typeof Dumbbell;
}) {
  return (
    <div className="rounded-xl bg-card border border-border p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        {Icon && <Icon className="size-4 text-primary" />}
      </div>
      <div className="mt-2 text-3xl font-display">{value}</div>
      {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl bg-card border border-border p-5 lg:p-6",
        className
      )}
    >
      {(title || action) && (
        <div className="flex items-start justify-between mb-4 gap-3">
          <div>
            {title && <h3 className="text-lg font-display">{title}</h3>}
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
