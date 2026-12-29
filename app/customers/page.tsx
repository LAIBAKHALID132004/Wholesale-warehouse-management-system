
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Customer = {
  id: string;
  business_name: string;
  credit_limit: number | null;
  current_balance: number | null;
  created_at: string;
};

type CustomerOrder = {
  customer_id: string;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orderCounts, setOrderCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCustomers() {
      setLoading(true);
      setError("");

      const { data: customerData, error: customerError } =
        await supabase
          .from("customers")
          .select("id, business_name, credit_limit, current_balance, created_at")
          .order("created_at", { ascending: false });

      if (customerError) {
        setError(customerError.message);
        setLoading(false);
        return;
      }

      const customerList = (customerData || []) as Customer[];
      setCustomers(customerList);

      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .select("customer_id");

      if (!orderError && orderData) {
        const counts: Record<string, number> = {};

        (orderData as CustomerOrder[]).forEach((order) => {
          const id = String(order.customer_id);
          counts[id] = (counts[id] || 0) + 1;
        });

        setOrderCounts(counts);
      }

      setLoading(false);
    }

    fetchCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) =>
      customer.business_name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      customer.id.toLowerCase().includes(search.toLowerCase())
    );
  }, [customers, search]);

  const selectedCustomer = customers.find(
    (customer) => customer.id === selectedId
  );

  const totalCustomers = customers.length;

  const totalCredit = customers.reduce(
    (sum, customer) => sum + Number(customer.credit_limit || 0),
    0
  );

  const totalBalance = customers.reduce(
    (sum, customer) => sum + Number(customer.current_balance || 0),
    0
  );

  const totalOrders = Object.values(orderCounts).reduce(
    (sum, count) => sum + count,
    0
  );

  const formatAmount = (amount: number | null) =>
    Number(amount || 0).toLocaleString("en-GB", {
      maximumFractionDigits: 2,
    });

  return (
    <main className="min-h-screen bg-slate-50 p-5 text-slate-800 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-400">
              Universal Food / Management
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-900">
              Customers Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage registered wholesale customers.
            </p>
          </div>

          <span className="rounded-xl bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Customer Directory
          </span>
        </header>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <strong>Database Error:</strong> {error}
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Customers</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {loading ? "..." : totalCustomers}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Registered customer accounts
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Credit Limit</p>
            <p className="mt-3 text-3xl font-bold text-blue-600">
              {loading ? "..." : formatAmount(totalCredit)}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Combined customer credit limits
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Current Balance</p>
            <p className="mt-3 text-3xl font-bold text-orange-600">
              {loading ? "..." : formatAmount(totalBalance)}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Combined customer balances
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Orders</p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {loading ? "..." : totalOrders}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Orders linked to customers
            </p>
          </div>

        </section>

        {/* CUSTOMER TABLE */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Customer Directory
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Live customer records from Supabase.
            </p>
          </div>

          {/* SEARCH */}
          <div className="mb-5">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer name or ID..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-4">Customer ID</th>
                  <th className="px-4 py-4">Business Name</th>
                  <th className="px-4 py-4">Credit Limit</th>
                  <th className="px-4 py-4">Current Balance</th>
                  <th className="px-4 py-4">Orders</th>
                  <th className="px-4 py-4">Created At</th>
                  <th className="px-4 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                      Loading customers from Supabase...
                    </td>
                  </tr>
                )}

                {!loading && !error && filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="transition hover:bg-slate-50">

                    <td className="px-4 py-4 font-semibold text-blue-600">
                      {customer.id}
                    </td>

                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {customer.business_name}
                    </td>

                    <td className="px-4 py-4">
                      {formatAmount(customer.credit_limit)}
                    </td>

                    <td className="px-4 py-4 font-semibold">
                      {formatAmount(customer.current_balance)}
                    </td>

                    <td className="px-4 py-4">
                      {orderCounts[String(customer.id)] || 0}
                    </td>

                    <td className="px-4 py-4 text-slate-500">
                      {customer.created_at
                        ? new Date(customer.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => setSelectedId(customer.id)}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        View Details
                      </button>
                    </td>

                  </tr>
                ))}

                {!loading && !error && filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                      No customers found in the database.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        </section>

        {/* CUSTOMER DETAILS MODAL */}
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">

            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">
                    Customer Information
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    {selectedCustomer.business_name}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedId(null)}
                  aria-label="Close"
                  className="text-2xl text-slate-400 hover:text-slate-700"
                >
                  ×
                </button>
              </div>

              <div className="mt-6 space-y-4">

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Customer ID</p>
                  <p className="mt-1 break-all font-semibold">
                    {selectedCustomer.id}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">

                  <div>
                    <p className="text-xs text-slate-400">Credit Limit</p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatAmount(selectedCustomer.credit_limit)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Current Balance</p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatAmount(selectedCustomer.current_balance)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Total Orders</p>
                    <p className="mt-1 text-sm font-semibold">
                      {orderCounts[String(selectedCustomer.id)] || 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Created At</p>
                    <p className="mt-1 text-sm font-semibold">
                      {selectedCustomer.created_at
                        ? new Date(selectedCustomer.created_at).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>

                </div>
              </div>

              <button
                onClick={() => setSelectedId(null)}
                className="mt-7 w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

            </div>
          </div>
        )}

        <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
          Universal Food • Customer Management
        </footer>

      </div>
    </main>
  );
}
