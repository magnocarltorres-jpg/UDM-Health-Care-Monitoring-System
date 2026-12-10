import { useState } from "react";
import clinicLogo from "../assets/clinic.png";
import {
  Users,
  CalendarDays,
  Activity,
  Search,
  PlusCircle,
  UserRoundPlus,
  ChevronRight,
  Clock3,
  ShieldCheck,
  Stethoscope,
  ArrowUpRight,
  FileText,
  UserRound,
  ClipboardPlus,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import {
  formatClinicDate,
  getClinicDateKey,
  getClinicGreeting,
} from "../utils/dateTime";

function Dashboard({
  user,
  currentPage,
  onNavigate,
  onLogout,
  clinicHistory,
  clinicHistoryLoading,
  clinicHistoryError,
  patients,
  onPatientSelect,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [chartMode, setChartMode] = useState("activity");
  const [chartRange, setChartRange] = useState(7);

  const currentUser = user || {
    name: "Clinic Staff",
    role: "Staff",
    profileImage: null,
  };

  const userRole = String(currentUser.role || "")
    .trim()
    .toLowerCase();

  const isAdmin = ["admin", "administrator"].includes(userRole);

  const query = searchQuery.trim().toLowerCase();

  const patientList = Array.isArray(patients) ? patients : [];
  const history = Array.isArray(clinicHistory) ? clinicHistory : [];

  const filteredPatients = patientList.filter((patient) => {
    if (!query) return false;

    return (
      String(patient.studentNumber || "").toLowerCase().includes(query) ||
      String(patient.patientId || "").toLowerCase().includes(query) ||
      String(patient.name || "").toLowerCase().includes(query)
    );
  });

  const today = getClinicDateKey();

  const todaysVisits = history.filter((record) => {
    if (record.dateKey) return record.dateKey === today;

    return getClinicDateKey(record.date) === today;
  });

  const totalAssessments = history.length;
  const recentActivity = history.slice().reverse().slice(0, 5);

  const formatCurrentDate = () =>
    formatClinicDate(new Date(), {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const handlePatientClick = (patient) => {
    if (!patient || !onPatientSelect) return;

    onPatientSelect(patient);
    setSearchQuery("");
  };

  const stats = [
    {
      title: "Total Patients",
      value: patientList.length,
      description: "Registered patient records",
      icon: Users,
      iconStyle: "bg-green-50 text-green-800",
    },
    {
      title: "Today's Visits",
      value: todaysVisits.length,
      description: "Visits recorded today",
      icon: CalendarDays,
      iconStyle: "bg-blue-50 text-blue-700",

    },
    {
      title: "Assessments",
      value: totalAssessments,
      description: "Recorded assessments",
      icon: Activity,
      iconStyle: "bg-amber-50 text-amber-700",
    },
  ];

  const activityRows = [
    {
      title: "Today's visits",
      value: todaysVisits.length,
      description: "Assessments recorded today",
      color: "bg-green-700",
    },
    {
      title: "Other assessment records",
      value: history.length - todaysVisits.length,
      description: "Not included in today's visit total",
      color: "bg-teal-600",
    },
  ];

  const activityCountsByDate = new Map();
  history.forEach((record) => {
    const dateKey = record.dateKey || getClinicDateKey(record.date);
    if (!dateKey) return;

    activityCountsByDate.set(
      dateKey,
      (activityCountsByDate.get(dateKey) || 0) + 1,
    );
  });

  const activityTrend = Array.from({ length: chartRange }, (_, index) => {
    const date = new Date(`${today}T12:00:00+08:00`);
    date.setUTCDate(date.getUTCDate() - (chartRange - index - 1));
    const dateKey = getClinicDateKey(date);

    return {
      dateKey,
      label: formatClinicDate(dateKey, { month: "short", day: "numeric" }),
      value: activityCountsByDate.get(dateKey) || 0,
    };
  });
  const maxDailyActivity = Math.max(
    1,
    ...activityTrend.map((day) => day.value),
  );
  const hasActivityInRange = activityTrend.some((day) => day.value > 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8f7] font-sans text-gray-800 lg:flex-row">
      <Sidebar
        user={currentUser}
        currentPage={currentPage}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-[76px] shrink-0 items-center justify-between gap-4 border-b border-gray-200/80 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={clinicLogo}
              alt="UDM Clinic Logo"
              className="h-11 w-11 shrink-0 rounded-xl border border-gray-100 object-cover"
            />

            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-green-950 sm:text-lg">
                UDM Health Care Monitoring System
              </h1>

              <p className="mt-1 hidden text-xs text-gray-500 sm:block">
                University clinic management
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900">
                {currentUser.name}
              </p>

              <p className="mt-0.5 text-xs capitalize text-gray-500">
                {currentUser.role || "Clinic Staff"}
              </p>
            </div>

            {currentUser.profileImage ? (
              <img
                src={currentUser.profileImage}
                alt={`${currentUser.name}'s profile`}
                className="h-10 w-10 rounded-full border border-gray-200 object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-900 ring-1 ring-inset ring-green-200">
                {currentUser.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 space-y-8 p-4 sm:p-6 lg:p-10">
          {clinicHistoryLoading && (
            <p role="status" className="text-sm text-slate-600">
              Loading clinic assessment history...
            </p>
          )}
          {clinicHistoryError && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {clinicHistoryError}
            </p>
          )}

          <section className="relative isolate overflow-hidden rounded-[1.75rem] border border-emerald-950/10 bg-[linear-gradient(115deg,#103b2c_0%,#14533b_52%,#1d704e_100%)] px-6 py-7 text-white shadow-[0_24px_60px_-32px_rgba(9,53,36,0.65)] sm:rounded-[2rem] sm:px-8 sm:py-9 lg:px-11 lg:py-10">
            <div className="pointer-events-none absolute -right-24 -top-36 h-96 w-96 rounded-full bg-emerald-300/[0.08] blur-3xl" />
            <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/[0.08]" />
            <div className="pointer-events-none absolute -right-5 -top-12 h-56 w-56 rounded-full border border-white/[0.08]" />
            <div className="pointer-events-none absolute -bottom-32 left-[38%] h-72 w-72 rounded-full bg-emerald-200/[0.05]" />

            <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_290px] lg:gap-10">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-50/90 sm:text-[11px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.75)]" />
                  UDM Health · Clinic dashboard
                </div>

                <h2 className="mt-5 max-w-[20ch] text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.045em] text-white [text-wrap:balance]">
                  {getClinicGreeting()}, {currentUser.name}!
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-emerald-50/80 sm:text-base">
                  Here's today's clinic overview and activity summary.
                </p>

                <p className="mt-6 inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/[0.08] px-3.5 py-2.5 text-xs font-medium text-emerald-50/90 sm:text-sm">
                  <CalendarDays
                    size={17}
                    strokeWidth={1.8}
                    className="shrink-0 text-emerald-200"
                  />
                  {formatCurrentDate()}
                </p>
              </div>

              <div className="flex min-w-0 items-center gap-4 rounded-[1.5rem] border border-white/[0.18] bg-white/[0.09] p-4 shadow-[0_16px_40px_-24px_rgba(0,0,0,0.55)] backdrop-blur-md sm:gap-5 sm:p-5 lg:flex-col lg:gap-4 lg:px-6 lg:py-7 lg:text-center">
                <div className="shrink-0 rounded-full bg-gradient-to-br from-emerald-100/90 to-white/30 p-[3px] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.55)]">
                  {currentUser.profileImage ? (
                    <img
                      src={currentUser.profileImage}
                      alt={currentUser.name}
                      className="h-[4.25rem] w-[4.25rem] rounded-full border-2 border-[#174b37] object-cover sm:h-[4.75rem] sm:w-[4.75rem]"
                    />
                  ) : (
                    <div className="flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-full border-2 border-[#174b37] bg-emerald-950/35 text-2xl font-semibold text-white sm:h-[4.75rem] sm:w-[4.75rem]">
                      {currentUser.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}
                </div>

                <div className="min-w-0 lg:w-full">
                  <p className="truncate text-base font-semibold tracking-[-0.02em] text-white">
                    {currentUser.name}
                  </p>

                  <p className="mt-1 text-sm text-emerald-50/75">
                    {currentUser.role || "Clinic Staff"}
                  </p>

                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/15 bg-emerald-200/[0.12] px-3 py-1.5 text-[10px] font-semibold tracking-wide text-emerald-50 sm:text-[11px]">
                    <ShieldCheck size={14} strokeWidth={2} />
                    Authorized personnel
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-gray-950">
                Find a patient
              </h2>
            </div>

            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                <Search size={19} className="text-gray-400" />
              </div>

              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Enter patient name, Student Number, or Patient ID..."
                aria-label="Search patient records"
                className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-12 pr-4 text-sm text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-green-700 focus:ring-4 focus:ring-green-100"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1.5 text-xs font-semibold text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                >
                  Clear
                </button>
              )}
            </div>

            {query && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/80 px-4 py-3 sm:px-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Search results
                  </p>

                  <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-900">
                    {filteredPatients.length}
                  </span>
                </div>

                {filteredPatients.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {filteredPatients.slice(0, 8).map((patient, index) => (
                      <button
                        key={
                          patient.id ??
                          patient.patientId ??
                          patient.studentNumber ??
                          index
                        }
                        type="button"
                        onClick={() => handlePatientClick(patient)}
                        className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-green-50/60 sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-800">
                            <UserRound size={20} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-gray-900">
                              {patient.name}
                            </p>

                            <p className="mt-1 truncate text-xs text-gray-500">
                              Student No.: {patient.studentNumber || "—"}
                            </p>

                            <p className="mt-1 truncate text-xs text-gray-500">
                              Patient ID: {patient.patientId || "—"}
                            </p>
                          </div>
                        </div>

                        <ChevronRight
                          size={19}
                          className="shrink-0 text-gray-400"
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-5 py-10 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
                      <Search size={22} />
                    </div>

                    <p className="text-sm font-semibold text-gray-800">
                      No patient found
                    </p>

                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      Check the spelling or try a different Student Number
                      or Patient ID.
                    </p>
                  </div>
                )}

                {filteredPatients.length > 8 && (
                  <p className="border-t border-gray-100 bg-gray-50 px-5 py-3 text-xs text-gray-500">
                    Showing the first 8 matches. Refine your search to find
                    a specific patient.
                  </p>
                )}
              </div>
            )}
          </section>

          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-gray-950">
                Clinic overview
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          {stat.title}
                        </p>

                        <p className="mt-3 text-4xl font-bold tracking-tight text-slate-950 tabular-nums">
                          {stat.value}
                        </p>
                      </div>

                      <div className={`rounded-xl p-3 ${stat.iconStyle}`}>
                        <Icon size={23} strokeWidth={1.8} />
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-600" />

                      <p className="text-xs text-gray-500">
                        {stat.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section
            aria-labelledby="clinic-metrics-title"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
          >
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-green-700">
                  Visual report
                </p>

                <h2
                  id="clinic-metrics-title"
                  className="text-xl font-bold text-gray-950"
                >
                  Clinic Metrics Chart
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <span className="inline-flex items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-900">
                  <span className="h-2 w-2 rounded-full bg-green-700" />
                  Current totals
                </span>

                <div
                  role="group"
                  aria-label="Clinic metrics chart view"
                  className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1"
                >
                  {[
                    ["activity", "Activity share"],
                    ["trend", "Daily activity"],
                  ].map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={chartMode === mode}
                      onClick={() => setChartMode(mode)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                        chartMode === mode
                          ? "bg-white text-green-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {chartMode === "activity" ? (
              <div
                aria-label="Share of recorded assessments by date"
                className="space-y-5"
              >
                <p className="text-sm text-slate-600">
                  Daily activity is shown as a share of all recorded
                  assessments, separately from registered patient totals.
                </p>

                {activityRows.map((row) => {
                  const percentage =
                    history.length > 0
                      ? (row.value / history.length) * 100
                      : 0;

                  return (
                    <div
                      key={row.title}
                      title={`${row.value.toLocaleString()} of ${history.length.toLocaleString()} recorded assessments (${percentage.toFixed(1)}%)`}
                      className="rounded-xl border border-slate-100 bg-white p-4 transition hover:border-green-200 hover:bg-green-50/30"
                    >
                      <div className="mb-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800">
                            {row.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {row.description}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-bold text-slate-950 tabular-nums">
                            {row.value.toLocaleString()}
                            <span className="ml-1 font-medium text-slate-500">
                              ({percentage.toFixed(1)}%)
                            </span>
                          </p>
                          <p className="text-xs text-slate-500">
                            of {history.length.toLocaleString()} assessments
                          </p>
                        </div>
                      </div>

                      <div
                        role="progressbar"
                        aria-label={`${row.title} share of recorded assessments`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Number(percentage.toFixed(1))}
                        className="h-3 overflow-hidden rounded-full bg-slate-100"
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${row.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}

                {history.length === 0 && (
                  <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    No assessments have been recorded yet.
                  </p>
                )}
              </div>
            ) : (
              <div>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-sm text-slate-600">
                    Recorded assessments by day
                  </p>
                  <div
                    role="group"
                    aria-label="Daily activity date range"
                    className="inline-flex w-fit rounded-lg border border-slate-200 bg-slate-50 p-1"
                  >
                    {[7, 30].map((days) => (
                      <button
                        key={days}
                        type="button"
                        aria-pressed={chartRange === days}
                        onClick={() => setChartRange(days)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                          chartRange === days
                            ? "bg-white text-green-900 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {days} days
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 overflow-x-auto pb-2">
                  <div
                    role="img"
                    aria-label={`Daily assessment counts over the last ${chartRange} days`}
                    className={`grid h-40 gap-2 ${
                      chartRange === 30 ? "min-w-[720px]" : ""
                    }`}
                    style={{
                      gridTemplateColumns: `repeat(${chartRange}, minmax(0, 1fr))`,
                    }}
                  >
                    {activityTrend.map((day) => (
                      <div
                        key={day.dateKey}
                        title={`${day.label}: ${day.value.toLocaleString()} assessments`}
                        className="flex min-w-0 flex-col items-center gap-2"
                      >
                        <span className="text-xs font-semibold tabular-nums text-slate-700">
                          {day.value}
                        </span>
                        <div className="flex min-h-0 w-full flex-1 items-end overflow-hidden rounded-md bg-slate-50 px-1 pb-1">
                          <div
                            className="w-full rounded-sm bg-green-700 transition-all duration-300"
                            style={{
                              height: `${(day.value / maxDailyActivity) * 100}%`,
                              minHeight: day.value > 0 ? "4px" : "0px",
                            }}
                          />
                        </div>
                        <span className="whitespace-nowrap text-[10px] text-slate-500">
                          {chartRange === 30
                            ? day.dateKey.slice(-2)
                            : day.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {!hasActivityInRange && (
                  <p className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    No assessments were recorded in the last {chartRange} days.
                  </p>
                )}
              </div>
            )}
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-gray-950">
                Quick actions
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Access the most frequently used clinic functions.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <button
                type="button"
                onClick={() => onNavigate("patients")}
                className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-800 transition group-hover:bg-green-100">
                  <PlusCircle size={24} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900">
                    New Visit
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Find a patient and begin a visit.
                  </p>
                </div>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-green-800"
                />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("add-patient")}
                className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition group-hover:bg-blue-100">
                  <UserRoundPlus size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900">
                    Add Patient
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Register a new patient record.
                  </p>
                </div>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-green-800"
                />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("assessment")}
                className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 transition group-hover:bg-amber-100">
                  <ClipboardPlus size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900">
                    Assessments
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Record patient measurements and notes.
                  </p>
                </div>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-green-800"
                />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("records")}
                className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700 transition group-hover:bg-violet-100">
                  <FileText size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900">
                    Clinic Records
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Browse recorded clinic activity.
                  </p>
                </div>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-green-800"
                />
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate("admin-panel")}
                  className="group flex items-center gap-4 rounded-2xl border border-green-200 bg-green-50/60 p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-green-50 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900">
                    <ShieldCheck size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-green-950">
                      Admin Panel
                    </p>

                    <p className="mt-1 text-xs leading-5 text-green-800/70">
                      Manage staff accounts and access.
                    </p>
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="shrink-0 text-green-800"
                  />
                </button>
              )}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h2 className="text-lg font-bold text-gray-950">
                  Recent clinic activity
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Recently recorded patient visits and assessments.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate("records")}
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-green-200 hover:bg-green-50 hover:text-green-900"
              >
                View records
                <ChevronRight size={16} />
              </button>
            </div>

            {recentActivity.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center sm:py-16">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
                  <Clock3 size={25} strokeWidth={1.8} />
                </div>

                <h3 className="text-base font-bold text-gray-900">
                  No recent activity
                </h3>

                <button
                  type="button"
                  onClick={() => onNavigate("patients")}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
                >
                  <PlusCircle size={17} />
                  Start a visit
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentActivity.map((record, index) => (
                  <div
                    key={record.id ?? `${record.patientName}-${index}`}
                    className="flex flex-col gap-3 px-5 py-4 transition hover:bg-gray-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-800">
                        <Stethoscope size={21} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-900">
                          {record.patientName ||
                            record.name ||
                            "Patient visit"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Health assessment
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-semibold text-gray-700">
                          {record.date || "Date unavailable"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {record.time || "Time unavailable"}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                        Recorded
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </section>

          <footer className="border-t border-gray-200 py-5 text-center">
            <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} UDM Health Care Monitoring System
            </p>

            <p className="mt-1 text-[11px] text-gray-400">
              University clinic personnel workspace
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;