import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const TOOLTIP_STYLE = {
  backgroundColor: '#121B2E',
  border: '1px solid #1E2B45',
  borderRadius: '12px',
  color: '#EAF0FA',
  fontSize: '12px',
  boxShadow: '0 12px 30px -10px rgba(15, 23, 42, 0.4)',
};

function GrowthTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-[168px] rounded-xl border border-[#E6ECF5] bg-white/95 p-3 shadow-card-hover backdrop-blur-md dark:border-[#1E2B45] dark:bg-[#121B2E]/95">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#52627A] dark:text-[#94A3B8]">
        {label} 2026
      </p>
      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-2 font-medium text-[#52627A] dark:text-[#CBD5E1]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-bold tabular-nums text-[#0F172A] dark:text-white">
              {entry.dataKey === 'revenueLakhs' ? `₹${entry.value}L` : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MarketplaceGrowthChart({ data }) {
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const gridStroke = isDark ? '#1E2B45' : '#EEF2F8';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="h-[250px] w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="bentoIndigoGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B5BDB" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#3B5BDB" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="bentoSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="bentoEmeraldGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: axisColor }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: axisColor }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<GrowthTooltip />} />
          <Area
            type="monotone"
            dataKey="bookings"
            name="Bookings"
            stroke="#3B5BDB"
            strokeWidth={2.5}
            fill="url(#bentoIndigoGrad)"
            activeDot={{ r: 5, strokeWidth: 2, stroke: '#FFFFFF' }}
            animationDuration={700}
          />
          <Area
            type="monotone"
            dataKey="revenueLakhs"
            name="Revenue"
            stroke="#10B981"
            strokeWidth={2.25}
            fill="url(#bentoEmeraldGrad)"
            activeDot={{ r: 5, strokeWidth: 2, stroke: '#FFFFFF' }}
            animationDuration={750}
          />
          <Area
            type="monotone"
            dataKey="vendors"
            name="Partners"
            stroke="#0EA5E9"
            strokeWidth={2}
            fill="url(#bentoSkyGrad)"
            activeDot={{ r: 4, strokeWidth: 2, stroke: '#FFFFFF' }}
            animationDuration={800}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RevenueChart({ data }) {
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const gridStroke = isDark ? '#1E2B45' : '#EEF2F8';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="h-60 w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="bentoRevenueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B5BDB" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#3B5BDB" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Area
            type="monotone"
            dataKey="revenueLakhs"
            name="Revenue (₹ Lakhs)"
            stroke="#3B5BDB"
            strokeWidth={2.5}
            fill="url(#bentoRevenueArea)"
            animationDuration={750}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BookingActivityChart({ data }) {
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const gridStroke = isDark ? '#1E2B45' : '#EEF2F8';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="h-60 w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Bar
            dataKey="bookings"
            name="Trek Bookings"
            fill="#3B5BDB"
            radius={[6, 6, 0, 0]}
            animationDuration={750}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function VendorGrowthChart({ data }) {
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const gridStroke = isDark ? '#1E2B45' : '#EEF2F8';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="h-56 w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Line
            type="monotone"
            dataKey="vendors"
            name="Onboarded Vendors"
            stroke="#10B981"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: '#10B981' }}
            activeDot={{ r: 5 }}
            animationDuration={750}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export const BENTO_STATUS_COLORS = {
  Active: '#3B5BDB',
  Waiting: '#D97706',
  Suspended: '#DC2626',
  Banned: '#64748B',
};

export function VendorStatusPieChart({ data, activeRate = 0 }) {
  return (
    <div className="relative h-48 w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart accessibilityLayer={false}>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={54}
            outerRadius={78}
            paddingAngle={3}
            cornerRadius={4}
            animationDuration={700}
            rootTabIndex={-1}
          >
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={BENTO_STATUS_COLORS[entry.name] || entry.color}
                stroke="none"
              />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-bold tabular-nums text-[#0F172A] dark:text-white">
          {activeRate}%
        </span>
        <span className="text-[11px] font-medium text-[#52627A] dark:text-[#94A3B8]">
          Active SLA
        </span>
      </div>
    </div>
  );
}
