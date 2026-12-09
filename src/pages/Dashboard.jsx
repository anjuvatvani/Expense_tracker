
import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  LayoutDashboard,
  Receipt,
  CircleDollarSign,
  Settings,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/dashboard?month=${month}`);
        setDashboard(response.data);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [month]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      toast.error("Unable to logout. Please try again.");
    }
  };

  const summary = dashboard?.summary ?? dashboard ?? {};
  const categories = dashboard?.category_wise_expenses ?? dashboard?.categories ?? [];
  const transactions = dashboard?.recent_transactions ?? dashboard?.recentTransactions ?? [];

  const totalIncome = Number(summary.total_income ?? summary.totalIncome ?? 0);
  const totalExpenses = Number(summary.total_expenses ?? summary.totalExpenses ?? 0);
  const balance = Number(summary.balance ?? summary.remaining_balance ?? totalIncome - totalExpenses);
  const budget = Number(summary.monthly_budget ?? 0);

  const budgetRemaining = Number(
    summary.budget_remaining ?? budget - totalExpenses
  );

  const budgetPercentage = Number(
    summary.budget_usage_percentage ??
    (budget > 0 ? (totalExpenses / budget) * 100 : 0)
  );

  const budgetExceeded = summary.budget_exceeded ?? budgetRemaining < 0;

  const progressWidth = Math.min(Math.max(budgetPercentage, 0), 100);

  const monthLabel = new Date(`${month}-01T00:00:00`).toLocaleDateString(
    "en-IN",
    { month: "long", year: "numeric" }
  );

  const chartData = categories.map((item) => ({
    name: item.category_name ?? item.category ?? item.name ?? "Other",
    value: Number(item.total ?? item.amount ?? item.total_amount ?? 0),
  }));

  const chartColors = ["#28764b", "#79ad88", "#d6a75c", "#7399c7", "#a58ac7", "#d88787"];

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/dashboard" className="dashboard-logo">
          <span className="dashboard-logo-icon"><Wallet size={23} /></span>
          <span>Expense Tracker</span>
        </Link>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-link active">
            <LayoutDashboard size={19} /> Dashboard
          </Link>
          <Link to="/categories" className="nav-link active">
            <LayoutDashboard size={19} /> Category
          </Link>
          <Link to="/expenses" className="nav-link">
            <Receipt size={19} /> Expenses
          </Link>
          <Link to="/income" className="nav-link">
            <TrendingUp size={19} /> Income
          </Link>
          <Link to="/budget" className="nav-link">
            <PiggyBank size={19} /> Budget
          </Link>
        </nav>

        <button className="sidebar-logout" onClick={handleLogout}>
          <Settings size={18} /> Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">YOUR FINANCIAL OVERVIEW</p>
            <h1>Hi, {user?.name?.split(" ")[0] || "there"} 👋</h1>
            <p className="dashboard-subtitle">Here's how your money is doing.</p>
          </div>

          <div className="header-actions">
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              aria-label="Select month"
              className="month-picker"
            />
            <button className="mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)}>
              <Menu size={21} />
            </button>
          </div>
        </header>

        {menuOpen && (
          <div className="mobile-menu">
            <Link to="/expenses">Expenses</Link>
            <Link to="/income">Income</Link>
            <Link to="/budget">Budget</Link>
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}

        {loading ? (
          <div className="dashboard-loading">Loading your financial overview...</div>
        ) : (
          <>
            <section className="balance-card">
              <div className="balance-card-top">
                <div>
                  <p>Total balance</p>
                  <h2>{money(balance)}</h2>
                  <span className="balance-month">{monthLabel}</span>
                </div>
                <div className="balance-icon"><Wallet size={25} /></div>
              </div>

              <div className="balance-card-bottom">
                <span>Your income minus expenses</span>
                <span className="balance-status">
                  <CircleDollarSign size={16} /> Monthly overview
                </span>
              </div>
            </section>

            <section className="summary-grid">
              <article className="summary-card">
                <div className="summary-icon income-icon"><TrendingUp size={20} /></div>
                <p>Total income</p>
                <h3>{money(totalIncome)}</h3>
                <span>Money received</span>
              </article>

              <article className="summary-card">
                <div className="summary-icon expense-icon"><TrendingDown size={20} /></div>
                <p>Total expenses</p>
                <h3>{money(totalExpenses)}</h3>
                <span>Money spent</span>
              </article>
            </section>

            <section className="dashboard-content-grid">
              <article className="dashboard-panel budget-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Monthly budget</h3>
                    <p>Your spending limit</p>
                  </div>
                  <PiggyBank size={21} />
                </div>

                {budget > 0 ? (
                  <>
                    <div className="budget-numbers">
                      <strong>{money(totalExpenses)}</strong>
                      <span>of {money(budget)}</span>
                    </div>

                    <div className="budget-progress">
                      <div
                        style={{
                          width: `${progressWidth}%`,
                          background: budgetExceeded ? "#d56d5d" : "#328052",
                        }}
                      />
                    </div>

                    <div className="budget-footer">
                      <span>
                        {budgetPercentage.toFixed(1)}% used
                      </span>

                      <strong className={budgetExceeded ? "over-budget" : ""}>
                        {money(Math.abs(budgetRemaining))}{" "}
                        {budgetExceeded ? "over budget" : "remaining"}
                      </strong>
                    </div>
                  </>
                ) : (
                  <div className="empty-state">
                    <p>No budget set for {monthLabel}.</p>
                    <Link to="/budget">Set monthly budget</Link>
                  </div>
                )}
              </article>

              <article className="dashboard-panel category-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending breakdown</h3>
                    <p>Expenses by category</p>
                  </div>
                </div>

                {chartData.length > 0 ? (
                  <div className="category-chart">
                    <ResponsiveContainer width="100%" height={190}>
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={53}
                          outerRadius={78}
                          paddingAngle={3}
                        >
                          {chartData.map((item, index) => (
                            <Cell
                              key={item.name}
                              fill={chartColors[index % chartColors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => money(value)} />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="category-legend">
                      {chartData.map((item, index) => (
                        <div className="legend-item" key={`${item.name}-${index}`}>
                          <span style={{ background: chartColors[index % chartColors.length] }} />
                          <span>{item.name}</span>
                          <strong>{money(item.value)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">No expense data for this month yet.</div>
                )}
              </article>
            </section>

            <section className="dashboard-panel transactions-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent transactions</h3>
                  <p>Your latest money activity</p>
                </div>
                <Link to="/expenses">View all</Link>
              </div>

              {transactions.length > 0 ? (
                <div className="transaction-list">
                  {transactions.map((item, index) => {
                    const isIncome = item.type === "income";
                    const amount = Number(item.amount || 0);

                    return (
                      <div className="transaction-item" key={item.id ?? index}>
                        <div className={`transaction-icon ${isIncome ? "income-icon" : "expense-icon"}`}>
                          {isIncome ? <ArrowDownRight size={19} /> : <ArrowUpRight size={19} />}
                        </div>
                        <div className="transaction-info">
                          <strong>{item.title ?? item.source ?? item.category_name ?? item.description ?? "Transaction"}</strong>
                          <span>{item.date ?? item.income_date ?? item.expense_date ?? ""}</span>
                        </div>
                        <strong className={isIncome ? "transaction-income" : "transaction-expense"}>
                          {isIncome ? "+" : "-"}{money(amount)}
                        </strong>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">No transactions yet. Add your first income or expense.</div>
              )}
            </section>
          </>
        )}
      </main>

      <nav className="mobile-bottom-nav">
        <Link to="/dashboard" className="bottom-nav-item active">
          <LayoutDashboard size={21} /><span>Home</span>
        </Link>
        <Link to="/expenses" className="bottom-nav-item">
          <Receipt size={21} /><span>Expenses</span>
        </Link>
        <Link to="/income" className="bottom-nav-item">
          <TrendingUp size={21} /><span>Income</span>
        </Link>
        <Link to="/budget" className="bottom-nav-item">
          <PiggyBank size={21} /><span>Budget</span>
        </Link>
      </nav>
    </div>
  );
}

export default Dashboard;
