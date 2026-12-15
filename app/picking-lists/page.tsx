
"use client";

import { useMemo, useState } from "react";

type PickingItem = {
  id: number;
  product: string;
  sku: string;
  quantity: number;
  picked: boolean;
};

type PickingList = {
  id: string;
  orderId: string;
  customer: string;
  warehouse: "United Kingdom" | "Ireland";
  date: string;
  items: PickingItem[];
};

const initialLists: PickingList[] = [
  {
    id: "PICK-001",
    orderId: "ORD-1001",
    customer: "Fresh Foods Ltd",
    warehouse: "United Kingdom",
    date: "2026-12-14",
    items: [
      { id: 1, product: "Basmati Rice", sku: "PRD-001", quantity: 20, picked: false },
      { id: 2, product: "Cooking Oil", sku: "PRD-002", quantity: 15, picked: false },
      { id: 3, product: "White Sugar", sku: "PRD-003", quantity: 10, picked: false },
    ],
  },
  {
    id: "PICK-002",
    orderId: "ORD-1002",
    customer: "Green Market",
    warehouse: "Ireland",
    date: "2026-12-13",
    items: [
      { id: 1, product: "Basmati Rice", sku: "PRD-001", quantity: 12, picked: true },
      { id: 2, product: "Wheat Flour", sku: "PRD-004", quantity: 8, picked: false },
    ],
  },
  {
    id: "PICK-003",
    orderId: "ORD-1003",
    customer: "Daily Needs Store",
    warehouse: "United Kingdom",
    date: "2026-12-12",
    items: [
      { id: 1, product: "Cooking Oil", sku: "PRD-002", quantity: 25, picked: true },
      { id: 2, product: "White Sugar", sku: "PRD-003", quantity: 15, picked: true },
    ],
  },
  {
    id: "PICK-004",
    orderId: "ORD-1004",
    customer: "Irish Grocery Hub",
    warehouse: "Ireland",
    date: "2026-12-11",
    items: [
      { id: 1, product: "Wheat Flour", sku: "PRD-004", quantity: 10, picked: false },
      { id: 2, product: "Basmati Rice", sku: "PRD-001", quantity: 15, picked: false },
    ],
  },
];

function getProgress(list: PickingList) {
  const total = list.items.length;
  const picked = list.items.filter((item) => item.picked).length;

  return {
    total,
    picked,
    percentage: total === 0 ? 0 : Math.round((picked / total) * 100),
  };
}

function getStatus(list: PickingList) {
  const progress = getProgress(list);

  if (progress.percentage === 100) return "Completed";
  if (progress.picked > 0) return "In Progress";
  return "Pending";
}

