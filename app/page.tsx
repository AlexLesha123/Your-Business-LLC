"use client";

import React, { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Upload,
  Download,
  DollarSign,
  TrendingDown,
  Wallet,
  Percent,
  Landmark,
  Printer,
  RotateCcw,
  Sparkles,
  Plus,
  Trash2,
  Search,
  Crown,
  Check,
  X,
  Eye,
  AlertTriangle,
  Wand2,
  Repeat,
  Target,
  LayoutDashboard,
  List,
  FileText,
  ShieldCheck,
  Copy,
  Store,
  SlidersHorizontal,
  CreditCard,
  Building2,
  MessageSquare,
} from "lucide-react";

const CATEGORIES = ["Sales", "Marketing", "Software", "Payroll", "Other"] as const;
type Category = (typeof CATEGORIES)[number];
type TabKey = "overview" | "transactions" | "planning" | "recurring";
type PresetKey = "default" | "ecom" | "agency";
type TrendChartType = "bar" | "line" | "area";
type CategoryChartType = "bar" | "donut";
type PaymentMethod = "card" | "ach" | "dm";

type TxRow = {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: Category;
};

type CategoryRule = {
  keyword: string;
  category: Category;
};

type ChartConfig = {
  trendType: TrendChartType;
  categoryType: CategoryChartType;
  showGrid: boolean;
  showNetLine: boolean;
};

const DEFAULT_CHART_CONFIG: ChartConfig = {
  trendType: "bar",
  categoryType: "bar",
  showGrid: true,
  showNetLine: true,
};

const PIE_COLORS = ["#10b981", "#38bdf8", "#f59e0b", "#a78bfa", "#f43f5e"];

const STORAGE_KEY = "smb_report_state_v8";
const CONTACT_HANDLE = "@saruf_dream TG/IG/sarufdream@gmail.com"

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function guessCategory(desc: string, rules: CategoryRule[] = []): Category {
  const s = desc.toLowerCase();
  for (const rule of rules) {
    if (rule.keyword && s.includes(rule.keyword.toLowerCase())) {
      return rule.category;
    }
  }
  if (
    s.includes("stripe") ||
    s.includes("shopify") ||
    s.includes("invoice") ||
    s.includes("payout") ||
    s.includes("square") ||
    s.includes("paypal")
  ) {
    return "Sales";
  }
  if (
    s.includes("aws") ||
    s.includes("vercel") ||
    s.includes("figma") ||
    s.includes("software") ||
    s.includes("supabase") ||
    s.includes("openai") ||
    s.includes("github") ||
    s.includes("slack") ||
    s.includes("notion") ||
    s.includes("adobe") ||
    s.includes("zoom")
  ) {
    return "Software";
  }
  if (
    s.includes("ads") ||
    s.includes("meta") ||
    s.includes("google") ||
    s.includes("facebook") ||
    s.includes("tiktok") ||
    s.includes("linkedin")
  ) {
    return "Marketing";
  }
  if (
    s.includes("payroll") ||
    s.includes("gusto") ||
    s.includes("contractor") ||
    s.includes("upwork") ||
    s.includes("salary")
  ) {
    return "Payroll";
  }
  return "Other";
}

const PRESETS: Record<
  PresetKey,
  {
    label: string;
    companyName: string;
    reportPeriod: string;
    cashInBank: number;
    profitGoal: number;
    rows: TxRow[];
  }
> = {
  default: {
    label: "SMB Default",
    companyName: "Your Business LLC",
    reportPeriod: "Q4 2026",
    cashInBank: 18000,
    profitGoal: 8000,
    rows: [
      { id: "1", date: "2026-10-15", description: "Stripe payout", amount: 3400, category: "Sales" },
      { id: "2", date: "2026-10-20", description: "Google Ads", amount: -520, category: "Marketing" },
      { id: "3", date: "2026-10-25", description: "Vercel & Supabase", amount: -120, category: "Software" },
      { id: "4", date: "2026-11-02", description: "Stripe payout", amount: 3900, category: "Sales" },
      { id: "5", date: "2026-11-05", description: "Figma Pro", amount: -45, category: "Software" },
      { id: "6", date: "2026-11-10", description: "Contractor payroll", amount: -1400, category: "Payroll" },
      { id: "7", date: "2026-11-14", description: "Vercel & Supabase", amount: -120, category: "Software" },
      { id: "8", date: "2026-12-01", description: "Stripe payout", amount: 4200, category: "Sales" },
      { id: "9", date: "2026-12-03", description: "Google Ads", amount: -650, category: "Marketing" },
      { id: "10", date: "2026-12-05", description: "Vercel & Supabase", amount: -120, category: "Software" },
      { id: "11", date: "2026-12-08", description: "Client invoice #104", amount: 2800, category: "Sales" },
      { id: "12", date: "2026-12-12", description: "Contractor payroll", amount: -1500, category: "Payroll" },
      { id: "13", date: "2026-12-15", description: "Google Ads", amount: -650, category: "Marketing" },
      { id: "14", date: "2026-12-16", description: "Figma Pro", amount: -45, category: "Software" },
    ],
  },
  ecom: {
    label: "Shopify / IG Store",
    companyName: "Velvet Goods LLC",
    reportPeriod: "December 2026",
    cashInBank: 24500,
    profitGoal: 12000,
    rows: [
      { id: "e1", date: "2026-12-02", description: "Shopify payout", amount: 6800, category: "Sales" },
      { id: "e2", date: "2026-12-04", description: "TikTok Ads", amount: -1950, category: "Marketing" },
      { id: "e3", date: "2026-12-06", description: "Meta Ads", amount: -1400, category: "Marketing" },
      { id: "e4", date: "2026-12-09", description: "Shopify & apps", amount: -290, category: "Software" },
      { id: "e5", date: "2026-12-14", description: "TikTok Ads", amount: -1950, category: "Marketing" },
      { id: "e6", date: "2026-12-17", description: "Packing contractor", amount: -900, category: "Payroll" },
    ],
  },
  agency: {
    label: "Creative Agency",
    companyName: "Northline Studio LLC",
    reportPeriod: "December 2026",
    cashInBank: 31000,
    profitGoal: 15000,
    rows: [
      { id: "a1", date: "2026-12-01", description: "Client invoice #201", amount: 7500, category: "Sales" },
      { id: "a2", date: "2026-12-03", description: "Client invoice #202", amount: 5200, category: "Sales" },
      { id: "a3", date: "2026-12-07", description: "Gusto payroll", amount: -4800, category: "Payroll" },
      { id: "a4", date: "2026-12-10", description: "Adobe & Figma", amount: -340, category: "Software" },
      { id: "a5", date: "2026-12-13", description: "LinkedIn Ads", amount: -780, category: "Marketing" },
      { id: "a6", date: "2026-12-18", description: "Notion & Slack", amount: -160, category: "Software" },
    ],
  },
};

