
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

const navigation = [
  { name: "Dashboard", icon: "▦", href: "/", active: true },
  { name: "Products", icon: "□", href: "/products" },
  { name: "Inventory", icon: "▤", href: "/inventory" },
  { name: "Orders", icon: "▣", href: "/orders" },
  { name: "Picking Lists", icon: "☷", href: "/picking-lists" },
  { name: "Deliveries", icon: "↗", href: "/deliveries" },
  { name: "Customers", icon: "♙", href: "/customers" },
  { name: "Upload Management", icon: "☁", href: "/uploads" },
];

type Product = {
  id: string | number;
  name: string;
  sku: string;
  unit: string | null;
  warehouse_id: string | number | null;
};

type Customer = {
  id: string | number;
  business_name: string;
  credit_limit: number | null;
  current_balance: number | null;
  created_at: string;
};

type Order = {
  id: string | number;
  customer_id: string | number | null;
  created_by: string | null;
  status: string | null;
  total_amount: number | string | null;
};

type SearchItem = {
  name: string;
  detail: string;
  href: string;
};

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchDashboardData() {
      setLoading(true);
      setErrors([]);

      try {
        const results = await Promise.all([
          supabase
            .from("products")
            .select("id, name, sku, unit, warehouse_id"),

          supabase
            .from("customers")
            .select(
              "id, business_name, credit_limit, current_balance, created_at"
            ),

          supabase
            .from("orders")
            .select("id, customer_id, created_by, status, total_amount"),
        ]);

        if (!active) return;

        const [productResult, customerResult, orderResult] = results;
        const messages: string[] = [];

        if (productResult.error) {
          messages.push(
            `Products: ${productResult.error.message}`
          );
        } else {
          setProducts((productResult.data || []) as Product[]);
        }

        if (customerResult.error) {
          messages.push(
            `Customers: ${customerResult.error.message}`
          );
        } else {
          setCustomers((customerResult.data || []) as Customer[]);
        }

        if (orderResult.error) {
          messages.push(
            `Orders: ${orderResult.error.message}`
          );
        } else {
          setOrders((orderResult.data || []) as Order[]);
        }

        setErrors(messages);
      } catch (err) {
        if (!active) return;

        setErrors([
          err instanceof Error
            ? err.message
            : "Unable to connect to Supabase.",
        ]);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDashboardData();

    return () => {
      active = false;
    };
  }, [reload]);

  const customerLookup = useMemo(() => {
    const lookup: Record<string, string> = {};

    customers.forEach((customer) => {
      lookup[String(customer.id)] = customer.business_name;
    });

    return lookup;
  }, [customers]);

  const getCustomerName = (order: Order) => {
    if (!order.customer_id) return "Not assigned";

    return (
      customerLookup[String(order.customer_id)] ||
      `Customer ID: ${order.customer_id}`
    );
  };

  const pendingOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length;

  const processingOrders = orders.filter(
    (order) =>
      order.status?.toLowerCase() === "processing"
  ).length;

  const completedOrders = orders.filter(
    (order) =>
      ["completed", "delivered"].includes(
        order.status?.toLowerCase() || ""
      )
  ).length;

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

  const searchableItems = useMemo<SearchItem[]>(() => {
    return [
      ...orders.map((order) => ({
        name: String(order.id),
        detail: `${getCustomerName(order)} • ${order.status || "No status"}`,
        href: "/orders",
      })),

      ...products.map((product) => ({
        name: product.name,
        detail: `SKU: ${product.sku} • Product Catalogue`,
        href: "/products",
      })),

      ...customers.map((customer) => ({
        name: customer.business_name,
        detail: `Customer ID: ${customer.id}`,
        href: "/customers",
      })),

      ...navigation.map((item) => ({
        name: item.name,
        detail: "Dashboard Section",
        href: item.href,
      })),
    ];
  }, [orders, products, customers, customerLookup]);

  const filteredResults = searchQuery.trim()
    ? searchableItems.filter((item) =>
        `${item.name} ${item.detail}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ).slice(0, 10)
    : [];

  const notificationCount = pendingOrders;

  const statusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-orange-100 text-orange-700";

      case "processing":
      case "verified":
        return "bg-blue-100 text-blue-700";

      case "dispatched":
      case "shipped":
        return "bg-violet-100 text-violet-700";

      case "completed":
      case "delivered":
        return "bg-emerald-100 text-emerald-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatAmount = (amount: number | string | null) => {
    const value = Number(amount || 0);

    return Number.isFinite(value)
      ? value.toLocaleString("en-GB", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "—";
  };

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-800">

      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-[250px] shrink-0 flex-col bg-[#111c36] text-white md:flex">

          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-7">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500 text-xl font-bold">
              U
            </div>

            <div>
              <h1 className="text-base font-bold">
                Universal Food
              </h1>

              <p className="text-xs text-slate-400">
                Wholesale Management
              </p>
            </div>

          </div>

          <div className="px-5 pt-8">

            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[2px] text-slate-500">
              Main Menu
            </p>

            <nav className="space-y-2">

              {navigation.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    item.active
                      ? "bg-blue-600 font-semibold text-white shadow-lg shadow-blue-900/30"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="w-5 text-center text-lg">
                    {item.icon}
                  </span>

                  {item.name}
                </a>
              ))}

            </nav>
          </div>

          <div className="mt-auto p-5">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">

              <p className="text-sm font-semibold">
                Admin Portal
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Manage your wholesale business from one place.
              </p>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-2/3 rounded-full bg-blue-500" />
              </div>

              <p className="mt-2 text-[10px] text-slate-500">
                Dashboard setup in progress
              </p>

            </div>
          </div>

        </aside>

        {/* MAIN CONTENT */}
        <section className="min-w-0 flex-1">

          {/* TOP BAR */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">

            <div>
              <p className="text-xs text-slate-400">
                Universal Food / Overview
              </p>

              <h2 className="mt-1 text-lg font-bold text-slate-800">
                Admin Dashboard
              </h2>
            </div>

            <div className="flex items-center gap-3">

              {/* SEARCH */}
              <div className="relative w-full sm:w-64">

                <input
                  type="text"
                  placeholder="Search dashboard..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 pl-10 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <span className="absolute left-3 top-2.5 text-slate-400">
                  ⌕
                </span>

                {searchQuery.trim() && (
                  <div className="absolute right-0 top-12 z-50 max-h-72 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">

                    {filteredResults.length > 0 ? (
                      filteredResults.map((item, index) => (
                        <a
                          key={`${item.name}-${index}`}
                          href={item.href}
                          className="block rounded-lg px-3 py-3 hover:bg-blue-50"
                        >
                          <p className="text-sm font-semibold text-slate-800">
                            {item.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {item.detail}
                          </p>
                        </a>
                      ))
                    ) : (
                      <p className="p-3 text-sm text-slate-500">
                        No matching results found.
                      </p>
                    )}

                  </div>
                )}

              </div>

              {/* NOTIFICATIONS */}
              <div className="relative">

                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() =>
                    setShowNotifications(!showNotifications)
                  }
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-lg text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                >
                  ♧

                  {notificationCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {notificationCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 top-12 z-50 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">

                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">

                      <div>
                        <h3 className="font-bold text-slate-800">
                          Notifications
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          Database alerts
                        </p>
                      </div>

                      <button
                        onClick={() => setShowNotifications(false)}
                        className="text-xl text-slate-400 hover:text-slate-700"
                      >
                        ×
                      </button>

                    </div>

                    <div className="mt-3">

                      <a
                        href="/orders"
                        className="block rounded-xl bg-orange-50 p-3 transition hover:bg-orange-100"
                      >
                        <p className="text-sm font-semibold text-orange-800">
                          Pending Orders
                        </p>

                        <p className="mt-1 text-xs text-orange-700">
                          {pendingOrders} orders waiting for processing.
                        </p>
                      </a>

                      {notificationCount === 0 && (
                        <p className="mt-3 text-xs text-slate-400">
                          No pending-order alerts.
                        </p>
                      )}

                    </div>

                  </div>
                )}

              </div>

              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">

                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                  A
                </div>

                <div className="hidden sm:block">
                  <p className="text-sm font-semibold">
                    Administrator
                  </p>

                  <p className="text-xs text-slate-400">
                    Admin Account
                  </p>
                </div>

              </div>

            </div>
          </header>

          <div className="space-y-7 p-5 sm:p-8">

            {/* WELCOME */}
            <div className="flex flex-wrap items-center justify-between gap-4">

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Welcome back, Admin
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Here's your wholesale business database overview.
                </p>
              </div>

              <button
                onClick={() => setReload((value) => value + 1)}
                disabled={loading}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-50"
              >
                {loading ? "Loading..." : "Refresh Data"}
              </button>

            </div>

            {/* ERROR MESSAGES */}
            {errors.length > 0 && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5">

                <h3 className="font-bold text-red-800">
                  Database Connection Problem
                </h3>

                {errors.map((message, index) => (
                  <p
                    key={index}
                    className="mt-2 text-sm text-red-700"
                  >
                    {message}
                  </p>
                ))}

              </div>
            )}

            {/* DATABASE SUMMARY */}
            <section>

              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">
                  Database Overview
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Live counts from Supabase tables.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {[
                  {
                    title: "Total Products",
                    value: products.length,
                    icon: "□",
                    color: "bg-blue-50 text-blue-600",
                    href: "/products",
                  },
                  {
                    title: "Total Customers",
                    value: customers.length,
                    icon: "♙",
                    color: "bg-emerald-50 text-emerald-600",
                    href: "/customers",
                  },
                  {
                    title: "Total Orders",
                    value: orders.length,
                    icon: "▣",
                    color: "bg-violet-50 text-violet-600",
                    href: "/orders",
                  },
                  {
                    title: "Pending Orders",
                    value: pendingOrders,
                    icon: "◷",
                    color: "bg-orange-50 text-orange-600",
                    href: "/orders",
                  },
                ].map((card) => (
                  <a
                    key={card.title}
                    href={card.href}
                    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">

                      <p className="text-sm font-medium text-slate-500">
                        {card.title}
                      </p>

                      <span className={`rounded-xl p-3 text-xl ${card.color}`}>
                        {card.icon}
                      </span>

                    </div>

                    <h3 className="mt-5 text-3xl font-bold text-slate-900">
                      {loading ? "..." : card.value}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                      Supabase database records
                    </p>

                  </a>
                ))}

              </div>
            </section>

            {/* ORDER STATUS */}
            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

              <h3 className="font-bold text-slate-900">
                Order Status Summary
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Actual status values stored in the orders table.
              </p>

              {statuses.length === 0 ? (
                <p className="mt-6 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                  {loading
                    ? "Loading order statuses..."
                    : "No order status records available."}
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                  {statuses.map((status) => {
                    const count = orders.filter(
                      (order) => order.status === status
                    ).length;

                    return (
                      <div
                        key={status}
                        className="rounded-xl bg-slate-50 p-5"
                      >
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(status)}`}
                        >
                          {status}
                        </span>

                        <h4 className="mt-4 text-3xl font-bold text-slate-900">
                          {count}
                        </h4>

                        <p className="mt-1 text-xs text-slate-400">
                          Orders
                        </p>
                      </div>
                    );
                  })}

                </div>
              )}

            </section>

            {/* PRODUCTS + CUSTOMERS */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

              {/* PRODUCTS */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Product Catalogue
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Database product records
                    </p>
                  </div>

                  <a
                    href="/products"
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    View All
                  </a>
                </div>

                <div className="mt-5 space-y-3">

                  {products.slice(0, 5).map((product) => (
                    <div
                      key={String(product.id)}
                      className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {product.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          SKU: {product.sku}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                        {product.unit || "Unit not set"}
                      </span>
                    </div>
                  ))}

                  {!loading && products.length === 0 && (
                    <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-400">
                      No product records found.
                    </p>
                  )}

                  {loading && (
                    <p className="text-sm text-slate-400">
                      Loading products...
                    </p>
                  )}

                </div>

              </div>

              {/* CUSTOMERS */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Customer Directory
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Registered wholesale customers
                    </p>
                  </div>

                  <a
                    href="/customers"
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    View All
                  </a>
                </div>

                <div className="mt-5 space-y-3">

                  {customers.slice(0, 5).map((customer) => (
                    <div
                      key={String(customer.id)}
                      className="rounded-xl bg-slate-50 p-4"
                    >
                      <p className="text-sm font-semibold text-slate-800">
                        {customer.business_name}
                      </p>

                      <p className="mt-1 break-all text-xs text-slate-400">
                        Customer ID: {customer.id}
                      </p>
                    </div>
                  ))}

                  {!loading && customers.length === 0 && (
                    <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-400">
                      No customer records found.
                    </p>
                  )}

                  {loading && (
                    <p className="text-sm text-slate-400">
                      Loading customers...
                    </p>
                  )}

                </div>

              </div>

            </section>

            {/* ORDERS TABLE */}
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

              <div className="flex items-center justify-between border-b border-slate-100 p-6">

                <div>
                  <h3 className="font-bold text-slate-900">
                    Order Records
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Orders stored in Supabase.
                  </p>
                </div>

                <a
                  href="/orders"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View All
                </a>

              </div>

              <div className="overflow-x-auto">

                <table className="w-full min-w-[650px] text-left text-sm">

                  <thead className="bg-slate-50 text-xs text-slate-400">
                    <tr>
                      <th className="px-6 py-4 font-medium">
                        Order ID
                      </th>

                      <th className="px-6 py-4 font-medium">
                        Customer
                      </th>

                      <th className="px-6 py-4 font-medium">
                        Total Amount
                      </th>

                      <th className="px-6 py-4 font-medium">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {orders.slice(0, 5).map((order) => (
                      <tr
                        key={String(order.id)}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-semibold text-blue-600">
                          {order.id}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700">
                          {getCustomerName(order)}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-700">
                          {formatAmount(order.total_amount)}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4">

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(order.status || "")}`}
                          >
                            {order.status || "Not set"}
                          </span>

                        </td>
                      </tr>
                    ))}

                    {!loading && orders.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-12 text-center text-slate-400"
                        >
                          No orders available in the database.
                        </td>
                      </tr>
                    )}

                    {loading && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-12 text-center text-slate-400"
                        >
                          Loading orders...
                        </td>
                      </tr>
                    )}

                  </tbody>
                </table>

              </div>
            </section>

            {/* PENDING WORK */}
            <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">

              <h3 className="font-bold text-slate-900">
                Additional Modules
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                These features will show live information after
                their database structures are confirmed.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                {[
                  "Warehouse stock quantities",
                  "UK and Ireland stock breakdown",
                  "Low stock alerts",
                  "Picking list progress",
                  "Driver assignments",
                  "Delivery and POD tracking",
                  "Revenue by country",
                  "Weekly sales reports",
                  "Delivery ETA",
                ].map((feature) => (
                  <div
                    key={feature}
                    className="rounded-xl bg-orange-50 p-3 text-sm text-orange-800"
                  >
                    <span className="mr-2">○</span>
                    {feature}
                  </div>
                ))}

              </div>

            </section>

            {/* FOOTER */}
            <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400">

              <p>
                © 2026 Universal Food Wholesale Management System
              </p>

              <p>
                Admin Portal • Database Dashboard
              </p>

            </div>

          </div>
        </section>

      </div>
    </main>
  );
}
