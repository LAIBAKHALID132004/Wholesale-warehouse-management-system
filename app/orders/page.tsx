
"use client";

import { useState } from "react";

type Order = {
  id: string;
  customer: string;
  email: string;
  warehouse: "United Kingdom" | "Ireland";
  date: string;
  items: number;
  total: number;
  currency: "GBP" | "EUR";
  status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
};

const initialOrders: Order[] = [
  {
    id: "ORD-1001",
    customer: "Fresh Foods Ltd",
    email: "orders@freshfoods.co.uk",
    warehouse: "United Kingdom",
    date: "2026-12-14",
    items: 5,
    total: 245.5,
    currency: "GBP",
    status: "Pending",
  },
  {
    id: "ORD-1002",
    customer: "Green Market",
    email: "info@greenmarket.ie",
    warehouse: "Ireland",
    date: "2026-12-13",
    items: 3,
    total: 180.0,
    currency: "EUR",
    status: "Processing",
  },
  {
    id: "ORD-1003",
    customer: "Daily Needs Store",
    email: "sales@dailyneeds.co.uk",
    warehouse: "United Kingdom",
    date: "2026-12-12",
    items: 8,
    total: 520.75,
    currency: "GBP",
    status: "Shipped",
  },
  {
    id: "ORD-1004",
    customer: "Irish Grocery Hub",
    email: "contact@irishgrocery.ie",
    warehouse: "Ireland",
    date: "2026-12-11",
    items: 4,
    total: 310.0,
    currency: "EUR",
    status: "Delivered",
  },
  {
    id: "ORD-1005",
    customer: "City Wholesale",
    email: "orders@citywholesale.co.uk",
    warehouse: "United Kingdom",
    date: "2026-12-10",
    items: 6,
    total: 415.25,
    currency: "GBP",
    status: "Pending",
  },
  {
    id: "ORD-1006",
    customer: "Atlantic Retail",
    email: "hello@atlanticretail.ie",
    warehouse: "Ireland",
    date: "2026-12-09",
    items: 2,
    total: 95.0,
    currency: "EUR",
    status: "Cancelled",
  },
];

const statuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("All Warehouses");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase()) ||
      order.email.toLowerCase().includes(search.toLowerCase());

    const matchesWarehouse =
      warehouseFilter === "All Warehouses" ||
      order.warehouse === warehouseFilter;

    const matchesStatus =
      statusFilter === "All Statuses" ||
      order.status === statusFilter;

    return matchesSearch && matchesWarehouse && matchesStatus;
  });

  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const processingCount = orders.filter((o) => o.status === "Processing").length;
  const shippedCount = orders.filter((o) => o.status === "Shipped").length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;

  const updateStatus = (id: string, status: Order["status"]) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );

    setSelectedOrder((previous) =>
      previous?.id === id ? { ...previous, status } : previous
    );
  };

  const statusStyle = (status: Order["status"]) => {
    switch (status) {
      case "Pending":
        return "bg-amber-100 text-amber-700";
      case "Processing":
        return "bg-blue-100 text-blue-700";
      case "Shipped":
        return "bg-violet-100 text-violet-700";
      case "Delivered":
        return "bg-green-100 text-green-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
    }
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
              { name: "Picking Lists", icon: "☷", href: "#" },
              { name: "Deliveries", icon: "↗", href: "#" },
              { name: "Customers", icon: "♙", href: "#" },
            ].map((item) => (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  item.name === "Orders"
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

        {/* Main Content */}
        <section className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 md:px-9">
            <div>
              <p className="text-sm text-slate-500">
                Universal Food / Orders
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Order Management
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review and manage customer orders across UK and Ireland.
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              Admin Portal
            </div>
          </header>

          <div className="space-y-7 p-5 md:p-9">
            {/* Summary */}
            <div>
              <h3 className="mb-4 text-lg font-bold text-slate-900">
                Orders Overview
              </h3>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    title: "Total Orders",
                    value: orders.length,
                    icon: "▣",
                    color: "bg-blue-50 text-blue-600",
                  },
                  {
                    title: "Pending Orders",
                    value: pendingCount,
                    icon: "◷",
                    color: "bg-amber-50 text-amber-600",
                  },
                  {
                    title: "Processing",
                    value: processingCount,
                    icon: "↻",
                    color: "bg-indigo-50 text-indigo-600",
                  },
                  {
                    title: "Delivered",
                    value: deliveredCount,
                    icon: "✓",
                    color: "bg-green-50 text-green-600",
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">{card.title}</p>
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

            {/* Warehouse Overview */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">
                  🇬🇧 United Kingdom
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {orders.filter((o) => o.warehouse === "United Kingdom").length} Orders
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  UK warehouse orders
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">🇮🇪 Ireland</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {orders.filter((o) => o.warehouse === "Ireland").length} Orders
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Ireland warehouse orders
                </p>
              </div>
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5">
                <h3 className="font-bold text-slate-900">Customer Orders</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Search orders and review their current status.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order, customer or email..."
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
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Orders Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Orders List
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {filteredOrders.length} orders displayed
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Order ID</th>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Warehouse</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Items</th>
                      <th className="px-5 py-4">Total</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4 font-semibold text-blue-700">
                          {order.id}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-800">
                            {order.customer}
                          </p>
                          <p className="text-xs text-slate-400">
                            {order.email}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          {order.warehouse === "Ireland"
                            ? "🇮🇪 Ireland"
                            : "🇬🇧 UK"}
                        </td>
                        <td className="px-5 py-4 text-slate-500">
                          {order.date}
                        </td>
                        <td className="px-5 py-4">{order.items}</td>
                        <td className="px-5 py-4 font-semibold">
                          {order.currency === "GBP" ? "£" : "€"}
                          {order.total.toFixed(2)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredOrders.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-5 py-12 text-center text-slate-500"
                        >
                          No orders found. Try changing your search or filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Extra Status Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">
                Order Status Summary
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                <p className="text-sm text-slate-600">
                  Shipped: <strong>{shippedCount}</strong>
                </p>
                <p className="text-sm text-slate-600">
                  Delivered: <strong>{deliveredCount}</strong>
                </p>
                <p className="text-sm text-slate-600">
                  Pending: <strong>{pendingCount}</strong>
                </p>
                <p className="text-sm text-slate-600">
                  Processing: <strong>{processingCount}</strong>
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Order Details</p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedOrder.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs text-slate-500">Customer</p>
                <p className="font-semibold">{selectedOrder.customer}</p>
                <p className="text-sm text-slate-500">
                  {selectedOrder.email}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Warehouse</p>
                  <p className="font-semibold">{selectedOrder.warehouse}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Order Date</p>
                  <p className="font-semibold">{selectedOrder.date}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Items</p>
                  <p className="font-semibold">{selectedOrder.items}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Order Total</p>
                  <p className="font-semibold">
                    {selectedOrder.currency === "GBP" ? "£" : "€"}
                    {selectedOrder.total.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <label className="mb-2 block text-sm font-semibold">
                  Update Order Status
                </label>
                <select
                  value={selectedOrder.status}
                  onChange={(e) =>
                    updateStatus(
                      selectedOrder.id,
                      e.target.value as Order["status"]
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-slate-400">
                  This changes the local sample order only.
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
