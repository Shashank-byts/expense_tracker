"use client";

import { useState } from "../hooks";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  IndianRupee,
  Plus,
  List,
  Grid3x3,
  X,
  Calendar,
  Tag,
  BarChart3,
} from "lucide-react";

type ViewMode = "list" | "category";
type Page = "expenses" | "analysis";

interface Expense {
  id: string;
  title: string;
  amount: number;
  category: Category;
  date: string;
}

interface FormData {
  title: string;
  amount: string;
  category: string;
}

const categories = [
  "Food",
  "Luxury",
  "Transport",
  "Bills",
  "Entertainment",
  "Healthcare",
  "Shopping",
  "Other",
] as const;

type Category = (typeof categories)[number];

const categoryColors: Record<Category, string> = {
  Food: "from-green-500 to-emerald-500",
  Luxury: "from-purple-500 to-pink-500",
  Transport: "from-blue-500 to-cyan-500",
  Bills: "from-orange-500 to-red-500",
  Entertainment: "from-yellow-500 to-amber-500",
  Healthcare: "from-red-500 to-rose-500",
  Shopping: "from-pink-500 to-fuchsia-500",
  Other: "from-gray-500 to-slate-500",
};

export default function ExpenseTracker() {
  const router = useRouter();

  const currentPage = useState<Page>("expenses");
  const viewMode = useState<ViewMode>("list");
  const showAddModal = useState(false);
  const expenses = useState<Expense[]>([]);

  const formData = useState<FormData>({
    title: "",
    amount: "",
    category: "Food",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    formData.setValue((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddExpense = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (formData.value.title && formData.value.amount) {
      try {
        const response = await fetch("/api/expense", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: formData.value.title,
            amount: parseFloat(formData.value.amount),
            category: formData.value.category,
          }),
        });

        if (!response.ok) {
          console.error("Failed to add expense");
          return;
        }

        const savedExpense = (await response.json()) as Expense;
        const normalizedExpense: Expense = {
          ...savedExpense,
          amount: Number(savedExpense.amount),
        };
        expenses.setValue((prev) => [normalizedExpense, ...prev]);
        formData.setValue({ title: "", amount: "", category: "Food" });
        showAddModal.setValue(false);
      } catch (error) {
        console.error("Failed to add expense", error);
      }
    }
  };

  const groupByCategory = () => {
    const grouped: Record<string, Expense[]> = {};
    expenses.value.forEach((expense) => {
      if (!grouped[expense.category]) {
        grouped[expense.category] = [];
      }
      grouped[expense.category].push(expense);
    });
    return grouped;
  };

  const getTotalByCategory = (category: Category) => {
    return expenses.value
      .filter((exp) => exp.category === category)
      .reduce((sum, exp) => sum + Number(exp.amount), 0);
  };

  const getTotalExpenses = () => {
    return expenses.value.reduce((sum, exp) => sum + Number(exp.amount), 0);
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (res.status === 200) {
        router.push("/login");
      } else {
        console.error("Logout failed");
      }

      router.replace("/");
    } catch (error) {
      console.error("Logout failed: ", error);
    }
  };

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const res = await fetch("/api/expense");
        if (!res.ok) {
          console.error("Failed to fetch expenses");
          return;
        }
        const data = (await res.json()) as Expense[];
        expenses.setValue(
          data.map((expense) => ({
            ...expense,
            amount: Number(expense.amount),
          })),
        );
      } catch (error) {
        console.error("Failed to fetch expenses: ", error);
      }
    };

    fetchExpenses();
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="fixed w-full bg-white/10 backdrop-blur-md z-40 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IndianRupee className="w-8 h-8 text-purple-400" />
            <span className="text-2xl font-bold text-white">ExpenseFlow</span>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => currentPage.setValue("expenses")}
              className={`px-6 py-2 rounded-lg transition-all ${
                currentPage.value === "expenses"
                  ? "bg-purple-500 text-white"
                  : "text-white hover:text-purple-300"
              }`}
            >
              Expenses
            </button>
            <button
              onClick={() => currentPage.setValue("analysis")}
              className={`px-6 py-2 rounded-lg transition-all ${
                currentPage.value === "analysis"
                  ? "bg-purple-500 text-white"
                  : "text-white hover:text-purple-300"
              }`}
            >
              Analysis
            </button>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 text-white hover:text-purple-300 transition-colors"
          >
            Log Out
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-24 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {currentPage.value === "expenses" ? (
            <>
              {/* Header */}
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2">
                    Your Expenses
                  </h1>
                  <p className="text-gray-300">
                    Total: ₹{getTotalExpenses().toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-white/10 backdrop-blur-md rounded-lg p-1 border border-white/20">
                    <button
                      onClick={() => viewMode.setValue("list")}
                      className={`p-2 rounded transition-all ${
                        viewMode.value === "list"
                          ? "bg-purple-500 text-white"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => viewMode.setValue("category")}
                      className={`p-2 rounded transition-all ${
                        viewMode.value === "category"
                          ? "bg-purple-500 text-white"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      <Grid3x3 className="w-5 h-5" />
                    </button>
                  </div>
                  <button
                    onClick={() => showAddModal.setValue(true)}
                    className="px-6 py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-purple-500/50 flex items-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Add Expense
                  </button>
                </div>
              </div>

              {/* List View */}
              {viewMode.value === "list" && (
                <div className="space-y-4">
                  {Array.isArray(expenses.value) &&
                    expenses.value.map((expense) => (
                      <div
                        key={expense.id}
                        className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20 hover:border-purple-400/50 transition-all"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-white mb-2">
                              {expense.title}
                            </h3>
                            <div className="flex gap-4 text-sm text-gray-300">
                              <span className="flex items-center gap-1">
                                <Tag className="w-4 h-4" />
                                {expense.category}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(expense.date).toLocaleDateString(
                                  "en-IN",
                                )}
                              </span>
                            </div>
                          </div>
                          <div className="text-2xl font-bold text-purple-400">
                            ₹{expense.amount.toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {/* Category View */}
              {viewMode.value === "category" && (
                <div className="space-y-6">
                  {Object.entries(groupByCategory()).map(
                    ([category, categoryExpenses]) => (
                      <div
                        key={category}
                        className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20"
                      >
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-2xl font-bold text-white">
                            {category}
                          </h3>
                          <span className="text-xl font-bold text-purple-400">
                            ₹
                            {getTotalByCategory(
                              category as Category,
                            ).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="space-y-3">
                          {categoryExpenses.map((expense) => (
                            <div
                              key={expense.id}
                              className="bg-white/5 p-4 rounded-lg border border-white/10"
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="text-white font-medium">
                                    {expense.title}
                                  </p>
                                  <p className="text-sm text-gray-400">
                                    {new Date(expense.date).toLocaleDateString(
                                      "en-IN",
                                    )}
                                  </p>
                                </div>
                                <span className="text-lg font-semibold text-purple-300">
                                  ₹{expense.amount.toLocaleString("en-IN")}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </>
          ) : (
            // Analysis Page
            <div>
              <h1 className="text-4xl font-bold text-white mb-8">
                Expense Analysis
              </h1>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Total Overview */}
                <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20">
                  <div className="flex items-center gap-3 mb-4">
                    <IndianRupee className="w-8 h-8 text-purple-400" />
                    <h3 className="text-2xl font-bold text-white">
                      Total Spent
                    </h3>
                  </div>
                  <p className="text-5xl font-bold text-purple-400 mb-2">
                    ₹{getTotalExpenses().toLocaleString("en-IN")}
                  </p>
                  <p className="text-gray-300">
                    Across {expenses.value.length} transactions
                  </p>
                </div>

                {/* Category Breakdown */}
                <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20">
                  <div className="flex items-center gap-3 mb-4">
                    <BarChart3 className="w-8 h-8 text-pink-400" />
                    <h3 className="text-2xl font-bold text-white">
                      Top Category
                    </h3>
                  </div>
                  {Object.entries(groupByCategory())
                    .sort(
                      (a, b) =>
                        getTotalByCategory(b[0] as Category) -
                        getTotalByCategory(a[0] as Category),
                    )
                    .slice(0, 1)
                    .map(([category, exps]) => (
                      <div key={category}>
                        <p className="text-5xl font-bold text-pink-400 mb-2">
                          {category}
                        </p>
                        <p className="text-gray-300">
                          ₹
                          {getTotalByCategory(
                            category as Category,
                          ).toLocaleString("en-IN")}{" "}
                          ({exps.length} transactions)
                        </p>
                      </div>
                    ))}
                </div>

                {/* Category Breakdown List */}
                <div className="md:col-span-2 bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20">
                  <h3 className="text-2xl font-bold text-white mb-6">
                    Spending by Category
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(groupByCategory())
                      .sort(
                        (a, b) =>
                          getTotalByCategory(b[0] as Category) -
                          getTotalByCategory(a[0] as Category),
                      )
                      .map(([category]) => {
                        const total = getTotalByCategory(category as Category);
                        const percentage = (
                          (total / getTotalExpenses()) *
                          100
                        ).toFixed(1);
                        return (
                          <div key={category}>
                            <div className="flex justify-between mb-2">
                              <span className="text-white font-medium">
                                {category}
                              </span>
                              <span className="text-purple-300">
                                ₹{total.toLocaleString("en-IN")} ({percentage}%)
                              </span>
                            </div>
                            <div className="w-full bg-white/10 rounded-full h-3">
                              <div
                                className={`bg-linear-to-r ${categoryColors[category as Category]} h-3 rounded-full transition-all`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddModal.value && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-linear-to-br from-slate-800 to-slate-900 rounded-2xl p-8 max-w-md w-full border border-white/20 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-white">Add Expense</h2>
              <button
                onClick={() => showAddModal.setValue(false)}
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Title
                </label>
                <input
                  name="title"
                  type="text"
                  value={formData.value.title}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g., Lunch at restaurant"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Amount (₹)
                </label>
                <input
                  name="amount"
                  type="number"
                  value={formData.value.amount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.value.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-800">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleAddExpense}
                className="w-full py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-purple-500/50 font-semibold"
              >
                Add Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
