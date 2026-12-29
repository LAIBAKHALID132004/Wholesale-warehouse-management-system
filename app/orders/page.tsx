
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Order = {
  id: string;
  customer_id: string | null;
  created_by: string | null;
  status: string | null;
  total_amount: number | string | null;
};

type Customer = {
  id: string;
  business_name: string;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customerNames, setCustomerNames] = useState<Record<string, string>>(
    {}
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [customerWarning, setCustomerWarning] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      setLoading(true);
      setError("");
      setCustomerWarning("");

      try {
        const [ordersResult, customersResult] = await Promise.all([
          supabase
            .from("orders")
            .select("id, customer_id, created_by, status, total_amount"),

          supabase
            .from("customers")
            .select("id, business_name"),
        ]);

        if (ordersResult.error) {
          setError(ordersResult.error.message);
          setOrders([]);
          return;
        }

        const orderRecords = (ordersResult.data || []) as Order[];
        setOrders(orderRecords);

        if (customersResult.error) {
          setCustomerWarning(customersResult.error.message);
          setCustomerNames({});
        } else {
          const lookup: Record<string, string> = {};

          ((customersResult.data || []) as Customer[]).forEach(
            (customer) => {
              lookup[String(customer.id)] = customer.business_name;
            }
          );

          setCustomerNames(lookup);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to connect to Supabase."
        );
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  const statuses = useMemo(() => {
    return Array.from(
      new Set(
        orders
          .map((order) => order.status)
          .filter(
            (status): status is string =>
              status !== null && status.trim() !== ""
          )
      )
    );
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const customerName = order.customer_id
        ? customerNames[String(order.customer_id)] || ""
        : "";

      const searchText = search.toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(searchText) ||
        customerName.toLowerCase().includes(searchText) ||
        String(order.customer_id || "").toLowerCase().includes(searchText) ||
        String(order.created_by || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All Statuses" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, customerNames, search, statusFilter]);

  const selectedOrder = orders.find((order) => order.id === selectedId);

  const totalOrders = orders.length;

  const ordersWithCustomer = orders.filter(
    (order) => order.customer_id !== null
  ).length;

  const ordersWithStatus = orders.filter(
    (order) => Boolean(order.status)
  ).length;

  const totalAmount = orders.reduce(
    (sum, order) => sum + Number(order.total_amount || 0),
    0
  );

  const formatAmount = (amount: number | string | null) => {
    const value = Number(amount || 0);

    if (!Number.isFinite(value)) return "—";

    return value.toLocaleString("en-GB", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const getCustomerName = (order: Order) => {
    if (!order.customer_id) return "Not assigned";

    return (
      customerNames[String(order.customer_id)] ||
      `Customer ID: ${order.customer_id}`
    );
  };

  const statusStyle = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-amber-100 text-amber-700";

      case "processing":
      case "verified":
        return "bg-blue-100 text-blue-700";

      case "shipped":
      case "dispatched":
        return "bg-violet-100 text-violet-700";

      case "delivered":
      case "completed":
        return "bg-green-100 text-green-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}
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
              { name: "Deliveries", icon: "↗", href: "/deliveries" },
              { name: "Customers", icon: "♙", href: "/customers" },
              { name: "Uploads", icon: "↑", href: "/uploads" },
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

        {/* MAIN CONTENT */}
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
                Review customer orders from the database.
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              Admin Portal
            </div>
          </header>

          <div className="space-y-7 p-5 md:p-9">

            {/* ERROR */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <strong>Database Error:</strong> {error}
              </div>
            )}

            {customerWarning && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                Customer names could not be loaded: {customerWarning}
              </div>
            )}

            {/* SUMMARY */}
            <div>
              <h3 className="mb-4 text-lg font-bold text-slate-900">
                Orders Overview
              </h3>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {[
                  {
                    title: "Total Orders",
                    value: loading ? "..." : totalOrders,
                    icon: "▣",
                    color: "bg-blue-50 text-blue-600",
                  },
                  {
                    title: "Orders with Customer ID",
                    value: loading ? "..." : ordersWithCustomer,
                    icon: "♙",
                    color: "bg-amber-50 text-amber-600",
                  },
                  {
                    title: "Orders with Status",
                    value: loading ? "..." : ordersWithStatus,
                    icon: "✓",
                    color: "bg-green-50 text-green-600",
                  },
                  {
                    title: "Total Order Amount",
                    value: loading ? "..." : formatAmount(totalAmount),
                    icon: "£",
                    color: "bg-indigo-50 text-indigo-600",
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
                      Supabase database records
                    </p>
                  </div>
                ))}

              </div>
            </div>

            {/* FILTERS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <div className="mb-5">
                <h3 className="font-bold text-slate-900">
                  Customer Orders
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Search orders and review their current status.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order, customer ID or user ID..."
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="All Statuses">All Statuses</option>

                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

              </div>
            </div>

            {/* ORDERS TABLE */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Orders List
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {loading ? "Loading orders..." : `${filteredOrders.length} orders displayed`}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">

                <table className="w-full min-w-[950px] text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Order ID</th>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Customer ID</th>
                      <th className="px-5 py-4">Created By</th>
                      <th className="px-5 py-4">Total Amount</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {loading && (
                      <tr>
                        <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                          Loading orders from Supabase...
                        </td>
                      </tr>
                    )}

                    {!loading && !error && filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50">

                        <td className="px-5 py-4 font-semibold text-blue-700">
                          {order.id}
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-800">
                          {getCustomerName(order)}
                        </td>

                        <td className="px-5 py-4 text-slate-500">
                          {order.customer_id || "—"}
                        </td>

                        <td className="px-5 py-4 text-slate-500">
                          {order.created_by || "—"}
                        </td>

                        <td className="px-5 py-4 font-semibold">
                          {formatAmount(order.total_amount)}
                        </td>

                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(order.status)}`}>
                            {order.status || "Not set"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() => setSelectedId(order.id)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            View Details
                          </button>
                        </td>

                      </tr>
                    ))}

                    {!loading && !error && filteredOrders.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                          No orders found in the database.
                        </td>
                      </tr>
                    )}

                  </tbody>
                </table>
              </div>
            </div>

            {/* STATUS DISTRIBUTION */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <h3 className="font-bold text-slate-900">
                Order Status Summary
              </h3>

              {statuses.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  Status information will appear when orders are available.
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-3">
                  {statuses.map((status) => (
                    <div
                      key={status}
                      className={`rounded-xl px-4 py-3 text-sm font-semibold ${statusStyle(status)}`}
                    >
                      {status}:{" "}
                      {orders.filter((order) => order.status === status).length}
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        </section>
      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">

          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Order Details</p>

                <h3 className="mt-1 break-all text-xl font-bold text-slate-900">
                  {selectedOrder.id}
                </h3>
              </div>

              <button
                onClick={() => setSelectedId(null)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-4">

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Customer</p>
                <p className="mt-1 font-semibold">
                  {getCustomerName(selectedOrder)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <p className="text-xs text-slate-500">Customer ID</p>
                  <p className="mt-1 break-all text-sm font-semibold">
                    {selectedOrder.customer_id || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Created By</p>
                  <p className="mt-1 break-all text-sm font-semibold">
                    {selectedOrder.created_by || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Total Amount</p>
                  <p className="mt-1 text-sm font-semibold">
                    {formatAmount(selectedOrder.total_amount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Order Status</p>
                  <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(selectedOrder.status)}`}>
                    {selectedOrder.status || "Not set"}
                  </span>
                </div>

              </div>

              <p className="border-t border-slate-200 pt-4 text-xs text-slate-400">
                This page currently displays database records.
                Status changes will be enabled after the backend
                status rules and permissions are confirmed.
              </p>

            </div>

            <button
              onClick={() => setSelectedId(null)}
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
