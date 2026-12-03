import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";
import { formatPrice } from "../../data/products";

const PERIOD_OPTIONS = [
  { id: "7d", label: "7 Days" },
  { id: "1m", label: "1 Month" },
  { id: "6m", label: "6 Months" },
  { id: "1y", label: "1 Year" },
  { id: "total", label: "Total" },
];

function toLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toMonthKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function formatAxisValue(value) {
  if (value >= 1000) {
    const scaled = value / 1000;
    return `AED ${Number.isInteger(scaled) ? scaled : scaled.toFixed(1)}k`;
  }
  return `AED ${Math.round(value)}`;
}

function getNiceMax(maxValue) {
  if (maxValue <= 0) return 4000;
  const magnitude = Math.pow(10, Math.floor(Math.log10(maxValue)));
  const normalized = maxValue / magnitude;

  let niceNormalized = 10;
  if (normalized <= 1.2) niceNormalized = 1.2;
  else if (normalized <= 2) niceNormalized = 2;
  else if (normalized <= 4) niceNormalized = 4;
  else if (normalized <= 6) niceNormalized = 6;
  else if (normalized <= 8) niceNormalized = 8;

  return niceNormalized * magnitude;
}

export default function SalesOverviewChart({ orders = [], products = [], users = [] }) {
  const [period, setPeriod] = useState("7d");
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const selectedPeriodIndex = PERIOD_OPTIONS.findIndex((option) => option.id === period);

  const validOrders = useMemo(
    () => orders.filter((order) => order.status !== "Cancelled"),
    [orders]
  );

  const chartData = useMemo(() => {
    const now = new Date();
    const windowEnd = now;
    const buckets = [];
    const bucketMap = new Map();

    if (["6m", "1y", "total"].includes(period)) {
      const dates = validOrders.map((order) => new Date(order.createdAt))
        .filter((date) => !Number.isNaN(date.getTime()));
      const firstDate = dates.length
        ? dates.reduce((first, date) => date < first ? date : first)
        : now;
      const monthCount = period === "6m"
        ? 6
        : period === "1y"
          ? 12
        : Math.max(1, (now.getFullYear() - firstDate.getFullYear()) * 12 + now.getMonth() - firstDate.getMonth() + 1);

      for (let offset = monthCount - 1; offset >= 0; offset -= 1) {
        const date = new Date(windowEnd.getFullYear(), windowEnd.getMonth() - offset, 1);
        const key = toMonthKey(date);
        const entry = {
          key,
          label: date.toLocaleDateString("en-US", { month: "short" }),
          fullLabel: date.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          }),
          sales: 0,
          orderCount: 0,
        };
        buckets.push(entry);
        bucketMap.set(key, entry);
      }

      for (const order of validOrders) {
        const date = new Date(order.createdAt);
        if (Number.isNaN(date.getTime())) continue;
        const entry = bucketMap.get(toMonthKey(date));
        if (entry) {
          entry.sales += Number(order.total || 0);
          entry.orderCount += 1;
        }
      }

      return buckets;
    }

    const days = period === "7d" ? 7 : 30;
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const date = new Date(
        windowEnd.getFullYear(),
        windowEnd.getMonth(),
        windowEnd.getDate() - offset
      );
      const key = toLocalDateKey(date);
      const entry = {
        key,
        label: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        fullLabel: date.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        sales: 0,
        orderCount: 0,
      };
      buckets.push(entry);
      bucketMap.set(key, entry);
    }

    for (const order of validOrders) {
      const date = new Date(order.createdAt);
      if (Number.isNaN(date.getTime())) continue;
      const entry = bucketMap.get(toLocalDateKey(date));
      if (entry) {
        entry.sales += Number(order.total || 0);
        entry.orderCount += 1;
      }
    }

    return buckets;
  }, [validOrders, period]);

  const categoryBreakdown = useMemo(() => {
    const totals = new Map();

    for (const order of validOrders) {
      for (const item of order.products || []) {
        const rawCategory = item.categorySlug || item.category || "other";
        const label =
          rawCategory.charAt(0).toUpperCase() + rawCategory.slice(1);
        const amount =
          Number(item.price || 0) * Number(item.quantity || 1);
        totals.set(label, (totals.get(label) || 0) + amount);
      }
    }

    const entries = Array.from(totals.entries())
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);

    const totalAmount = entries.reduce((sum, item) => sum + item.amount, 0);

    return entries.map((item) => ({
      ...item,
      percentage:
        totalAmount > 0 ? Math.round((item.amount / totalAmount) * 100) : 0,
    }));
  }, [validOrders]);

  const bestSellingProducts = useMemo(() => {
    const totals = new Map();
    for (const order of validOrders) {
      for (const item of order.products || []) {
        const name = item.name || item.product?.name || "Product";
        const key = String(item.productId || item.id || name);
        const current = totals.get(key) || { name, quantity: 0, revenue: 0 };
        const quantity = Number(item.quantity || 1);
        current.quantity += quantity;
        current.revenue += Number(item.price || item.product?.price || 0) * quantity;
        totals.set(key, current);
      }
    }
    return Array.from(totals.values())
      .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
      .slice(0, 5);
  }, [validOrders]);

  const topCustomers = useMemo(() => {
    const customerTotals = new Map();
    for (const order of validOrders) {
      const email = order.customer?.email?.toLowerCase() || "";
      const key = String(order.userId || email || order.customer?.name || order.id);
      const current = customerTotals.get(key) || {
        name: order.customer?.name || "Customer",
        email,
        spend: 0,
        orders: 0,
      };
      current.spend += Number(order.total || 0);
      current.orders += 1;
      customerTotals.set(key, current);
    }
    return Array.from(customerTotals.values())
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);
  }, [validOrders]);

  const recentOrders = useMemo(
    () => [...validOrders]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5),
    [validOrders]
  );

  const periodSales = chartData.reduce((sum, item) => sum + item.sales, 0);
  const periodStart = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (period === "7d") start.setDate(start.getDate() - 6);
    else if (period === "1m") start.setDate(start.getDate() - 29);
    else if (period === "6m") {
      start.setDate(1);
      start.setMonth(start.getMonth() - 5);
    } else if (period === "1y") {
      start.setDate(1);
      start.setMonth(start.getMonth() - 11);
    } else return null;
    return start;
  }, [period]);
  const isInSelectedPeriod = (value) => {
    const date = new Date(value);
    return !Number.isNaN(date.getTime())
      && date <= new Date()
      && (!periodStart || date >= periodStart);
  };
  const periodOrders = validOrders.filter((order) => isInSelectedPeriod(order.createdAt)).length;
  const periodRegisteredUsers = users.filter((user) =>
    isInSelectedPeriod(user.createdAt || user.joinedAt || user.registeredAt)
  ).length;
  const rawMax = Math.max(...chartData.map((item) => item.sales), 0);
  const yMax = getNiceMax(rawMax);

  const svgWidth = Math.max(720, chartData.length * 44);
  const svgHeight = 270;
  const padding = { top: 20, right: 20, bottom: 40, left: 68 };
  const plotWidth = svgWidth - padding.left - padding.right;
  const plotHeight = svgHeight - padding.top - padding.bottom;
  const stepWidth = plotWidth / Math.max(chartData.length, 1);
  const barWidth = Math.min(34, Math.max(14, stepWidth * 0.52));

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: yMax * ratio,
    y: padding.top + plotHeight - plotHeight * ratio,
  }));

  const points = chartData.map((item, index) => {
    const x = padding.left + stepWidth * index + stepWidth / 2;
    const barHeight = (item.sales / yMax) * plotHeight;
    const y = padding.top + plotHeight - barHeight;
    return { ...item, x, y, barHeight };
  });

  const linePath = points
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    )
    .join(" ");

  const activePoint =
    hoveredIndex !== null && points[hoveredIndex]
      ? points[hoveredIndex]
      : null;

  const visibleRange = period === "total"
    ? "All available data"
    : chartData.length
      ? `${chartData[0].fullLabel} — ${chartData[chartData.length - 1].fullLabel}`
      : "";

  const moveWindow = (direction) => {
    const nextIndex = Math.max(0, Math.min(PERIOD_OPTIONS.length - 1, selectedPeriodIndex + direction));
    setPeriod(PERIOD_OPTIONS[nextIndex].id);
    setHoveredIndex(null);
  };

  return (
    <section className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-3">
      {/* Main Sales Graph */}
      <div className="rounded-xl border border-[#E9DED4] bg-[#FEF7F2] p-6 shadow-sm xl:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E9DED4] pb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-[#491225]/10 p-2 text-[#491225]">
                <TrendingUp size={18} />
              </div>

              <h2 className="font-serif text-xl text-[#491225]">
                Sales Overview
              </h2>
            </div>

            <p className="mt-1 text-xs text-[#8B7276]">
              Revenue trend across completed and active orders (excluding cancelled).
            </p>
          </div>

          <div className="w-full sm:w-auto sm:min-w-[300px]">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B7276] sm:text-right">
              Time period
            </p>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E9DED4] bg-white/80 p-2 shadow-sm">
              <button
                type="button"
                onClick={() => moveWindow(-1)}
                disabled={selectedPeriodIndex === 0}
                aria-label="Select previous time range"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E9DED4] text-[#491225] transition hover:bg-[#F5E8D5] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft size={17} />
              </button>

              <div className="min-w-0 flex-1 text-center">
                <select
                  value={period}
                  aria-label="Select time period"
                  onChange={(event) => {
                    setPeriod(event.target.value);
                    setHoveredIndex(null);
                  }}
                  className="max-w-full cursor-pointer appearance-none bg-transparent text-center text-sm font-semibold text-[#491225] outline-none"
                >
                  {PERIOD_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>{option.label}</option>
                  ))}
                </select>
                <p className="mt-0.5 truncate text-[10px] text-[#8B7276]">{visibleRange}</p>
              </div>

              <button
                type="button"
                onClick={() => moveWindow(1)}
                disabled={selectedPeriodIndex === PERIOD_OPTIONS.length - 1}
                aria-label="Select next time range"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E9DED4] text-[#491225] transition hover:bg-[#F5E8D5] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg bg-[#F5E8D5]/55 px-4 py-3">
            <p className="text-xs text-[#8B7276]">Revenue</p>
            <p className="mt-1 text-lg font-semibold text-[#491225]">
              {formatPrice(periodSales)}
            </p>
          </div>

          <div className="rounded-lg bg-[#F5E8D5]/55 px-4 py-3">
            <p className="text-xs text-[#8B7276]">Products in Store</p>
            <p className="mt-1 text-lg font-semibold text-[#491225]">
              {products.length}
            </p>
          </div>

          <div className="rounded-lg bg-[#F5E8D5]/55 px-4 py-3">
            <p className="text-xs text-[#8B7276]">Orders in Period</p>
            <p className="mt-1 text-lg font-semibold text-[#491225]">
              {periodOrders}
            </p>
          </div>

          <div className="rounded-lg bg-[#F5E8D5]/55 px-4 py-3">
            <p className="text-xs text-[#8B7276]">Users Registered in Period</p>
            <p className="mt-1 text-lg font-semibold text-[#491225]">
              {periodRegisteredUsers}
            </p>
          </div>
        </div>

        {/* Interactive Tooltip Readout */}
        <div className="mt-4 flex min-h-8 items-center justify-between text-xs text-[#8B7276]">
          {activePoint ? (
            <div className="flex flex-wrap items-center gap-3 rounded-md bg-[#491225] px-3 py-1.5 text-[#FEF7F2]">
              <span className="font-medium">{activePoint.fullLabel}</span>
              <span>•</span>
              <span className="font-semibold">
                {formatPrice(activePoint.sales)}
              </span>
              <span>•</span>
              <span>
                {activePoint.orderCount}{" "}
                {activePoint.orderCount === 1 ? "order" : "orders"}
              </span>
            </div>
          ) : (
            <span>Hover or tap a bar to inspect daily/monthly sales.</span>
          )}
        </div>

        {/* SVG Chart */}
        <div className="relative mt-2 w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="h-64 min-w-[520px]"
            style={{ width: `${svgWidth}px`, maxWidth: "none" }}
            role="img"
            aria-label="Sales overview chart"
          >
            {/* Horizontal Grid Lines & Y-Axis Labels */}
            {yTicks.map((tick) => (
              <g key={tick.y}>
                <line
                  x1={padding.left}
                  y1={tick.y}
                  x2={svgWidth - padding.right}
                  y2={tick.y}
                  stroke="#E9DED4"
                  strokeDasharray={tick.value === 0 ? undefined : "4 4"}
                />
                <text
                  x={padding.left - 10}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="fill-[#8B7276] text-[11px]"
                >
                  {formatAxisValue(tick.value)}
                </text>
              </g>
            ))}

            {/* Trend Line */}
            {points.length > 1 && (
              <path
                d={linePath}
                fill="none"
                stroke="#A66B7D"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Bars, Points & X-Axis Labels */}
            {points.map((point, index) => {
              const isHovered = hoveredIndex === index;
              const showLabel =
                period === "7d" ||
                (period === "1m" && (index % 5 === 0 || index === points.length - 1)) ||
                period === "6m" ||
                (period === "1y" && (index % 2 === 0 || index === points.length - 1)) ||
                (period === "total" && (index % Math.ceil(points.length / 8) === 0 || index === points.length - 1));

              return (
                <g
                  key={point.key}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() =>
                    setHoveredIndex(isHovered ? null : index)
                  }
                  className="cursor-pointer"
                >
                  {/* Invisible wider hit area */}
                  <rect
                    x={point.x - stepWidth / 2}
                    y={padding.top}
                    width={stepWidth}
                    height={plotHeight + 25}
                    fill="transparent"
                  />

                  {/* Bar */}
                  <rect
                    x={point.x - barWidth / 2}
                    y={point.y}
                    width={barWidth}
                    height={Math.max(point.barHeight, point.sales > 0 ? 4 : 0)}
                    rx="5"
                    fill={isHovered ? "#350B19" : "#491225"}
                    opacity={
                      hoveredIndex === null || isHovered ? 0.92 : 0.45
                    }
                  />

                  {/* Point Marker */}
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={isHovered ? 5 : 3.2}
                    fill={point.sales > 0 ? "#FEF7F2" : "#D8C3C7"}
                    stroke="#491225"
                    strokeWidth="2"
                  />

                  {/* X-Axis Label */}
                  {showLabel && (
                    <text
                      x={point.x}
                      y={svgHeight - 12}
                      textAnchor="middle"
                      className={`text-[11px] ${
                        isHovered
                          ? "fill-[#491225] font-semibold"
                          : "fill-[#8B7276]"
                      }`}
                    >
                      {point.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {rawMax === 0 && (
            <p className="mt-1 text-center text-xs text-[#8B7276]">
              No sales recorded in this period yet.
            </p>
          )}
        </div>
      </div>

      {/* Category Sales Breakdown */}
      <div className="rounded-xl border border-[#E9DED4] bg-[#FEF7F2] p-6 shadow-sm">
        <div className="border-b border-[#E9DED4] pb-5">
          <h2 className="font-serif text-xl text-[#491225]">
            Sales by Category
          </h2>

          <p className="mt-1 text-xs text-[#8B7276]">
            Revenue share across jewellery collections.
          </p>
        </div>

        {categoryBreakdown.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#8B7276]">
            No category sales data available yet.
          </p>
        ) : (
          <div className="mt-6 space-y-5">
            {categoryBreakdown.map((category) => (
              <div key={category.name}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#491225]">
                    {category.name}
                  </span>

                  <span className="text-xs text-[#8B7276]">
                    {formatPrice(category.amount)} ({category.percentage}%)
                  </span>
                </div>

                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#F5E8D5]">
                  <div
                    className="h-full rounded-full bg-[#491225] transition-all duration-300"
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="col-span-full grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-[#E9DED4] bg-[#FEF7F2] p-6 shadow-sm">
          <div className="border-b border-[#E9DED4] pb-4">
            <h2 className="font-serif text-xl text-[#491225]">Best-Selling Products</h2>
            <p className="mt-1 text-xs text-[#8B7276]">Ranked by units sold, excluding cancelled orders.</p>
          </div>
          {bestSellingProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#8B7276]">No product sales recorded yet.</p>
          ) : (
            <ol className="mt-2 divide-y divide-[#E9DED4]">
              {bestSellingProducts.map((product, index) => (
                <li key={`${product.name}-${index}`} className="flex items-center gap-3 py-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5E8D5] text-xs font-semibold text-[#72515A]">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#491225]">{product.name}</p>
                    <p className="mt-1 text-xs text-[#8B7276]">{product.quantity} {product.quantity === 1 ? "unit" : "units"} sold</p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-[#491225]">{formatPrice(product.revenue)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-xl border border-[#E9DED4] bg-[#FEF7F2] p-6 shadow-sm">
          <div className="border-b border-[#E9DED4] pb-4">
            <h2 className="font-serif text-xl text-[#491225]">Top Customers</h2>
            <p className="mt-1 text-xs text-[#8B7276]">Ranked by total spend, excluding cancelled orders.</p>
          </div>
          {topCustomers.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#8B7276]">Customer purchases will appear here.</p>
          ) : (
            <ol className="mt-2 divide-y divide-[#E9DED4]">
              {topCustomers.map((customer, index) => (
                <li key={`${customer.email || customer.name}-${index}`} className="flex items-center gap-3 py-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5E8D5] text-xs font-semibold text-[#72515A]">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#491225]">{customer.name}</p>
                    <p className="mt-1 text-xs text-[#8B7276]">{customer.orders} {customer.orders === 1 ? "order" : "orders"}</p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-[#491225]">{formatPrice(customer.spend)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-xl border border-[#E9DED4] bg-[#FEF7F2] p-6 shadow-sm">
          <div className="border-b border-[#E9DED4] pb-4">
            <h2 className="font-serif text-xl text-[#491225]">Recent Orders</h2>
            <p className="mt-1 text-xs text-[#8B7276]">Newest orders first, excluding cancelled orders.</p>
          </div>
          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#8B7276]">No orders recorded yet.</p>
          ) : (
            <ol className="mt-2 divide-y divide-[#E9DED4]">
              {recentOrders.map((order, index) => (
                <li key={order.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#491225]">{order.customer?.name || "Customer"}</p>
                    <p className="mt-1 text-xs text-[#8B7276]">#{index + 1} · {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "Date unavailable"}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-medium text-[#491225]">{formatPrice(Number(order.total || 0))}</p>
                    <p className="mt-1 text-[10px] text-[#8B7276]">{order.status || "Pending"}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </section>
  );
}
