
"use client";

import { useMemo, useState } from "react";

type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: "United Kingdom" | "Ireland";
  city: string;
  orders: number;
  status: "Active" | "Inactive";
};

const initialCustomers: Customer[] = [
  {
    id: "CUS-001",
    name: "Fresh Foods Ltd",
    email: "orders@freshfoods.co.uk",
    phone: "+44 7700 900111",
    country: "United Kingdom",
    city: "London",
    orders: 12,
    status: "Active",
  },
  {
    id: "CUS-002",
    name: "Green Market",
    email: "info@greenmarket.ie",
    phone: "+353 85 123 4567",
    country: "Ireland",
    city: "Dublin",
    orders: 8,
    status: "Active",
  },
  {
    id: "CUS-003",
    name: "Daily Needs Store",
    email: "contact@dailyneeds.co.uk",
    phone: "+44 7700 900222",
    country: "United Kingdom",
    city: "Manchester",
    orders: 15,
    status: "Active",
  },
  {
    id: "CUS-004",
    name: "Irish Grocery Hub",
    email: "sales@irishgrocery.ie",
    phone: "+353 86 234 5678",
    country: "Ireland",
    city: "Cork",
    orders: 5,
    status: "Inactive",
  },
  {
    id: "CUS-005",
    name: "City Wholesale",
    email: "hello@citywholesale.co.uk",
    phone: "+44 7700 900333",
    country: "United Kingdom",
    city: "Birmingham",
    orders: 10,
    status: "Active",
  },
  {
    id: "CUS-006",
    name: "Atlantic Retail",
    email: "info@atlanticretail.ie",
    phone: "+353 87 345 6789",
    country: "Ireland",
    city: "Galway",
    orders: 6,
    status: "Active",
  },
];

export default function CustomersPage() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedCustomer = customers.find(
    (customer) => customer.id === selectedId
  );

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesSearch =
        customer.name.toLowerCase().includes(search.toLowerCase()) ||
        customer.id.toLowerCase().includes(search.toLowerCase()) ||
        customer.email.toLowerCase().includes(search.toLowerCase()) ||
        customer.city.toLowerCase().includes(search.toLowerCase());

      const matchesCountry =
        countryFilter === "All" || customer.country === countryFilter;

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      return matchesSearch && matchesCountry && matchesStatus;
    });
  }, [customers, search, countryFilter, statusFilter]);

  const toggleStatus = (id: string) => {
    setCustomers((current) =>
      current.map((customer) =>
        customer.id === id
          ? {
              ...customer,
              status:
                customer.status === "Active" ? "Inactive" : "Active",
            }
          : customer
      )
    );
  };

  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(
    (c) => c.status === "Active"
  ).length;
  const inactiveCustomers = customers.filter(
    (c) => c.status === "Inactive"
  ).length;
  const ukCustomers = customers.filter(
    (c) => c.country === "United Kingdom"
  ).length;
  const irelandCustomers = customers.filter(
    (c) => c.country === "Ireland"
  ).length;
  const totalOrders = customers.reduce(
    (total, customer) => total + customer.orders,
    0
  );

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
              Manage wholesale customers across the UK and Ireland.
            </p>
          </div>

          <span className="rounded-xl bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Customer Directory
          </span>
        </header>

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Customers</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {totalCustomers}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Registered customers
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Customers</p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {activeCustomers}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Currently active accounts
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Inactive Customers</p>
            <p className="mt-3 text-3xl font-bold text-orange-600">
              {inactiveCustomers}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Inactive accounts
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Customer Orders</p>
            <p className="mt-3 text-3xl font-bold text-blue-600">
              {totalOrders}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Sample order history
            </p>
          </div>
        </section>

        {/* COUNTRY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              🇬🇧 United Kingdom Customers
            </p>
            <p className="mt-2 text-2xl font-bold">{ukCustomers}</p>
            <p className="mt-1 text-xs text-slate-400">
              Customers registered in the UK
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              🇮🇪 Ireland Customers
            </p>
            <p className="mt-2 text-2xl font-bold">{irelandCustomers}</p>
            <p className="mt-1 text-xs text-slate-400">
              Customers registered in Ireland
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
              Search, filter and view customer information.
            </p>
          </div>

          {/* FILTERS */}
          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, email or city..."
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />

            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            >
              <option value="All">All Countries</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="Ireland">Ireland</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            >
              <option value="All">All Account Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-4">Customer ID</th>
                  <th className="px-4 py-4">Customer Name</th>
                  <th className="px-4 py-4">Country</th>
                  <th className="px-4 py-4">City</th>
                  <th className="px-4 py-4">Orders</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 font-semibold text-blue-600">
                      {customer.id}
                    </td>

                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {customer.name}
                      <p className="mt-1 text-xs font-normal text-slate-400">
                        {customer.email}
                      </p>
                    </td>

                    <td className="px-4 py-4">{customer.country}</td>
                    <td className="px-4 py-4">{customer.city}</td>
                    <td className="px-4 py-4 font-semibold">
                      {customer.orders}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          customer.status === "Active"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {customer.status}
                      </span>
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

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      No customers found.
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
                  <p className="text-xs text-slate-400">Customer Information</p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    {selectedCustomer.name}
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
                  <p className="mt-1 font-semibold">{selectedCustomer.id}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Email</p>
                    <p className="mt-1 break-all text-sm font-medium">
                      {selectedCustomer.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Phone</p>
                    <p className="mt-1 text-sm font-medium">
                      {selectedCustomer.phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Country</p>
                    <p className="mt-1 text-sm font-medium">
                      {selectedCustomer.country}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">City</p>
                    <p className="mt-1 text-sm font-medium">
                      {selectedCustomer.city}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Total Orders</p>
                    <p className="mt-1 text-sm font-medium">
                      {selectedCustomer.orders}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Account Status</p>
                    <p className="mt-1 text-sm font-semibold">
                      {selectedCustomer.status}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={() => toggleStatus(selectedCustomer.id)}
                  className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold text-white ${
                    selectedCustomer.status === "Active"
                      ? "bg-orange-500 hover:bg-orange-600"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  {selectedCustomer.status === "Active"
                    ? "Deactivate Account"
                    : "Activate Account"}
                </button>

                <button
                  onClick={() => setSelectedId(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
          Universal Food • Customer Management • Sprint 2
        </footer>
      </div>
    </main>
  );
}