export default function HomePage() {
  const [rows, setRows] = useState<TxRow[]>(PRESETS.default.rows);
  const [fileName, setFileName] = useState<string>("sample-data.csv");
  const [taxRatePct, setTaxRatePct] = useState<number>(25);
  const [companyName, setCompanyName] = useState<string>(PRESETS.default.companyName);
  const [reportPeriod, setReportPeriod] = useState<string>(PRESETS.default.reportPeriod);
  const [rules, setRules] = useState<CategoryRule[]>([]);
  const [cashInBank, setCashInBank] = useState<number>(PRESETS.default.cashInBank);
  const [profitGoal, setProfitGoal] = useState<number>(PRESETS.default.profitGoal);
  const [cpaNotes, setCpaNotes] = useState<string>(
    "Double-check duplicate Google Ads charge on Dec 15 before filing quarterly estimated taxes."
  );
  const [chartConfig, setChartConfig] = useState<ChartConfig>(DEFAULT_CHART_CONFIG);
  const [selectedMonth, setSelectedMonth] = useState<string>("ALL");

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [showPricing, setShowPricing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [clientMode, setClientMode] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showChartSettings, setShowChartSettings] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");

  const [newDate, setNewDate] = useState("2026-12-19");
  const [newDesc, setNewDesc] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newCategory, setNewCategory] = useState<Category>("Other");

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.rows) && parsed.rows.length > 0) setRows(parsed.rows);
        if (typeof parsed.fileName === "string") setFileName(parsed.fileName);
        if (typeof parsed.taxRatePct === "number") setTaxRatePct(parsed.taxRatePct);
        if (typeof parsed.companyName === "string") setCompanyName(parsed.companyName);
        if (typeof parsed.reportPeriod === "string") setReportPeriod(parsed.reportPeriod);
        if (Array.isArray(parsed.rules)) setRules(parsed.rules);
        if (typeof parsed.cashInBank === "number") setCashInBank(parsed.cashInBank);
        if (typeof parsed.profitGoal === "number") setProfitGoal(parsed.profitGoal);
        if (typeof parsed.cpaNotes === "string") setCpaNotes(parsed.cpaNotes);
        if (parsed.chartConfig && typeof parsed.chartConfig === "object") {
          setChartConfig({ ...DEFAULT_CHART_CONFIG, ...parsed.chartConfig });
        }
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          rows,
          fileName,
          taxRatePct,
          companyName,
          reportPeriod,
          rules,
          cashInBank,
          profitGoal,
          cpaNotes,
          chartConfig,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [rows, fileName, taxRatePct, companyName, reportPeriod, rules, cashInBank, profitGoal, cpaNotes, chartConfig, hydrated]);

  const showToast = (msg: string) => {
    setCopiedNotice(msg);
    setTimeout(() => setCopiedNotice(null), 2400);
  };

  const applyPreset = (key: PresetKey) => {
    const p = PRESETS[key];
    setRows(p.rows);
    setCompanyName(p.companyName);
    setReportPeriod(p.reportPeriod);
    setCashInBank(p.cashInBank);
    setProfitGoal(p.profitGoal);
    setFileName(`${key}-demo.csv`);
    setSelectedMonth("ALL");
    setActiveTab("overview");
    showToast(`Loaded ${p.label} demo`);
  };

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      if (r.date && r.date.length >= 7) set.add(r.date.slice(0, 7));
    }
    return Array.from(set).sort();
  }, [rows]);

  const chartRows = useMemo(() => {
    if (selectedMonth === "ALL") return rows;
    return rows.filter((r) => r.date.startsWith(selectedMonth));
  }, [rows, selectedMonth]);

  const handleFile = (file: File) => {
    setFileName(file.name);
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const parsed: TxRow[] = result.data
          .map((r, idx) => {
            const keys = Object.keys(r);
            const findVal = (candidates: string[]) => {
              const key = keys.find((k) =>
                candidates.some((c) => k.toLowerCase().includes(c))
              );
              return key ? r[key] : "";
            };

            const date = findVal(["date", "posted", "created"]);
            const description =
              findVal(["description", "merchant", "name", "memo", "payee"]) || "Transaction";
            const rawAmount = findVal(["amount", "total", "value"]) || "0";
            const amount = Number(String(rawAmount).replace(/[^0-9.-]+/g, ""));
            const rawCategory = findVal(["category", "type"]) as Category;
            const category = CATEGORIES.includes(rawCategory)
              ? rawCategory
              : guessCategory(description, rules);

            return {
              id: `${Date.now()}-${idx}-${date}`,
              date,
              description,
              amount: Number.isFinite(amount) ? amount : 0,
              category,
            };
          })
          .filter((r) => r.amount !== 0);

        if (parsed.length > 0) {
          setRows(parsed);
          setSelectedMonth("ALL");
          setActiveTab("overview");
          showToast(`Imported ${parsed.length} rows`);
        }
      },
    });
  };

  const handleAddRow = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(newAmount.replace(/[^0-9.-]+/g, ""));
    if (!newDesc.trim() || !Number.isFinite(numeric) || numeric === 0) return;

    const item: TxRow = {
      id: `${Date.now()}`,
      date: newDate || new Date().toISOString().slice(0, 10),
      description: newDesc.trim(),
      amount: numeric,
      category: newCategory,
    };

    setRows((prev) => [item, ...prev]);
    setNewDesc("");
    setNewAmount("");
  };

  const handleDeleteRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleCategoryChange = (id: string, category: Category) => {
    const target = rows.find((r) => r.id === id);
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, category } : row)));

    if (target) {
      const keyword = target.description.trim();
      if (keyword.length >= 3) {
        setRules((prev) => {
          const filtered = prev.filter(
            (r) => r.keyword.toLowerCase() !== keyword.toLowerCase()
          );
          return [{ keyword, category }, ...filtered].slice(0, 15);
        });
      }
    }
  };

  const removeRule = (keyword: string) => {
    setRules((prev) => prev.filter((r) => r.keyword !== keyword));
  };

  const resetDemo = () => {
    applyPreset("default");
    setTaxRatePct(25);
    setRules([]);
    setChartConfig(DEFAULT_CHART_CONFIG);
    setCpaNotes("Double-check duplicate Google Ads charge on Dec 15 before filing quarterly estimated taxes.");
    setSearchQuery("");
    setCategoryFilter("ALL");
    setTypeFilter("ALL");
    setClientMode(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      if (categoryFilter !== "ALL" && r.category !== categoryFilter) return false;
      if (typeFilter === "INCOME" && r.amount < 0) return false;
      if (typeFilter === "EXPENSE" && r.amount >= 0) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !r.description.toLowerCase().includes(q) &&
          !r.category.toLowerCase().includes(q) &&
          !r.date.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [rows, categoryFilter, typeFilter, searchQuery]);

  const summary = useMemo(() => {
    let income = 0;
    let expenses = 0;
    const catMap: Record<string, number> = {};
    const monthMap: Record<string, { month: string; income: number; expenses: number; net: number }> = {};
    const seen = new Map<string, number>();
    const expenseByDesc = new Map<
      string,
      { description: string; count: number; total: number; avg: number; category: Category }
    >();

    for (const r of rows) {
      const monthKey = r.date && r.date.length >= 7 ? r.date.slice(0, 7) : "Other";
      if (!monthMap[monthKey]) {
        monthMap[monthKey] = { month: monthKey, income: 0, expenses: 0, net: 0 };
      }

      if (r.amount >= 0) {
        income += r.amount;
        monthMap[monthKey].income += r.amount;
      } else {
        const abs = Math.abs(r.amount);
        expenses += abs;
        monthMap[monthKey].expenses += abs;

        const key = r.description.toLowerCase().trim();
        const prev = expenseByDesc.get(key) || {
          description: r.description,
          count: 0,
          total: 0,
          avg: 0,
          category: r.category,
        };
        prev.count += 1;
        prev.total += abs;
        prev.avg = prev.total / prev.count;
        expenseByDesc.set(key, prev);
      }

      monthMap[monthKey].net = monthMap[monthKey].income - monthMap[monthKey].expenses;

      const sig = `${r.description.toLowerCase().trim()}|${r.amount}`;
      seen.set(sig, (seen.get(sig) || 0) + 1);
    }

    let chartExpenses = 0;
    for (const r of chartRows) {
      if (r.amount < 0 && r.category !== "Sales") {
        const abs = Math.abs(r.amount);
        chartExpenses += abs;
        catMap[r.category] = (catMap[r.category] || 0) + abs;
      }
    }

    const duplicates: string[] = [];
    for (const [sig, count] of seen.entries()) {
      if (count > 1) {
        const [desc, amt] = sig.split("|");
        duplicates.push(`${desc} (${usd.format(Number(amt))}) ×${count}`);
      }
    }

    const recurring = Array.from(expenseByDesc.values())
      .filter((item) => item.count >= 2)
      .sort((a, b) => b.total - a.total);

    const net = income - expenses;
    const marginPct = income > 0 ? (net / income) * 100 : 0;
    const estimatedTaxReserve = net > 0 ? (net * taxRatePct) / 100 : 0;
    const takeHome = net - estimatedTaxReserve;

    const monthsCount = Math.max(Object.keys(monthMap).length, 1);
    const avgMonthlyBurn = expenses / monthsCount;
    const runwayMonths = avgMonthlyBurn > 0 ? cashInBank / avgMonthlyBurn : 0;
    const goalProgressPct = profitGoal > 0 ? Math.min(100, Math.max(0, (net / profitGoal) * 100)) : 0;

    const chartData = Object.entries(catMap)
      .map(([category, amount]) => ({
        category,
        amount: Number(amount.toFixed(2)),
      }))
      .sort((a, b) => b.amount - a.amount);

    const monthlyData = Object.values(monthMap).sort((a, b) => a.month.localeCompare(b.month));
    const topExpense = chartData[0] ?? null;

    const insights: string[] = [];
    if (net > 0) {
      insights.push(
        `After setting aside ${usd.format(estimatedTaxReserve)} (${taxRatePct}% quarterly tax reserve), your estimated take-home profit is ${usd.format(takeHome)}.`
      );
    } else {
      insights.push(
        `Your expenses exceed revenue by ${usd.format(Math.abs(net))}. Consider auditing recurring spend.`
      );
    }

    if (marginPct >= 30) {
      insights.push(`Healthy net margin of ${marginPct.toFixed(1)}% — strong cash buffer for growth.`);
    } else if (marginPct >= 10) {
      insights.push(`Moderate net margin of ${marginPct.toFixed(1)}%. Watch top expense categories.`);
    } else if (income > 0) {
      insights.push(`Thin margin (${marginPct.toFixed(1)}%). Small price increases or cost cuts will help quickly.`);
    }

    if (topExpense && chartExpenses > 0) {
      const share = (topExpense.amount / chartExpenses) * 100;
      insights.push(
        `Largest cost driver in selected period is ${topExpense.category} at ${usd.format(topExpense.amount)} (${share.toFixed(0)}%).`
      );
    }

    return {
      income,
      expenses,
      chartExpenses,
      net,
      marginPct,
      estimatedTaxReserve,
      takeHome,
      chartData,
      monthlyData,
      insights,
      duplicates,
      recurring,
      avgMonthlyBurn,
      runwayMonths,
      goalProgressPct,
    };
  }, [rows, chartRows, taxRatePct, cashInBank, profitGoal]);

  const copySummaryPitch = async () => {
    const text = [
      `${companyName} (${reportPeriod}) Bookkeeping Snapshot:`,
      `• Revenue: ${usd.format(summary.income)} | Expenses: ${usd.format(summary.expenses)} | Net: ${usd.format(summary.net)} (${summary.marginPct.toFixed(1)}% margin)`,
      `• Quarterly Tax Reserve (${taxRatePct}%): ${usd.format(summary.estimatedTaxReserve)} | Cash Runway: ${summary.runwayMonths.toFixed(1)} mo`,
      summary.duplicates.length ? `• Flagged duplicates: ${summary.duplicates.join(", ")}` : "• No duplicate charges flagged",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      showToast("Summary copied for DM / client");
    } catch {
      showToast("Copy blocked by browser");
    }
  };

  const downloadCsv = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportSummaryCsv = () => {
    const csv = Papa.unparse([
      { Metric: "Company", Value: companyName },
      { Metric: "Period", Value: reportPeriod },
      { Metric: "Revenue (USD)", Value: summary.income.toFixed(2) },
      { Metric: "Expenses (USD)", Value: summary.expenses.toFixed(2) },
      { Metric: "Net Profit (USD)", Value: summary.net.toFixed(2) },
      { Metric: "Net Margin (%)", Value: summary.marginPct.toFixed(1) },
      { Metric: `Quarterly Tax Reserve (${taxRatePct}%)`, Value: summary.estimatedTaxReserve.toFixed(2) },
      { Metric: "Cash Runway (Months)", Value: summary.runwayMonths.toFixed(1) },
      { Metric: "CPA Notes", Value: cpaNotes },
    ]);
    downloadCsv(csv, "cpa-ready-summary.csv");
  };

  const exportAllTransactionsCsv = () => {
    const csv = Papa.unparse(
      rows.map((r) => ({
        Date: r.date,
        Description: r.description,
        Category: r.category,
        Amount_USD: r.amount.toFixed(2),
      }))
    );
    downloadCsv(csv, "cleaned-transactions.csv");
  };

  const renderTrendChart = () => {
    const tooltipStyle = { backgroundColor: "#0f172a", borderColor: "#334155" };

    if (chartConfig.trendType === "line") {
      return (
        <LineChart data={summary.monthlyData}>
          {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />}
          <XAxis dataKey="month" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend />
          <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={2.5} />
          <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#f43f5e" strokeWidth={2.5} />
          {chartConfig.showNetLine && (
            <Line type="monotone" dataKey="net" name="Net Profit" stroke="#38bdf8" strokeWidth={2} strokeDasharray="4 4" />
          )}
        </LineChart>
      );
    }

    if (chartConfig.trendType === "area") {
      return (
        <AreaChart data={summary.monthlyData}>
          {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />}
          <XAxis dataKey="month" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend />
          <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" fill="#10b981" fillOpacity={0.22} />
          <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.22} />
          {chartConfig.showNetLine && (
            <Area type="monotone" dataKey="net" name="Net Profit" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.14} />
          )}
        </AreaChart>
      );
    }

    return (
      <BarChart data={summary.monthlyData}>
        {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />}
        <XAxis dataKey="month" stroke="#94a3b8" />
        <YAxis stroke="#94a3b8" />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend />
        <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
        <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} />
        {chartConfig.showNetLine && (
          <Bar dataKey="net" name="Net Profit" fill="#38bdf8" radius={[6, 6, 0, 0]} />
        )}
      </BarChart>
    );
  };

  const renderCategoryChart = () => {
    const tooltipStyle = { backgroundColor: "#0f172a", borderColor: "#334155" };
    const totalExpenses = summary.chartExpenses || 1;

    if (chartConfig.categoryType === "donut") {
      return (
        <PieChart>
          <Pie
            data={summary.chartData}
            dataKey="amount"
            nameKey="category"
            cx="50%"
            cy="50%"
            innerRadius={56}
            outerRadius={92}
            paddingAngle={3}
          >
            {summary.chartData.map((entry, idx) => (
              <Cell key={entry.category} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(val: unknown, name: unknown) => {
              const num = Number(val) || 0;
              const pct = ((num / totalExpenses) * 100).toFixed(0);
              return [`${usd.format(num)} (${pct}%)`, String(name)];
            }}
          />
          <Legend />
        </PieChart>
      );
    }

    return (
      <BarChart data={summary.chartData}>
        {chartConfig.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />}
        <XAxis dataKey="category" stroke="#94a3b8" />
        <YAxis stroke="#94a3b8" />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="amount" name="Spend" fill="#10b981" radius={[6, 6, 0, 0]} />
      </BarChart>
    );
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 print:bg-white print:text-slate-900">
      <div className="max-w-6xl mx-auto space-y-6">
        {copiedNotice && (
          <div className="fixed bottom-5 right-5 z-50 bg-emerald-500 text-slate-950 font-semibold text-sm px-4 py-2.5 rounded-xl shadow-lg print:hidden">
            {copiedNotice}
          </div>
        )}

        <header className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-slate-800 pb-5 print:border-slate-300">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                aria-label="Company name"
                className="bg-transparent text-2xl font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded px-1 -ml-1"
              />
              <span className="text-slate-600 print:hidden">•</span>
              <input
                value={reportPeriod}
                onChange={(e) => setReportPeriod(e.target.value)}
                aria-label="Report period"
                className="bg-transparent text-sm text-emerald-400 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded px-1 print:text-slate-700"
              />
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 print:hidden">
                Local Draft
              </span>
            </div>
            <p className="text-slate-400 text-sm">
              Bookkeeping Snapshot &amp; CPA-Ready Export — source: {fileName} ({rows.length} transactions)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {!clientMode && (
              <>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-500 text-slate-950 font-medium cursor-pointer hover:bg-emerald-400 text-sm">
                  <Upload className="w-4 h-4" />
                  Upload CSV
                  <input
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFile(f);
                    }}
                  />
                </label>
                <button
                  onClick={copySummaryPitch}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:bg-slate-900 text-sm"
                >
                  <Copy className="w-4 h-4 text-emerald-400" />
                  Copy DM
                </button>
                <button
                  onClick={() => setShowRules((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:bg-slate-900 text-sm"
                >
                  <Wand2 className="w-4 h-4 text-emerald-400" />
                  Rules ({rules.length})
                </button>
                <button
                  onClick={exportSummaryCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:bg-slate-900 text-sm"
                >
                  <Download className="w-4 h-4" />
                  CPA CSV
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:bg-slate-900 text-sm"
                >
                  <Printer className="w-4 h-4" />
                  PDF
                </button>
                <button
                  onClick={resetDemo}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900 text-sm"
                  title="Reset to sample data"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              onClick={() => setClientMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm ${
                clientMode
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                  : "border-slate-700 hover:bg-slate-900 text-slate-200"
              }`}
            >
              <Eye className="w-4 h-4" />
              {clientMode ? "Exit Snapshot" : "Client Mode"}
            </button>

            <button
              onClick={() => {
                setSelectedPlan(null);
                setShowPricing(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 text-slate-950 font-semibold hover:bg-amber-300 text-sm"
            >
              <Crown className="w-4 h-4" />
              Upgrade
            </button>
          </div>
        </header>

        {!clientMode && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden">
            <nav className="flex flex-wrap gap-2">
              <TabButton
                active={activeTab === "overview"}
                onClick={() => setActiveTab("overview")}
                icon={LayoutDashboard}
                label="Overview"
              />
              <TabButton
                active={activeTab === "transactions"}
                onClick={() => setActiveTab("transactions")}
                icon={List}
                label={`Transactions (${rows.length})`}
              />
              <TabButton
                active={activeTab === "recurring"}
                onClick={() => setActiveTab("recurring")}
                icon={Repeat}
                label={`Recurring (${summary.recurring.length})`}
              />
              <TabButton
                active={activeTab === "planning"}
                onClick={() => setActiveTab("planning")}
                icon={Target}
                label="Goals & CPA Notes"
              />
            </nav>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 inline-flex items-center gap-1 mr-1">
                <Store className="w-3.5 h-3.5" />
                Demos:
              </span>
              {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => applyPreset(key)}
                  className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300"
                >
                  {PRESETS[key].label}
                </button>
              ))}
            </div>
          </div>
        )}

        {showRules && !clientMode && (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 print:hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-emerald-400" />
                <h2 className="font-semibold text-sm">Auto-Category Rules (Saved)</h2>
              </div>
              <button onClick={() => setShowRules(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            {rules.length === 0 ? (
              <p className="text-xs text-slate-400">
                Change any category in the Transactions tab — your rule will automatically save here for future CSV uploads.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {rules.map((r) => (
                  <span
                    key={r.keyword}
                    className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs"
                  >
                    <span className="text-slate-200">&ldquo;{r.keyword}&rdquo;</span>
                    <span className="text-emerald-400">→ {r.category}</span>
                    <button onClick={() => removeRule(r.keyword)} className="text-slate-500 hover:text-rose-400">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>
        )}

        {(activeTab === "overview" || clientMode) && (
          <div className="space-y-6">
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <KpiCard title="Revenue" value={usd.format(summary.income)} icon={DollarSign} />
              <KpiCard title="Expenses" value={usd.format(summary.expenses)} icon={TrendingDown} />
              <KpiCard title="Net Profit" value={usd.format(summary.net)} icon={Wallet} />
              <KpiCard title="Net Margin" value={`${summary.marginPct.toFixed(1)}%`} icon={Percent} />
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 print:border-slate-300">
                <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
                  <span>Quarterly Tax Reserve ({taxRatePct}%)</span>
                  <Landmark className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold tabular-nums">{usd.format(summary.estimatedTaxReserve)}</div>
                {!clientMode && (
                  <input
                    type="range"
                    min={10}
                    max={40}
                    value={taxRatePct}
                    onChange={(e) => setTaxRatePct(Number(e.target.value))}
                    className="w-full mt-3 accent-emerald-500 print:hidden"
                  />
                )}
              </div>
            </section>

            <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 print:border-slate-300">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-semibold">Executive Insights</h2>
              </div>
              <ul className="space-y-2 text-sm text-slate-300 print:text-slate-700 list-disc pl-5">
                {summary.insights.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>

              {summary.duplicates.length > 0 && (
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-400" />
                  <div>
                    <span className="font-semibold">Possible duplicates detected: </span>
                    {summary.duplicates.join(", ")}
                  </div>
                </div>
              )}
            </section>

            {!clientMode && (
              <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setShowChartSettings((v) => !v)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-emerald-500/60 text-xs font-medium text-slate-200"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                    {showChartSettings ? "Hide Chart Settings" : "Customize Charts"}
                  </button>

                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-slate-400">Period:</span>
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100"
                    >
                      <option value="ALL">All months</option>
                      {availableMonths.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    {selectedMonth !== "ALL" && (
                      <button
                        onClick={() => setSelectedMonth("ALL")}
                        className="text-emerald-400 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {showChartSettings && (
                  <div className="flex flex-wrap items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs">
                    <label className="flex items-center gap-1.5 text-slate-300">
                      <span>Trend:</span>
                      <select
                        value={chartConfig.trendType}
                        onChange={(e) =>
                          setChartConfig((c) => ({ ...c, trendType: e.target.value as TrendChartType }))
                        }
                        className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100"
                      >
                        <option value="bar">Bar</option>
                        <option value="line">Line</option>
                        <option value="area">Area</option>
                      </select>
                    </label>

                    <label className="flex items-center gap-1.5 text-slate-300">
                      <span>Categories:</span>
                      <select
                        value={chartConfig.categoryType}
                        onChange={(e) =>
                          setChartConfig((c) => ({
                            ...c,
                            categoryType: e.target.value as CategoryChartType,
                          }))
                        }
                        className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100"
                      >
                        <option value="bar">Bar</option>
                        <option value="donut">Donut</option>
                      </select>
                    </label>

                    <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chartConfig.showNetLine}
                        onChange={(e) =>
                          setChartConfig((c) => ({ ...c, showNetLine: e.target.checked }))
                        }
                        className="accent-emerald-500"
                      />
                      <span>Net series</span>
                    </label>

                    <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chartConfig.showGrid}
                        onChange={(e) =>
                          setChartConfig((c) => ({ ...c, showGrid: e.target.checked }))
                        }
                        className="accent-emerald-500"
                      />
                      <span>Grid</span>
                    </label>

                    <button
                      onClick={() => setChartConfig(DEFAULT_CHART_CONFIG)}
                      className="text-slate-400 hover:text-emerald-300 underline"
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>
            )}

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 print:border-slate-300">
                <h2 className="text-lg font-semibold mb-4">Revenue vs Expenses by Month</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    {renderTrendChart()}
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 print:border-slate-300">
                <h2 className="text-lg font-semibold mb-4">
                  Expenses by Category {selectedMonth !== "ALL" ? `(${selectedMonth})` : ""}
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    {renderCategoryChart()}
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </div>
        )}

        {(activeTab === "transactions" || clientMode) && (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5 print:border-slate-300">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <h2 className="text-lg font-semibold">
                Transactions ({filteredRows.length} of {rows.length})
              </h2>
              {!clientMode && (
                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-2.5" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm text-slate-200"
                  >
                    <option value="ALL">All categories</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as "ALL" | "INCOME" | "EXPENSE")}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm text-slate-200"
                  >
                    <option value="ALL">All types</option>
                    <option value="INCOME">Income (+)</option>
                    <option value="EXPENSE">Expenses (-)</option>
                  </select>
                  <button
                    onClick={exportAllTransactionsCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export All
                  </button>
                </div>
              )}
            </div>

            {!clientMode && (
              <form
                onSubmit={handleAddRow}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 bg-slate-950/60 border border-slate-800 rounded-lg p-3 print:hidden"
              >
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="md:col-span-2 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-sm"
                />
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Description (e.g. Figma subscription)"
                  className="md:col-span-4 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-sm"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as Category)}
                  className="md:col-span-2 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-sm"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  placeholder="-45 or 1200"
                  className="md:col-span-2 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-sm"
                />
                <button
                  type="submit"
                  className="md:col-span-2 inline-flex items-center justify-center gap-1.5 bg-emerald-500 text-slate-950 font-medium rounded-md px-3 py-1.5 text-sm hover:bg-emerald-400"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Description</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 text-right">Amount</th>
                    {!clientMode && <th className="py-2 pl-3 text-right print:hidden"></th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredRows.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5 pr-4 text-slate-300 tabular-nums print:text-slate-700">
                        {row.date || "—"}
                      </td>
                      <td className="py-2.5 pr-4">{row.description}</td>
                      <td className="py-2.5 pr-4">
                        {clientMode ? (
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-xs">
                            {row.category}
                          </span>
                        ) : (
                          <select
                            value={row.category}
                            onChange={(e) =>
                              handleCategoryChange(row.id, e.target.value as Category)
                            }
                            className="bg-slate-950 border border-slate-700 rounded-md px-2 py-1 text-slate-200 print:border-0 print:bg-transparent print:text-slate-900"
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td
                        className={`py-2.5 text-right font-medium tabular-nums ${
                          row.amount >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {usd.format(row.amount)}
                      </td>
                      {!clientMode && (
                        <td className="py-2.5 pl-3 text-right print:hidden">
                          <button
                            onClick={() => handleDeleteRow(row.id)}
                            className="text-slate-500 hover:text-rose-400 transition-colors"
                            title="Delete transaction"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "recurring" && !clientMode && (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Repeat className="w-5 h-5 text-emerald-400" />
                Recurring Expenses &amp; Subscriptions
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Vendors charged 2 or more times in this dataset — great spot to cut unused subscriptions.
              </p>
            </div>

            {summary.recurring.length === 0 ? (
              <p className="text-sm text-slate-400">No recurring charges detected yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {summary.recurring.map((item) => (
                  <div
                    key={item.description}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold">{item.description}</div>
                        <div className="text-xs text-slate-400">
                          {item.category} • {item.count} charges
                        </div>
                      </div>
                      <span className="text-rose-400 font-bold tabular-nums">{usd.format(item.total)}</span>
                    </div>
                    <div className="text-xs text-slate-400 pt-2 border-t border-slate-800 flex justify-between tabular-nums">
                      <span>Avg charge: {usd.format(item.avg)}</span>
                      <span>Est. annual: {usd.format(item.avg * 12)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {(activeTab === "planning" || clientMode) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5 print:border-slate-300">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-semibold">Cash Runway &amp; Profit Goal</h2>
              </div>

              {!clientMode && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:hidden">
                  <label className="space-y-1 text-sm">
                    <span className="text-slate-400">Cash in Bank (USD)</span>
                    <input
                      type="number"
                      value={cashInBank}
                      onChange={(e) => setCashInBank(Number(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 tabular-nums"
                    />
                  </label>
                  <label className="space-y-1 text-sm">
                    <span className="text-slate-400">Net Profit Goal (USD)</span>
                    <input
                      type="number"
                      value={profitGoal}
                      onChange={(e) => setProfitGoal(Number(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 tabular-nums"
                    />
                  </label>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                  <div className="text-xs text-slate-400">Avg Monthly Burn</div>
                  <div className="text-xl font-bold mt-1 tabular-nums">{usd.format(summary.avgMonthlyBurn)}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                  <div className="text-xs text-slate-400">Cash Runway</div>
                  <div className="text-xl font-bold mt-1 text-emerald-400 tabular-nums">
                    {summary.runwayMonths.toFixed(1)} mo
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm tabular-nums">
                  <span className="text-slate-400">Profit Goal Progress</span>
                  <span className="font-semibold">
                    {usd.format(summary.net)} / {usd.format(profitGoal)} (
                    {summary.goalProgressPct.toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${summary.goalProgressPct}%` }}
                  />
                </div>
              </div>
            </section>

            <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 print:border-slate-300">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-semibold">CPA &amp; Action Notes</h2>
              </div>
              <p className="text-xs text-slate-400">
                Included automatically when you export to PDF or CPA CSV.
              </p>
              <textarea
                value={cpaNotes}
                onChange={(e) => setCpaNotes(e.target.value)}
                readOnly={clientMode}
                rows={6}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 print:bg-white print:text-slate-900 print:border-slate-300"
                placeholder="Add notes for your accountant or co-founder..."
              />
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Saved locally in your browser — never sent to third-party servers.</span>
              </div>
            </section>
          </div>
        )}

        <footer className="border-t border-slate-800/80 pt-5 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:border-slate-300 print:text-slate-600">
          <span>
            Estimates for planning only — not CPA, legal, or tax advice.
          </span>
          <div className="flex flex-wrap items-center gap-4 print:hidden">
            <button onClick={() => setShowPricing(true)} className="hover:text-slate-300 underline">
              Pricing &amp; Billing
            </button>
            <a
              href="#terms"
              onClick={(e) => {
                e.preventDefault();
                showToast("Terms: local MVP preview");
              }}
              className="hover:text-slate-300"
            >
              Terms
            </a>
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                showToast("Privacy: data stays in browser");
              }}
              className="hover:text-slate-300"
            >
              Privacy
            </a>
            <a
              href="#refund"
              onClick={(e) => {
                e.preventDefault();
                showToast("Refunds: 14-day Pro guarantee");
              }}
              className="hover:text-slate-300"
            >
              Refund Policy
            </a>
          </div>
        </footer>
      </div>

      {showPricing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 print:hidden">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">Choose Your Plan</h2>
                <p className="text-slate-400 text-sm mt-1">
                  Start free on your own CSV, or let us handle monthly cleanup and CPA-ready reporting for your LLC.
                </p>
              </div>
              <button onClick={() => setShowPricing(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PlanCard
                name="Free"
                price="$0"
                desc="Quick one-time snapshot"
                features={[
                  "1 active report in browser",
                  "CSV upload & basic categories",
                  "Quarterly tax reserve slider",
                  "PDF print view",
                ]}
                cta="Current Plan"
                onClick={() => setShowPricing(false)}
              />
              <PlanCard
                name="Solo Pro"
                price="$19/mo"
                desc="For growing SMBs & creators"
                features={[
                  "Unlimited monthly history",
                  "Custom auto-category rules",
                  "Recurring spend & runway tracker",
                  "Branded CPA-ready PDF exports",
                ]}
                cta="Select Pro"
                onClick={() => {
                  setSelectedPlan("Solo Pro ($19/mo)");
                  showToast("Selected Solo Pro — pick payment method below");
                }}
              />
              <PlanCard
                name="Concierge"
                price="$69/mo"
                desc="Done-for-you monthly P&L"
                highlighted
                features={[
                  "Everything in Solo Pro",
                  "We clean & verify your CSV monthly",
                  "Duplicate & waste audit",
                  "ACH Invoice or manual onboarding",
                ]}
                cta="Book Setup"
                onClick={() => {
                  setSelectedPlan("Concierge ($69/mo)");
                  setPaymentMethod("ach");
                  showToast("Selected Concierge — ACH Invoice available");
                }}
              />
            </div>

            {selectedPlan && (
              <div className="rounded-xl bg-slate-950 border border-emerald-500/40 p-4 text-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-slate-200">
                    Selected: <strong className="text-emerald-400">{selectedPlan}</strong>
                  </span>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    <button
                      onClick={() => setPaymentMethod("card")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                        paymentMethod === "card"
                          ? "bg-emerald-500/15 border-emerald-500 text-emerald-300"
                          : "bg-slate-900 border-slate-700 text-slate-300"
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Card / Apple Pay
                    </button>
                    <button
                      onClick={() => setPaymentMethod("ach")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                        paymentMethod === "ach"
                          ? "bg-emerald-500/15 border-emerald-500 text-emerald-300"
                          : "bg-slate-900 border-slate-700 text-slate-300"
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      ACH / Invoice
                    </button>
                    <button
                      onClick={() => setPaymentMethod("dm")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                        paymentMethod === "dm"
                          ? "bg-emerald-500/15 border-emerald-500 text-emerald-300"
                          : "bg-slate-900 border-slate-700 text-slate-300"
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      DM Onboarding
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 border-t border-slate-800/80">
                  <p className="text-xs text-slate-300">
                    {paymentMethod === "card" &&
                      "Instant checkout via MoR (Card / Apple Pay / Google Pay). Once webhook billing is wired, Pro activates automatically."}
                    {paymentMethod === "ach" &&
                      `Best for Concierge & US LLCs: request a net-7 ACH invoice via ${CONTACT_HANDLE}.`}
                    {paymentMethod === "dm" &&
                      `Send your CSV to ${CONTACT_HANDLE} for manual cleanup and setup before subscribing.`}
                  </p>
                  <button
                    onClick={() => {
                      const methodLabel =
                        paymentMethod === "card"
                          ? "Card / Apple Pay"
                          : paymentMethod === "ach"
                          ? "ACH Invoice"
                          : "DM Onboarding";
                      navigator.clipboard?.writeText(
                        `Hi, I'd like to start ${selectedPlan} for ${companyName} via ${methodLabel}.`
                      );
                      showToast("Checkout note copied");
                    }}
                    className="px-3.5 py-2 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-xs shrink-0 hover:bg-emerald-400"
                  >
                    Copy Checkout Note
                  </button>
                </div>

                <p className="text-[11px] text-slate-500">
                  Estimates only — not CPA, legal, or tax advice. Contact {CONTACT_HANDLE} for onboarding.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors ${
        active
          ? "bg-emerald-500/15 border-emerald-500/60 text-emerald-300"
          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

function KpiCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 print:border-slate-300">
      <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
        <span>{title}</span>
        <Icon className="w-4 h-4 text-emerald-400" />
      </div>
      <div className="text-2xl font-bold tabular-nums">{value}</div>
    </div>
  );
}

function PlanCard({
  name,
  price,
  desc,
  features,
  cta,
  highlighted,
  onClick,
}: {
  name: string;
  price: string;
  desc: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
  onClick: () => void;
}) {
  return (
    <div
      className={`rounded-xl p-5 border flex flex-col justify-between space-y-5 ${
        highlighted
          ? "bg-emerald-950/30 border-emerald-500"
          : "bg-slate-950 border-slate-800"
      }`}
    >
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg">{name}</h3>
            {highlighted && (
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                Best Value
              </span>
            )}
          </div>
          <p className="text-slate-400 text-xs mt-0.5">{desc}</p>
        </div>
        <div className="text-3xl font-bold tabular-nums">{price}</div>
        <ul className="space-y-2 text-sm text-slate-300">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>
      <button
        onClick={onClick}
        className={`w-full py-2 rounded-lg text-sm font-semibold transition-colors ${
          highlighted
            ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
            : "bg-slate-800 text-slate-100 hover:bg-slate-700"
        }`}
      >
        {cta}
      </button>
    </div>
  );
}