export default function PickingListsPage() {
  const [lists, setLists] = useState<PickingList[]>(initialLists);
  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("All Warehouses");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [selectedList, setSelectedList] = useState<string | null>(null);

  const pendingCount = lists.filter(
    (list) => getStatus(list) === "Pending"
  ).length;

  const progressCount = lists.filter(
    (list) => getStatus(list) === "In Progress"
  ).length;

  const completedCount = lists.filter(
    (list) => getStatus(list) === "Completed"
  ).length;

  const totalUnits = lists.reduce(
    (sum, list) =>
      sum + list.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  const filteredLists = useMemo(() => {
    return lists.filter((list) => {
      const matchesSearch =
        list.id.toLowerCase().includes(search.toLowerCase()) ||
        list.orderId.toLowerCase().includes(search.toLowerCase()) ||
        list.customer.toLowerCase().includes(search.toLowerCase());

      const matchesWarehouse =
        warehouseFilter === "All Warehouses" ||
        list.warehouse === warehouseFilter;

      const matchesStatus =
        statusFilter === "All Statuses" ||
        getStatus(list) === statusFilter;

      return matchesSearch && matchesWarehouse && matchesStatus;
    });
  }, [lists, search, warehouseFilter, statusFilter]);

  const activeList = lists.find((list) => list.id === selectedList);

  const updateItem = (listId: string, itemId: number) => {
    setLists((previous) =>
      previous.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: list.items.map((item) =>
                item.id === itemId
                  ? { ...item, picked: !item.picked }
                  : item
              ),
            }
          : list
      )
    );
  };

  const completeList = (listId: string) => {
    setLists((previous) =>
      previous.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: list.items.map((item) => ({
                ...item,
                picked: true,
              })),
            }
          : list
      )
    );
  };

  const statusStyle = (status: string) => {
    if (status === "Completed") {
      return "bg-green-100 text-green-700";
    }

    if (status === "In Progress") {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-amber-100 text-amber-700";
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 text-white md:flex">
          <div className="border-b border-slate-800 px-6 py-7">
            <h1 className="text-xl font-bold">Universal Food</h1>
            <p className="mt-1 text-xs text-slate-400">
              Warehouse Management
            </p>
          </div>

          <nav className="flex-1 space-y-2 px-4 py-6">
            {[
              { name: "Dashboard", icon: "▦", href: "/" },
              { name: "Products", icon: "□", href: "/products" },
              { name: "Inventory", icon: "▤", href: "/inventory" },
              { name: "Orders", icon: "▣", href: "/orders" },
              { name: "Picking Lists", icon: "☷", href: "/picking-lists" },
              { name: "Deliveries", icon: "↗", href: "#" },
              { name: "Customers", icon: "♙", href: "#" },
            ].map((item) => (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  item.name === "Picking Lists"
                    ? "bg-blue-600 font-semibold text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                {item.name}
              </a>
            ))}
          </nav>

          <div className="border-t border-slate-800 p-5">
            <p className="text-sm font-medium">Admin Portal</p>
            <p className="mt-1 text-xs text-slate-400">
              UK & Ireland Operations
            </p>
          </div>
        </aside>

        {/* Main content */}
        <section className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 md:px-9">
            <div>
              <p className="text-sm text-slate-500">
                Universal Food / Picking Lists
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Picking List Management
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage and track warehouse order picking across UK and Ireland.
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              Admin Portal
            </div>
          </header>

          <div className="space-y-7 p-5 md:p-9">

            {/* Overview */}
            <div>
              <h3 className="mb-4 text-lg font-bold text-slate-900">
                Picking Overview
              </h3>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    title: "Total Picking Lists",
                    value: lists.length,
                    icon: "☷",
                    color: "bg-blue-50 text-blue-600",
                  },
                  {
                    title: "Pending",
                    value: pendingCount,
                    icon: "◷",
                    color: "bg-amber-50 text-amber-600",
                  },
                  {
                    title: "In Progress",
                    value: progressCount,
                    icon: "↻",
                    color: "bg-indigo-50 text-indigo-600",
                  },
                  {
                    title: "Completed",
                    value: completedCount,
                    icon: "✓",
                    color: "bg-green-50 text-green-600",
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        {card.title}
                      </p>
                      <span className={`rounded-xl px-3 py-2 ${card.color}`}>
                        {card.icon}
                      </span>
                    </div>
                    <p className="mt-4 text-3xl font-bold text-slate-900">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Current sample records
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Warehouse cards */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">
                  🇬🇧 United Kingdom
                </p>
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {lists.filter((l) => l.warehouse === "United Kingdom").length} Lists
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  UK warehouse picking activities
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">🇮🇪 Ireland</p>
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {lists.filter((l) => l.warehouse === "Ireland").length} Lists
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Ireland warehouse picking activities
                </p>
              </div>
            </div>

            {/* Units information */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">
                    Total Units to Pick
                  </p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {totalUnits}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Combined quantities across all sample picking lists
                  </p>
                </div>
                <span className="rounded-2xl bg-blue-50 p-4 text-2xl text-blue-600">
                  📦
                </span>
              </div>
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">
                Warehouse Picking Lists
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Search picking lists and monitor their progress.
              </p>

              <div className="mt-5 grid gap-3 md:grid-cols-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search list, order or customer..."
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />

                <select
                  value={warehouseFilter}
                  onChange={(e) => setWarehouseFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option>All Warehouses</option>
                  <option>United Kingdom</option>
                  <option>Ireland</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option>All Statuses</option>
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </div>
            </div>

            {/* Lists table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 p-5">
                <h3 className="font-bold text-slate-900">
                  Picking Lists
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredLists.length} lists displayed
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Picking ID</th>
                      <th className="px-5 py-4">Order ID</th>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Warehouse</th>
                      <th className="px-5 py-4">Items</th>
                      <th className="px-5 py-4">Progress</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredLists.map((list) => {
                      const progress = getProgress(list);
                      const status = getStatus(list);

                      return (
                        <tr key={list.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-semibold text-blue-700">
                            {list.id}
                          </td>
                          <td className="px-5 py-4 font-medium">
                            {list.orderId}
                          </td>
                          <td className="px-5 py-4">
                            {list.customer}
                          </td>
                          <td className="px-5 py-4">
                            {list.warehouse === "Ireland"
                              ? "🇮🇪 Ireland"
                              : "🇬🇧 UK"}
                          </td>
                          <td className="px-5 py-4">
                            {list.items.length}
                          </td>
                          <td className="px-5 py-4">
                            <div className="w-32">
                              <div className="mb-1 flex justify-between text-xs">
                                <span>{progress.picked}/{progress.total}</span>
                                <span>{progress.percentage}%</span>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-blue-600 transition-all"
                                  style={{ width: `${progress.percentage}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(status)}`}>
                              {status}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <button
                              onClick={() => setSelectedList(list.id)}
                              className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredLists.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-5 py-12 text-center text-slate-500">
                          No picking lists found. Try changing your filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Activity information */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">
                Picking Activity Summary
              </h3>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-slate-500">Pending Lists</p>
                  <p className="mt-1 text-xl font-bold text-amber-600">
                    {pendingCount}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">In Progress</p>
                  <p className="mt-1 text-xl font-bold text-blue-600">
                    {progressCount}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Completed Lists</p>
                  <p className="mt-1 text-xl font-bold text-green-600">
                    {completedCount}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Picking Details Modal */}
      {activeList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">
                  Picking List Details
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">
                  {activeList.id}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Order: {activeList.orderId}
                </p>
              </div>

              <button
                onClick={() => setSelectedList(null)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-xs text-slate-500">Customer</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {activeList.customer}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Warehouse</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {activeList.warehouse}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Date</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {activeList.date}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Status</p>
                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(getStatus(activeList))}`}>
                  {getStatus(activeList)}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-bold text-slate-900">
                  Products to Pick
                </h4>
                <p className="text-sm text-slate-500">
                  {getProgress(activeList).picked} of {getProgress(activeList).total} completed
                </p>
              </div>

              <div className="mt-3 space-y-3">
                {activeList.items.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
                      item.picked
                        ? "border-green-200 bg-green-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        item.picked
                          ? "bg-green-100 text-green-700"
                          : "bg-blue-50 text-blue-700"
                      }`}>
                        {item.picked ? "✓" : "📦"}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-800">
                          {item.product}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.sku} · Quantity: {item.quantity} units
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => updateItem(activeList.id, item.id)}
                      className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${
                        item.picked
                          ? "bg-white text-green-700 border border-green-200 hover:bg-green-100"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {item.picked ? "Undo" : "Mark Picked"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-6 rounded-xl bg-slate-50 p-4">
              <div className="flex justify-between text-sm font-semibold">
                <span>Picking Progress</span>
                <span>{getProgress(activeList).percentage}%</span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-green-500 transition-all"
                  style={{ width: `${getProgress(activeList).percentage}%` }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={() => setSelectedList(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                onClick={() => completeList(activeList.id)}
                disabled={getStatus(activeList) === "Completed"}
                className="flex-1 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {getStatus(activeList) === "Completed"
                  ? "Picking Completed ✓"
                  : "Complete Picking"}
              </button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}
