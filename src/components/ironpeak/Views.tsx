import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Dumbbell,
  Flame,
  Apple,
  Droplet,
  Plus,
  Trash2,
  Trophy,
  Target as TargetIcon,
  CheckCircle2,
  Award,
} from "lucide-react";
import { toast } from "sonner";
import { Panel, PageHeader, StatCard } from "./AppShell";
import { useStore, uid, today, type Workout, type Meal, type Measurement, type Goal } from "@/lib/ironpeak-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

const CHART_COLORS = ["#facc15", "#f59e0b", "#22d3ee", "#4ade80", "#f472b6"];

function last7DatesISO() {
  const arr: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    arr.push(d.toISOString().slice(0, 10));
  }
  return arr;
}

function fmtDay(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { weekday: "short" });
}

/* ============ DASHBOARD ============ */
export function DashboardView({ setView }: { setView: (v: any) => void }) {
  const { data } = useStore();

  const weekDates = last7DatesISO();
  const weeklyActivity = weekDates.map((d) => ({
    day: fmtDay(d),
    calories: data.workouts
      .filter((w) => w.date === d)
      .reduce((s, w) => s + w.calories, 0),
    minutes: data.workouts
      .filter((w) => w.date === d)
      .reduce((s, w) => s + w.duration, 0),
  }));

  const todayMeals = data.meals.filter((m) => m.date === today());
  const macros = todayMeals.reduce(
    (acc, m) => ({
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { protein: 0, carbs: 0, fat: 0 }
  );
  const macroData = [
    { name: "Protein", value: macros.protein || 1 },
    { name: "Carbs", value: macros.carbs || 1 },
    { name: "Fat", value: macros.fat || 1 },
  ];

  const totalCalories = data.workouts.reduce((s, w) => s + w.calories, 0);
  const totalWorkouts = data.workouts.length;
  const todayWater = data.water
    .filter((w) => w.date === today())
    .reduce((s, w) => s + w.ml, 0);

  // 84-day calendar grid
  const calendarDays: { date: string; count: number }[] = [];
  for (let i = 83; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    calendarDays.push({
      date: iso,
      count: data.workouts.filter((w) => w.date === iso).length,
    });
  }
  const heat = (c: number) =>
    c === 0
      ? "bg-secondary"
      : c === 1
      ? "bg-primary/30"
      : c === 2
      ? "bg-primary/60"
      : "bg-primary";

  return (
    <>
      <PageHeader
        title={`Welcome back, ${data.profile.name} 👋`}
        subtitle="Here's your performance at a glance"
        action={
          <Button onClick={() => setView("workouts")}>
            <Plus className="size-4 mr-1" /> Log Workout
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Workouts"
          value={totalWorkouts}
          icon={Dumbbell}
          hint="All time"
        />
        <StatCard
          label="Calories Burned"
          value={totalCalories}
          icon={Flame}
          hint="All sessions"
        />
        <StatCard
          label="Today's Meals"
          value={todayMeals.length}
          icon={Apple}
          hint={`${todayMeals.reduce((s, m) => s + m.calories, 0)} kcal`}
        />
        <StatCard
          label="Water Today"
          value={`${todayWater} ml`}
          icon={Droplet}
          hint="Goal 3000 ml"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mb-6">
        <Panel title="Weekly Activity" subtitle="Last 7 days" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={weeklyActivity}>
                <defs>
                  <linearGradient id="cal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#facc15" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#facc15" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="day" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: 8,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="calories"
                  stroke="#facc15"
                  fill="url(#cal)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Macro Breakdown" subtitle="Today">
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={macroData}
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {macroData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: 8,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <Panel
          title="Recent Workouts"
          action={
            <button
              onClick={() => setView("workouts")}
              className="text-xs text-primary hover:underline"
            >
              View all
            </button>
          }
          className="lg:col-span-2"
        >
          {data.workouts.length === 0 ? (
            <div className="text-sm text-muted-foreground py-8 text-center">
              No workouts yet. Log your first one!
            </div>
          ) : (
            <div className="divide-y divide-border">
              {data.workouts
                .slice(-5)
                .reverse()
                .map((w) => (
                  <div
                    key={w.id}
                    className="py-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium">{w.exercise}</div>
                      <div className="text-xs text-muted-foreground">
                        {w.category} · {w.sets}×{w.reps} · {w.weight}kg
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-display text-primary">
                        {w.calories} kcal
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {w.date}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </Panel>

        <Panel title="Activity Calendar" subtitle="Last 84 days">
          <div className="grid grid-cols-12 gap-1">
            {calendarDays.map((d) => (
              <div
                key={d.date}
                title={`${d.date}: ${d.count} workouts`}
                className={`aspect-square rounded-sm ${heat(d.count)}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
            <span>Less</span>
            <div className="size-3 rounded-sm bg-secondary" />
            <div className="size-3 rounded-sm bg-primary/30" />
            <div className="size-3 rounded-sm bg-primary/60" />
            <div className="size-3 rounded-sm bg-primary" />
            <span>More</span>
          </div>
        </Panel>
      </div>
    </>
  );
}

/* ============ WORKOUTS ============ */
const CATEGORIES = ["Strength", "Cardio", "HIIT", "Yoga", "CrossFit", "Other"];

export function WorkoutsView() {
  const { data, update } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<Workout>>({
    exercise: "",
    category: "Strength",
    sets: 3,
    reps: 10,
    weight: 20,
    duration: 30,
    calories: 200,
    date: today(),
  });

  const submit = () => {
    if (!form.exercise) return toast.error("Exercise name required");
    const w: Workout = {
      id: uid(),
      exercise: form.exercise!,
      category: form.category || "Other",
      sets: Number(form.sets) || 0,
      reps: Number(form.reps) || 0,
      weight: Number(form.weight) || 0,
      duration: Number(form.duration) || 0,
      calories: Number(form.calories) || 0,
      date: form.date || today(),
    };
    update((d) => ({ ...d, workouts: [...d.workouts, w] }));
    toast.success("Workout logged");
    setOpen(false);
    setForm({ ...form, exercise: "" });
  };

  const remove = (id: string) =>
    update((d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== id) }));

  return (
    <>
      <PageHeader
        title="Workouts"
        subtitle="Log, edit and crush your sessions"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="size-4 mr-1" /> New Workout
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Log a Workout</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label>Exercise</Label>
                  <Input
                    value={form.exercise}
                    onChange={(e) =>
                      setForm({ ...form, exercise: e.target.value })
                    }
                    placeholder="Bench Press"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) => setForm({ ...form, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Sets</Label>
                  <Input
                    type="number"
                    value={form.sets}
                    onChange={(e) =>
                      setForm({ ...form, sets: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Reps</Label>
                  <Input
                    type="number"
                    value={form.reps}
                    onChange={(e) =>
                      setForm({ ...form, reps: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Weight (kg)</Label>
                  <Input
                    type="number"
                    value={form.weight}
                    onChange={(e) =>
                      setForm({ ...form, weight: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Duration (min)</Label>
                  <Input
                    type="number"
                    value={form.duration}
                    onChange={(e) =>
                      setForm({ ...form, duration: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="col-span-2">
                  <Label>Calories burned</Label>
                  <Input
                    type="number"
                    value={form.calories}
                    onChange={(e) =>
                      setForm({ ...form, calories: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={submit}>Save Workout</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <Panel title="All Workouts">
        {data.workouts.length === 0 ? (
          <div className="text-sm text-muted-foreground py-12 text-center">
            No workouts yet — add your first session.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-muted-foreground border-b border-border">
                <tr>
                  <th className="text-left py-2 px-2">Exercise</th>
                  <th className="text-left py-2 px-2">Category</th>
                  <th className="text-left py-2 px-2">Sets</th>
                  <th className="text-left py-2 px-2">Reps</th>
                  <th className="text-left py-2 px-2">Weight</th>
                  <th className="text-left py-2 px-2">Duration</th>
                  <th className="text-left py-2 px-2">Calories</th>
                  <th className="text-left py-2 px-2">Date</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[...data.workouts].reverse().map((w) => (
                  <tr key={w.id} className="hover:bg-secondary/30">
                    <td className="py-2 px-2 font-medium">{w.exercise}</td>
                    <td className="py-2 px-2 text-muted-foreground">{w.category}</td>
                    <td className="py-2 px-2">{w.sets}</td>
                    <td className="py-2 px-2">{w.reps}</td>
                    <td className="py-2 px-2">{w.weight} kg</td>
                    <td className="py-2 px-2">{w.duration} min</td>
                    <td className="py-2 px-2 text-primary">{w.calories}</td>
                    <td className="py-2 px-2 text-muted-foreground">{w.date}</td>
                    <td className="py-2 px-2">
                      <button
                        onClick={() => remove(w.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}

/* ============ NUTRITION ============ */
export function NutritionView() {
  const { data, update } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<Meal>>({
    name: "",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    date: today(),
  });

  const todayMeals = data.meals.filter((m) => m.date === today());
  const macros = todayMeals.reduce(
    (a, m) => ({
      cal: a.cal + m.calories,
      p: a.p + m.protein,
      c: a.c + m.carbs,
      f: a.f + m.fat,
    }),
    { cal: 0, p: 0, c: 0, f: 0 }
  );

  const submit = () => {
    if (!form.name) return toast.error("Meal name required");
    const m: Meal = {
      id: uid(),
      name: form.name!,
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
      date: form.date || today(),
    };
    update((d) => ({ ...d, meals: [...d.meals, m] }));
    toast.success("Meal added");
    setOpen(false);
    setForm({ ...form, name: "" });
  };

  const remove = (id: string) =>
    update((d) => ({ ...d, meals: d.meals.filter((m) => m.id !== id) }));

  return (
    <>
      <PageHeader
        title="Nutrition"
        subtitle="Track meals and macronutrients"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="size-4 mr-1" /> Add Meal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add a Meal</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label>Name</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Grilled chicken bowl"
                  />
                </div>
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Calories</Label>
                  <Input
                    type="number"
                    value={form.calories}
                    onChange={(e) =>
                      setForm({ ...form, calories: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Protein (g)</Label>
                  <Input
                    type="number"
                    value={form.protein}
                    onChange={(e) =>
                      setForm({ ...form, protein: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Carbs (g)</Label>
                  <Input
                    type="number"
                    value={form.carbs}
                    onChange={(e) =>
                      setForm({ ...form, carbs: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="col-span-2">
                  <Label>Fat (g)</Label>
                  <Input
                    type="number"
                    value={form.fat}
                    onChange={(e) =>
                      setForm({ ...form, fat: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={submit}>Save Meal</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid lg:grid-cols-3 gap-5">
        <Panel title="Today's Meals" className="lg:col-span-2">
          {todayMeals.length === 0 ? (
            <div className="text-sm text-muted-foreground py-8 text-center">
              No meals logged today.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {todayMeals.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{m.name}</div>
                    <div className="text-xs text-muted-foreground">
                      P {m.protein}g · C {m.carbs}g · F {m.fat}g
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-primary font-display">{m.calories} kcal</div>
                    <button onClick={() => remove(m.id)}>
                      <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Macros Today">
          <div className="space-y-4">
            <StatBar label="Calories" value={macros.cal} max={2500} unit="kcal" />
            <StatBar label="Protein" value={macros.p} max={150} unit="g" />
            <StatBar label="Carbs" value={macros.c} max={300} unit="g" />
            <StatBar label="Fat" value={macros.f} max={80} unit="g" />
          </div>
        </Panel>
      </div>
    </>
  );
}

function StatBar({
  label,
  value,
  max,
  unit,
}: {
  label: string;
  value: number;
  max: number;
  unit: string;
}) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="text-muted-foreground">
          {value} / {max} {unit}
        </span>
      </div>
      <Progress value={pct} />
    </div>
  );
}

/* ============ WATER ============ */
export function WaterView() {
  const { data, update } = useStore();
  const GOAL = 3000;
  const todayTotal = data.water
    .filter((w) => w.date === today())
    .reduce((s, w) => s + w.ml, 0);
  const pct = Math.min(100, (todayTotal / GOAL) * 100);

  const add = (ml: number) =>
    update((d) => ({ ...d, water: [...d.water, { date: today(), ml }] }));
  const reset = () =>
    update((d) => ({ ...d, water: d.water.filter((w) => w.date !== today()) }));

  const week = last7DatesISO().map((d) => ({
    day: fmtDay(d),
    ml: data.water.filter((w) => w.date === d).reduce((s, w) => s + w.ml, 0),
  }));

  return (
    <>
      <PageHeader
        title="Water Tracker"
        subtitle={`Daily goal: ${GOAL / 1000} Liters`}
      />
      <div className="grid lg:grid-cols-2 gap-5">
        <Panel>
          <div className="flex flex-col items-center text-center py-6">
            <div className="relative size-48 rounded-full border-8 border-secondary flex items-center justify-center mb-6">
              <div
                className="absolute inset-0 rounded-full border-8 border-primary"
                style={{
                  clipPath: `inset(${100 - pct}% 0 0 0)`,
                  transition: "clip-path .3s",
                }}
              />
              <div className="relative">
                <div className="text-4xl font-display text-primary">
                  {pct.toFixed(0)}%
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {todayTotal} / {GOAL} ml
                </div>
              </div>
            </div>
            <div className="text-sm text-muted-foreground mb-4">
              {Math.max(0, GOAL - todayTotal)} ml left
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              <Button variant="secondary" onClick={() => add(250)}>
                + 250 ml
              </Button>
              <Button variant="secondary" onClick={() => add(500)}>
                + 500 ml
              </Button>
              <Button variant="secondary" onClick={() => add(750)}>
                + 750 ml
              </Button>
              <Button variant="outline" onClick={reset}>
                Reset
              </Button>
            </div>
          </div>
        </Panel>

        <Panel title="Hydration This Week">
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={week}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="day" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="ml" fill="#facc15" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </>
  );
}

/* ============ MEASUREMENTS ============ */
export function MeasurementsView() {
  const { data, update } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<Measurement>>({
    date: today(),
    weight: 75,
    chest: 100,
    waist: 80,
    hips: 95,
    biceps: 35,
    thighs: 55,
    bodyFat: 18,
  });

  const submit = () => {
    const m: Measurement = {
      id: uid(),
      date: form.date || today(),
      weight: Number(form.weight) || 0,
      chest: Number(form.chest) || 0,
      waist: Number(form.waist) || 0,
      hips: Number(form.hips) || 0,
      biceps: Number(form.biceps) || 0,
      thighs: Number(form.thighs) || 0,
      bodyFat: Number(form.bodyFat) || 0,
    };
    update((d) => ({ ...d, measurements: [...d.measurements, m] }));
    toast.success("Entry added");
    setOpen(false);
  };

  const remove = (id: string) =>
    update((d) => ({
      ...d,
      measurements: d.measurements.filter((m) => m.id !== id),
    }));

  const sorted = [...data.measurements].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <>
      <PageHeader
        title="Body Measurements"
        subtitle="Track changes over time"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="size-4 mr-1" /> Add Entry
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Measurement</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["date", "Date", "date"],
                  ["weight", "Weight (kg)", "number"],
                  ["chest", "Chest (cm)", "number"],
                  ["waist", "Waist (cm)", "number"],
                  ["hips", "Hips (cm)", "number"],
                  ["biceps", "Biceps (cm)", "number"],
                  ["thighs", "Thighs (cm)", "number"],
                  ["bodyFat", "Body Fat %", "number"],
                ].map(([key, label, type]) => (
                  <div key={key}>
                    <Label>{label}</Label>
                    <Input
                      type={type}
                      value={(form as any)[key]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [key]:
                            type === "number"
                              ? Number(e.target.value)
                              : e.target.value,
                        })
                      }
                    />
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button onClick={submit}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        <Panel title="Weight Trend">
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={sorted}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: 8,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#facc15"
                  strokeWidth={2}
                  dot={{ fill: "#facc15", r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Body Fat %">
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={sorted}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: 8,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="bodyFat"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  dot={{ fill: "#22d3ee", r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel title="Measurement History">
        {data.measurements.length === 0 ? (
          <div className="text-sm text-muted-foreground py-12 text-center">
            No measurements logged yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-muted-foreground border-b border-border">
                <tr>
                  {["Date", "Weight", "Chest", "Waist", "Hips", "Biceps", "Thighs", "Body Fat %", ""].map(
                    (h) => (
                      <th key={h} className="text-left py-2 px-2">
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[...data.measurements].reverse().map((m) => (
                  <tr key={m.id} className="hover:bg-secondary/30">
                    <td className="py-2 px-2 text-muted-foreground">{m.date}</td>
                    <td className="py-2 px-2">{m.weight} kg</td>
                    <td className="py-2 px-2">{m.chest}</td>
                    <td className="py-2 px-2">{m.waist}</td>
                    <td className="py-2 px-2">{m.hips}</td>
                    <td className="py-2 px-2">{m.biceps}</td>
                    <td className="py-2 px-2">{m.thighs}</td>
                    <td className="py-2 px-2 text-primary">{m.bodyFat}%</td>
                    <td className="py-2 px-2">
                      <button onClick={() => remove(m.id)}>
                        <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}

/* ============ GOALS ============ */
export function GoalsView() {
  const { data, update } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<Goal>>({
    title: "",
    target: 100,
    current: 0,
    unit: "kg",
    deadline: today(),
  });

  const submit = () => {
    if (!form.title) return toast.error("Title required");
    const g: Goal = {
      id: uid(),
      title: form.title!,
      target: Number(form.target) || 0,
      current: Number(form.current) || 0,
      unit: form.unit || "",
      deadline: form.deadline || today(),
    };
    update((d) => ({ ...d, goals: [...d.goals, g] }));
    setOpen(false);
    toast.success("Goal created");
  };

  const updateProgress = (id: string, delta: number) =>
    update((d) => ({
      ...d,
      goals: d.goals.map((g) =>
        g.id === id ? { ...g, current: Math.max(0, g.current + delta) } : g
      ),
    }));

  const remove = (id: string) =>
    update((d) => ({ ...d, goals: d.goals.filter((g) => g.id !== id) }));

  return (
    <>
      <PageHeader
        title="Fitness Goals"
        subtitle="Set targets, hit milestones"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="size-4 mr-1" /> New Goal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Goal</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label>Title</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Bench press 100kg"
                  />
                </div>
                <div>
                  <Label>Target</Label>
                  <Input
                    type="number"
                    value={form.target}
                    onChange={(e) =>
                      setForm({ ...form, target: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Current</Label>
                  <Input
                    type="number"
                    value={form.current}
                    onChange={(e) =>
                      setForm({ ...form, current: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Unit</Label>
                  <Input
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Deadline</Label>
                  <Input
                    type="date"
                    value={form.deadline}
                    onChange={(e) =>
                      setForm({ ...form, deadline: e.target.value })
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={submit}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {data.goals.length === 0 ? (
        <Panel>
          <div className="text-center py-12 text-muted-foreground">
            <TargetIcon className="size-10 mx-auto mb-3 text-primary" />
            No goals yet. Set one and start crushing it.
          </div>
        </Panel>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {data.goals.map((g) => {
            const pct = Math.min(100, (g.current / g.target) * 100);
            const done = g.current >= g.target;
            return (
              <div
                key={g.id}
                className="rounded-xl bg-card border border-border p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-display flex items-center gap-2">
                      {done && <CheckCircle2 className="size-5 text-primary" />}
                      {g.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Due {g.deadline}
                    </p>
                  </div>
                  <button onClick={() => remove(g.id)}>
                    <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">
                      {g.current} / {g.target} {g.unit}
                    </span>
                    <span className="text-primary">{pct.toFixed(0)}%</span>
                  </div>
                  <Progress value={pct} />
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => updateProgress(g.id, -1)}
                  >
                    -1
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => updateProgress(g.id, 1)}
                  >
                    +1
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => updateProgress(g.id, 5)}
                  >
                    +5
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

/* ============ ANALYTICS ============ */
export function AnalyticsView() {
  const { data } = useStore();
  const week = last7DatesISO();

  const workoutFreq = week.map((d) => ({
    day: fmtDay(d),
    workouts: data.workouts.filter((w) => w.date === d).length,
  }));
  const calBurned = week.map((d) => ({
    day: fmtDay(d),
    cal: data.workouts.filter((w) => w.date === d).reduce((s, w) => s + w.calories, 0),
  }));
  const calConsumed = week.map((d) => ({
    day: fmtDay(d),
    cal: data.meals.filter((m) => m.date === d).reduce((s, m) => s + m.calories, 0),
  }));
  const waterWeek = week.map((d) => ({
    day: fmtDay(d),
    ml: data.water.filter((w) => w.date === d).reduce((s, w) => s + w.ml, 0),
  }));
  const weightTrend = [...data.measurements].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const goalProgress = data.goals.map((g) => ({
    name: g.title.slice(0, 12),
    pct: Math.min(100, (g.current / g.target) * 100),
  }));

  const block = (title: string, children: any) => (
    <Panel title={title}>
      <div className="h-56">
        <ResponsiveContainer>{children}</ResponsiveContainer>
      </div>
    </Panel>
  );

  const axis = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
      <Tooltip
        contentStyle={{
          background: "#18181b",
          border: "1px solid #27272a",
          borderRadius: 8,
        }}
      />
    </>
  );

  return (
    <>
      <PageHeader title="Progress Analytics" subtitle="Insights across your journey" />
      <div className="grid lg:grid-cols-2 gap-5">
        {block(
          "Weight Trend",
          <LineChart data={weightTrend}>
            {axis}
            <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
            <YAxis stroke="#71717a" fontSize={11} />
            <Line type="monotone" dataKey="weight" stroke="#facc15" strokeWidth={2} />
          </LineChart>
        )}
        {block(
          "Workout Frequency",
          <BarChart data={workoutFreq}>
            {axis}
            <XAxis dataKey="day" stroke="#71717a" fontSize={11} />
            <YAxis stroke="#71717a" fontSize={11} />
            <Bar dataKey="workouts" fill="#facc15" radius={[6, 6, 0, 0]} />
          </BarChart>
        )}
        {block(
          "Calories Burned",
          <AreaChart data={calBurned}>
            {axis}
            <XAxis dataKey="day" stroke="#71717a" fontSize={11} />
            <YAxis stroke="#71717a" fontSize={11} />
            <Area type="monotone" dataKey="cal" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
          </AreaChart>
        )}
        {block(
          "Calories Consumed",
          <AreaChart data={calConsumed}>
            {axis}
            <XAxis dataKey="day" stroke="#71717a" fontSize={11} />
            <YAxis stroke="#71717a" fontSize={11} />
            <Area type="monotone" dataKey="cal" stroke="#4ade80" fill="#4ade80" fillOpacity={0.3} />
          </AreaChart>
        )}
        {block(
          "Water Intake",
          <BarChart data={waterWeek}>
            {axis}
            <XAxis dataKey="day" stroke="#71717a" fontSize={11} />
            <YAxis stroke="#71717a" fontSize={11} />
            <Bar dataKey="ml" fill="#22d3ee" radius={[6, 6, 0, 0]} />
          </BarChart>
        )}
        {block(
          "Goal Progress",
          <BarChart data={goalProgress} layout="vertical">
            {axis}
            <XAxis type="number" domain={[0, 100]} stroke="#71717a" fontSize={11} />
            <YAxis dataKey="name" type="category" stroke="#71717a" fontSize={11} width={90} />
            <Bar dataKey="pct" fill="#facc15" radius={[0, 6, 6, 0]} />
          </BarChart>
        )}
      </div>
    </>
  );
}

/* ============ ACHIEVEMENTS ============ */
export function AchievementsView() {
  const { data } = useStore();
  const totalWorkouts = data.workouts.length;
  const totalCalories = data.workouts.reduce((s, w) => s + w.calories, 0);
  const totalWater = data.water.reduce((s, w) => s + w.ml, 0);
  const goalsHit = data.goals.filter((g) => g.current >= g.target).length;

  const badges = [
    { name: "First Steps", desc: "Log your first workout", unlocked: totalWorkouts >= 1 },
    { name: "Consistent", desc: "10 workouts logged", unlocked: totalWorkouts >= 10 },
    { name: "Iron Will", desc: "50 workouts logged", unlocked: totalWorkouts >= 50 },
    { name: "Calorie Crusher", desc: "Burn 5,000 kcal", unlocked: totalCalories >= 5000 },
    { name: "Hydrated", desc: "Drink 10L total", unlocked: totalWater >= 10000 },
    { name: "Goal Getter", desc: "Achieve a goal", unlocked: goalsHit >= 1 },
    { name: "Tracker", desc: "Log 5 measurements", unlocked: data.measurements.length >= 5 },
    { name: "Nutritionist", desc: "Log 20 meals", unlocked: data.meals.length >= 20 },
  ];

  return (
    <>
      <PageHeader title="Achievements" subtitle="Unlock badges as you progress" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {badges.map((b) => (
          <div
            key={b.name}
            className={`rounded-xl border p-5 text-center transition ${
              b.unlocked
                ? "bg-primary/10 border-primary/40"
                : "bg-card border-border opacity-50"
            }`}
          >
            <div className="size-14 rounded-full mx-auto flex items-center justify-center mb-3 bg-secondary">
              {b.unlocked ? (
                <Trophy className="size-7 text-primary" />
              ) : (
                <Award className="size-7 text-muted-foreground" />
              )}
            </div>
            <div className="font-display">{b.name}</div>
            <div className="text-xs text-muted-foreground mt-1">{b.desc}</div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ============ BMI ============ */
export function BmiView() {
  const { data } = useStore();
  const [h, setH] = useState(data.profile.height);
  const [w, setW] = useState(data.profile.weight);
  const bmi = useMemo(() => {
    const m = h / 100;
    return m > 0 ? w / (m * m) : 0;
  }, [h, w]);
  const cat =
    bmi === 0
      ? "—"
      : bmi < 18.5
      ? "Underweight"
      : bmi < 25
      ? "Normal"
      : bmi < 30
      ? "Overweight"
      : "Obese";

  return (
    <>
      <PageHeader title="BMI Calculator" subtitle="Body Mass Index reference" />
      <div className="grid lg:grid-cols-2 gap-5">
        <Panel title="Calculate">
          <div className="space-y-4">
            <div>
              <Label>Height (cm)</Label>
              <Input
                type="number"
                value={h}
                onChange={(e) => setH(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>Weight (kg)</Label>
              <Input
                type="number"
                value={w}
                onChange={(e) => setW(Number(e.target.value))}
              />
            </div>
            <div className="rounded-xl bg-secondary p-6 text-center">
              <div className="text-5xl font-display text-primary">
                {bmi.toFixed(1)}
              </div>
              <div className="text-sm text-muted-foreground mt-2">{cat}</div>
            </div>
          </div>
        </Panel>
        <Panel title="BMI Reference">
          <ul className="space-y-3 text-sm">
            <li className="flex justify-between border-b border-border pb-2">
              <span>Underweight</span>
              <span className="text-muted-foreground">&lt; 18.5</span>
            </li>
            <li className="flex justify-between border-b border-border pb-2">
              <span>Normal</span>
              <span className="text-muted-foreground">18.5 – 24.9</span>
            </li>
            <li className="flex justify-between border-b border-border pb-2">
              <span>Overweight</span>
              <span className="text-muted-foreground">25 – 29.9</span>
            </li>
            <li className="flex justify-between">
              <span>Obese</span>
              <span className="text-muted-foreground">≥ 30</span>
            </li>
          </ul>
        </Panel>
      </div>
    </>
  );
}

/* ============ PROFILE ============ */
export function ProfileView() {
  const { data, update } = useStore();
  const [p, setP] = useState(data.profile);

  const save = () => {
    update((d) => ({ ...d, profile: p }));
    toast.success("Profile saved");
  };

  return (
    <>
      <PageHeader title="Profile" subtitle="Personal info & fitness identity" />
      <Panel>
        <div className="flex items-center gap-4 mb-6">
          <div className="size-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display text-2xl">
            {p.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-display text-xl">{p.name}</h3>
            <p className="text-xs text-muted-foreground">Goal: {p.goal}</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Name</Label>
            <Input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
          </div>
          <div>
            <Label>Age</Label>
            <Input
              type="number"
              value={p.age}
              onChange={(e) => setP({ ...p, age: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Gender</Label>
            <Select value={p.gender} onValueChange={(v) => setP({ ...p, gender: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Height (cm)</Label>
            <Input
              type="number"
              value={p.height}
              onChange={(e) => setP({ ...p, height: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Weight (kg)</Label>
            <Input
              type="number"
              value={p.weight}
              onChange={(e) => setP({ ...p, weight: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Fitness Goal</Label>
            <Select value={p.goal} onValueChange={(v) => setP({ ...p, goal: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Weight Loss", "Muscle Gain", "Endurance", "Strength", "General Fitness"].map(
                  (g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-6">
          <Button onClick={save}>Save Profile</Button>
        </div>
      </Panel>
    </>
  );
}

/* ============ SETTINGS ============ */
export function SettingsView() {
  const { data, update } = useStore();

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ironpeak-export.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported");
  };

  const importData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        update(() => parsed);
        toast.success("Data imported");
      } catch {
        toast.error("Invalid file");
      }
    };
    input.click();
  };

  const reset = () => {
    if (!confirm("Reset ALL data? This cannot be undone.")) return;
    localStorage.removeItem("ironpeak-data-v1");
    location.reload();
  };

  const toggleTheme = () => {
    const next = data.theme === "dark" ? "light" : "dark";
    update((d) => ({ ...d, theme: next }));
    document.documentElement.classList.toggle("light", next === "light");
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Personalize your experience" />
      <div className="space-y-5">
        <Panel title="Appearance">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Theme</div>
              <div className="text-xs text-muted-foreground">
                Switch between dark and light
              </div>
            </div>
            <Button variant="secondary" onClick={toggleTheme}>
              {data.theme === "dark" ? "Dark" : "Light"} · Toggle
            </Button>
          </div>
        </Panel>

        <Panel title="Data Management">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Export data</div>
                <div className="text-xs text-muted-foreground">
                  Download all data as JSON
                </div>
              </div>
              <Button variant="secondary" onClick={exportData}>
                Export
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Import data</div>
                <div className="text-xs text-muted-foreground">
                  Restore from a JSON backup
                </div>
              </div>
              <Button variant="secondary" onClick={importData}>
                Import
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-destructive">Reset all data</div>
                <div className="text-xs text-muted-foreground">Cannot be undone</div>
              </div>
              <Button variant="destructive" onClick={reset}>
                Reset
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
