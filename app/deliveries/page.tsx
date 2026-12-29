
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Order = {
  id: string | number;
  customer_id: string | number | null;
  created_by: string | null;
  status: string | null;
  total_amount: number | string | null;
};

type Customer = {
  id: string | number;
  business_name: string;
};

export default function DeliveriesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Record<string, string>>({});

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [customerWarning, setCustomerWarning] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchDeliveryOrders() {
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

        if (!active) return;

        if (ordersResult.error) {
          setError(ordersResult.error.message);
          setOrders([]);
          return;
        }

        setOrders((ordersResult.data || []) as Order[]);

        if (customersResult.error) {
          setCustomerWarning(customersResult.error.message);
        } else {
          const lookup: Record<string, string> = {};

          ((customersResult.data || []) as Customer[]).forEach(
            (customer) => {
              lookup[String(customer.id)] = customer.business_name;
            }
          );

          setCustomers(lookup);
        }
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load delivery information."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDeliveryOrders();

    return () => {
      active = false;
    };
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
        ? customers[String(order.customer_id)] || ""
        : "";

      const query = search.toLowerCase();

      const matchesSearch =
        String(order.id).toLowerCase().includes(query) ||
        String(order.customer_id || "").toLowerCase().includes(query) ||
        customerName.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, customers, search, statusFilter]);

  const total = orders.length;

  const pending = orders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length;

  const dispatched = orders.filter(
    (order) => order.status?.toLowerCase() === "dispatched"
  ).length;

  const delivered = orders.filter(
    (order) => order.status?.toLowerCase() === "delivered"
  ).length;

  const formatAmount = (amount: number | string | null) => {
    const value = Number(amount || 0);

    return Number.isFinite(value)
      ? value.toLocaleString("en-GB", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "—";
  };

  const getCustomerName = (order: Order) => {
    if (!order.customer_id) return "Not assigned";

    return (
      customers[String(order.customer_id)] ||
      `Customer ID: ${order.customer_id}`
    );
  };

  const statusStyle = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-amber-100 text-amber-700";

      case "verified":
      case "processing":
        return "bg-blue-100 text-blue-700";

      case "dispatched":
      case "shipped":
        return "bg-violet-100 text-violet-700";

      case "delivered":
      case "completed":
        return "bg-emerald-100 text-emerald-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-5 text-slate-800 sm:p-8">

      <div className="mx-auto max-w-7xl space-y-7">

        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-sm text-slate-400">
              Universal Food / Operations
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-900">
              Deliveries Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review customer orders for delivery preparation.
            </p>
          </div>

          <span className="rounded-xl bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Delivery Operations
          </span>

        </header>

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

        {/* INFORMATION */}
        <section className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-800">
            Live order-based delivery overview
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-700">
            Orders and customer names are requested from Supabase.
            Driver assignments, destinations, delivery dates and POD
            records require the confirmed deliveries database schema.
          </p>
        </section>

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[
            {
              label: "Total Orders",
              value: total,
              color: "text-slate-900",
            },
            {
              label: "Pending Orders",
              value: pending,
              color: "text-amber-600",
            },
            {
              label: "Dispatched Orders",
              value: dispatched,
              color: "text-violet-600",
            },
            {
              label: "Delivered Orders",
              value: delivered,
              color: "text-emerald-600",
            },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">
                {card.label}
              </p>

              <p className={`mt-3 text-3xl font-bold ${card.color}`}>
                {loading ? "..." : card.value}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Supabase order records
              </p>
            </div>
          ))}

        </section>

        {/* ORDER VALUE */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

          <p className="text-sm text-slate-500">
            Combined Order Amount
          </p>

          <p className="mt-3 text-3xl font-bold text-blue-600">
            {loading
              ? "..."
              : formatAmount(
                  orders.reduce(
                    (sum, order) =>
                      sum + Number(order.total_amount || 0),
                    0
                  )
                )}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Currency is not displayed because its database field
            has not yet been confirmed.
          </p>

        </section>

        {/* FILTERS */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Delivery Records
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Search customer orders and review their current status.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order or customer..."
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            >
              <option value="All">All Statuses</option>

              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

          </div>

        </section>

        {/* ORDERS TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5">

            <h2 className="font-bold text-slate-900">
              Orders for Delivery
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {loading
                ? "Loading records..."
                : `${filteredOrders.length} records displayed`}
            </p>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-4">Order ID</th>
                  <th className="px-4 py-4">Customer</th>
                  <th className="px-4 py-4">Customer ID</th>
                  <th className="px-4 py-4">Order Amount</th>
                  <th className="px-4 py-4">Order Status</th>
                  <th className="px-4 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      Loading orders from Supabase...
                    </td>
                  </tr>
                )}

                {!loading &&
                  !error &&
                  filteredOrders.map((order) => (
                    <tr
                      key={String(order.id)}
                      className="hover:bg-slate-50"
                    >

                      <td className="px-4 py-4 font-semibold text-blue-600">
                        {order.id}
                      </td>

                      <td className="px-4 py-4 font-medium">
                        {getCustomerName(order)}
                      </td>

                      <td className="px-4 py-4 text-slate-500">
                        {order.customer_id || "—"}
                      </td>

                      <td className="px-4 py-4 font-semibold">
                        {formatAmount(order.total_amount)}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                            order.status
                          )}`}
                        >
                          {order.status || "Not set"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          View Details
                        </button>
                      </td>

                    </tr>
                  ))}

                {!loading && !error && filteredOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      No orders found in the database.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* PENDING BACKEND FEATURES */}
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">

          <h2 className="font-bold text-slate-900">
            Delivery Integration Requirements
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            These features are not connected yet because their
            backend fields have not been confirmed.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">

            {[
              "Driver assignment and contact details",
              "Delivery destination and scheduled date",
              "Delivery status updates",
              "Proof of delivery photo and reference",
              "Cash and cheque collection records",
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

        <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
          © 2026 Universal Food Wholesale Management System
        </footer>

      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">

          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-xs text-slate-400">
                  Order Information
                </p>

                <h2 className="mt-1 break-all text-xl font-bold text-slate-900">
                  {selectedOrder.id}
                </h2>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="text-2xl text-slate-400 hover:text-slate-700"
                aria-label="Close"
              >
                ×
              </button>

            </div>

            <div className="mt-6 space-y-4">

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-400">
                  Customer
                </p>

                <p className="mt-1 font-semibold">
                  {getCustomerName(selectedOrder)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <p className="text-xs text-slate-400">
                    Customer ID
                  </p>

                  <p className="mt-1 break-all text-sm font-medium">
                    {selectedOrder.customer_id || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Created By
                  </p>

                  <p className="mt-1 break-all text-sm font-medium">
                    {selectedOrder.created_by || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Order Amount
                  </p>

                  <p className="mt-1 text-sm font-medium">
                    {formatAmount(selectedOrder.total_amount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Order Status
                  </p>

                  <span
                    className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                      selectedOrder.status
                    )}`}
                  >
                    {selectedOrder.status || "Not set"}
                  </span>
                </div>

              </div>

              <p className="border-t border-slate-100 pt-4 text-xs leading-5 text-slate-400">
                Driver, destination, ETA and proof-of-delivery
                information will be displayed after the deliveries
                backend is connected.
              </p>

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
