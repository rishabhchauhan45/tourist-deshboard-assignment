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
  backgroundColor: '#0B1220',
  border: '1px solid #328BCB',
  borderRadius: '10px',
  color: '#EAF5FC',
  fontSize: '12px',
  boxShadow: '0 10px 25px rgba(11, 18, 32, 0.35)',
};

export function RevenueChart({ data }) {
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const gridStroke = isDark ? '#1F496B' : '#DCEAF4';
  const axisColor = isDark ? '#9EC6E6' : '#52657A';

  return (
    <div className="h-60 w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="skyRevenueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#328BCB" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#328BCB" stopOpacity={0} />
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
            stroke="#328BCB"
            strokeWidth={2.5}
            fill="url(#skyRevenueArea)"
            animationDuration={750}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BookingActivityChart({ data }) {
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const gridStroke = isDark ? '#1F496B' : '#DCEAF4';
  const axisColor = isDark ? '#9EC6E6' : '#52657A';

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
            fill="#17466B"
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
  const gridStroke = isDark ? '#1F496B' : '#DCEAF4';
  const axisColor = isDark ? '#9EC6E6' : '#52657A';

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
            stroke="#249B76"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: '#249B76' }}
            activeDot={{ r: 5 }}
            animationDuration={750}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const SKY_PIE_COLORS = {
  Active: '#249B76',
  Waiting: '#E6A23C',
  Suspended: '#E45C62',
  Banned: '#52657A',
};

export function VendorStatusPieChart({ data }) {
  return (
    <div className="h-52 w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart accessibilityLayer={false}>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={48}
            outerRadius={74}
            paddingAngle={3}
            animationDuration={700}
            rootTabIndex={-1}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={SKY_PIE_COLORS[entry.name] || entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
