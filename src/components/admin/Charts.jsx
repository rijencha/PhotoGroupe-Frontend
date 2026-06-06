import React from "react";
import {
  Area, AreaChart,
  Bar, BarChart,
  CartesianGrid, Cell,
  Legend, Pie, PieChart,
  ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";

// ─── Design tokens ─────────────────────────────────────────────────────────────

const CHART_1   = "#6366f1";
const CHART_2   = "#14b8a6";
const CHART_4   = "#f59e0b";
const BORDER    = "#e2e8f0";
const MUTED     = "#94a3b8";

const tooltipStyle = {
  background: "#ffffff",
  border: `1px solid ${BORDER}`,
  borderRadius: 8,
  fontSize: 12,
  color: "#1e293b",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
};

// ─── Default / fallback datasets ──────────────────────────────────────────────
// Used when the parent hasn't passed real data yet (e.g. still loading).

const DEFAULT_USER_GROWTH = [
  { m: "Jan", users: 0, photographers: 0 },
  { m: "Feb", users: 0, photographers: 0 },
  { m: "Mar", users: 0, photographers: 0 },
  { m: "Apr", users: 0, photographers: 0 },
  { m: "May", users: 0, photographers: 0 },
  { m: "Jun", users: 0, photographers: 0 },
  { m: "Jul", users: 0, photographers: 0 },
];

const DEFAULT_BOOKINGS = [
  { d: "Mon", b: 0 }, { d: "Tue", b: 0 }, { d: "Wed", b: 0 },
  { d: "Thu", b: 0 }, { d: "Fri", b: 0 }, { d: "Sat", b: 0 }, { d: "Sun", b: 0 },
];

const DEFAULT_VERIFICATION = [
  { name: "Verified", value: 0, color: "#10b981" },
  { name: "Pending",  value: 0, color: "#f59e0b" },
  { name: "Rejected", value: 0, color: "#ef4444" },
];

const DEFAULT_CATEGORIES = [
  { c: "Wedding",  n: 0 },
  { c: "Event",    n: 0 },
  { c: "Portrait", n: 0 },
  { c: "Fashion",  n: 0 },
  { c: "Product",  n: 0 },
  { c: "Travel",   n: 0 },
];

// ─── Skeleton overlay ──────────────────────────────────────────────────────────

const Shimmer = () => (
  <div style={{
    position: "absolute", inset: 0,
    background: "linear-gradient(90deg,#f8fafc 25%,#f1f5f9 50%,#f8fafc 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 1.4s infinite",
    borderRadius: 10,
    zIndex: 10,
  }} />
);

// ─── Card wrapper ──────────────────────────────────────────────────────────────

const Card = ({ children, style }) => (
  <div style={{
    background: "#ffffff",
    border: `1px solid ${BORDER}`,
    borderRadius: 16,
    padding: "20px 24px",
    ...style,
  }}>
    {children}
  </div>
);

const CardHeader = ({ title, description }) => (
  <div style={{ marginBottom: 16 }}>
    <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#1e293b" }}>{title}</p>
    {description && (
      <p style={{ margin: "4px 0 0", fontSize: 13, color: MUTED }}>{description}</p>
    )}
  </div>
);

// ─── Charts ────────────────────────────────────────────────────────────────────

/**
 * UserGrowthChart
 *
 * Props:
 *   data     {Array<{ m: string, users: number, photographers: number }>}
 *            Monthly cumulative signups. Passed in from Dashboard after the API call.
 *   loading  {boolean}  Shows skeleton overlay while data is fetching.
 */
export function UserGrowthChart({ data = DEFAULT_USER_GROWTH, loading = false }) {
  return (
    <Card>
      <CardHeader title="User & Photographer Growth" description="Monthly cumulative signups" />
      <div style={{ height: 280, position: "relative" }}>
        {loading && <Shimmer />}
        <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="gu" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor={CHART_1} stopOpacity={0.45} />
                <stop offset="100%" stopColor={CHART_1} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor={CHART_2} stopOpacity={0.45} />
                <stop offset="100%" stopColor={CHART_2} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
            <XAxis dataKey="m"  stroke={MUTED} fontSize={12} tickLine={false} />
            <YAxis              stroke={MUTED} fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="users"         name="Users"         stroke={CHART_1} strokeWidth={2} fill="url(#gu)" />
            <Area type="monotone" dataKey="photographers" name="Photographers" stroke={CHART_2} strokeWidth={2} fill="url(#gp)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

/**
 * BookingTrendChart
 *
 * Props:
 *   data     {Array<{ d: string, b: number }>}
 *            Daily booking counts for the current week.
 *   loading  {boolean}
 */
export function BookingTrendChart({ data = DEFAULT_BOOKINGS, loading = false }) {
  return (
    <Card>
      <CardHeader title="Booking Trend" description="Bookings created this week" />
      <div style={{ height: 280, position: "relative" }}>
        {loading && <Shimmer />}
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
            <XAxis dataKey="d" stroke={MUTED} fontSize={12} tickLine={false} />
            <YAxis            stroke={MUTED} fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f1f5f9" }} />
            <Bar dataKey="b" name="Bookings" fill={CHART_1} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

/**
 * VerificationChart
 *
 * Props:
 *   data     {Array<{ name: string, value: number, color: string }>}
 *            Verification status breakdown — derived from stats in Dashboard.
 *   loading  {boolean}
 */
export function VerificationChart({ data = DEFAULT_VERIFICATION, loading = false }) {
  return (
    <Card>
      <CardHeader title="Photographer Verification" description="Current status breakdown" />
      <div style={{ height: 280, position: "relative" }}>
        {loading && <Shimmer />}
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
            >
              {data.map((e) => (
                <Cell key={e.name} fill={e.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

/**
 * CategoriesChart
 *
 * Props:
 *   data     {Array<{ c: string, n: number }>}
 *            Bookings by category.  Your API doesn't expose this directly, so
 *            the Dashboard falls back to the static list — swap in a real
 *            endpoint later without touching this component.
 *   loading  {boolean}
 */
export function CategoriesChart({ data = DEFAULT_CATEGORIES, loading = false }) {
  return (
    <Card>
      <CardHeader title="Most Active Categories" description="Bookings by category this month" />
      <div style={{ height: 280, position: "relative" }}>
        {loading && <Shimmer />}
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
            <XAxis type="number"   stroke={MUTED} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="c" stroke={MUTED} fontSize={12} width={80} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f1f5f9" }} />
            <Bar dataKey="n" name="Bookings" fill={CHART_4} radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

// ─── Default export: all four in a grid ────────────────────────────────────────

export default function Charts({ userGrowth, bookings, verification, categories, loading }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
      gap: 20,
      padding: "24px 0",
    }}>
      <UserGrowthChart   data={userGrowth}    loading={loading} />
      <BookingTrendChart data={bookings}      loading={loading} />
      <VerificationChart data={verification}  loading={loading} />
      <CategoriesChart   data={categories}    loading={loading} />
    </div>
  );
}