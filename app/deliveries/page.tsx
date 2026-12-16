
"use client";

import { useMemo, useState } from "react";

type DeliveryStatus = "Pending" | "Dispatched" | "In Transit" | "Delivered";

type Delivery = {
  id: string;
  orderId: string;
  customer: string;
  country: "United Kingdom" | "Ireland";
  driver: string;
  phone: string;
  destination: string;
  date: string;
  status: DeliveryStatus;
  podReference: string;
};

const initialDeliveries: Delivery[] = [
  {
    id: "DEL-001",
    orderId: "ORD-1001",
    customer: "Fresh Foods Ltd",
    country: "United Kingdom",
    driver: "James Wilson",
    phone: "+44 7700 900111",
    destination: "London, UK",
    date: "2026-12-15",
    status: "Pending",
    podReference: "",
  },
  {
    id: "DEL-002",
    orderId: "ORD-1002",
    customer: "Green Market",
    country: "Ireland",
    driver: "Patrick Murphy",
    phone: "+353 85 123 4567",
    destination: "Dublin, Ireland",
    date: "2026-12-15",
    status: "In Transit",
    podReference: "",
  },
  {
    id: "DEL-003",
    orderId: "ORD-1003",
    customer: "Daily Needs Store",
    country: "United Kingdom",
    driver: "Thomas Brown",
    phone: "+44 7700 900222",
    destination: "Manchester, UK",
    date: "2026-12-14",
    status: "Delivered",
    podReference: "POD-001",
  },
  {
    id: "DEL-004",
    orderId: "ORD-1004",
    customer: "Irish Grocery Hub",
    country: "Ireland",
    driver: "Sean Kelly",
    phone: "+353 86 234 5678",
    destination: "Cork, Ireland",
    date: "2026-12-16",
    status: "Dispatched",
    podReference: "",
  },
  {
    id: "DEL-005",
    orderId: "ORD-1005",
    customer: "City Wholesale",
    country: "United Kingdom",
    driver: "David Clark",
    phone: "+44 7700 900333",
    destination: "Birmingham, UK",
    date: "2026-12-16",
    status: "Pending",
    podReference: "",
  },
];

const statusStyles: Record<DeliveryStatus, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Dispatched: "bg-blue-100 text-blue-700",
  "In Transit": "bg-violet-100 text-violet-700",
  Delivered: "bg-emerald-100 text-emerald-700",
};

export default function DeliveriesPage() {
  const [deliveries, setDeliveries] = useState(initialDeliveries);
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [podInput, setPodInput] = useState("");

  const selectedDelivery = deliveries.find((d) => d.id === selectedId);

  const filteredDeliveries = useMemo(() => {
    return deliveries.filter((d) => {
      const matchesSearch =
        d.id.toLowerCase().includes(search.toLowerCase()) ||
        d.orderId.toLowerCase().includes(search.toLowerCase()) ||
        d.customer.toLowerCase().includes(search.toLowerCase()) ||
        d.driver.toLowerCase().includes(search.toLowerCase());

      const matchesCountry =
        countryFilter === "All" || d.country === countryFilter;

      const matchesStatus =
        statusFilter === "All" || d.status === statusFilter;

      return matchesSearch && matchesCountry && matchesStatus;
    });
  }, [deliveries, search, countryFilter, statusFilter]);

  const updateStatus = (id: string, status: DeliveryStatus) => {
    setDeliveries((current) =>
      current.map((d) => (d.id === id ? { ...d, status } : d))
    );
  };

  const savePOD = () => {
    if (!selectedDelivery || !podInput.trim()) {
      alert("Please enter a POD reference.");
      return;
    }

    setDeliveries((current) =>
      current.map((d) =>
        d.id === selectedDelivery.id
          ? {
              ...d,
              podReference: podInput.trim(),
              status: "Delivered",
            }
          : d
      )
    );

    setSelectedId(null);
    setPodInput("");
  };

  const openDetails = (delivery: Delivery) => {
    setSelectedId(delivery.id);
    setPodInput(delivery.podReference);
  };

  const total = deliveries.length;
  const pending = deliveries.filter((d) => d.status === "Pending").length;
  const inTransit = deliveries.filter(
    (d) => d.status === "In Transit"
  ).length;
  const delivered = deliveries.filter(
    (d) => d.status === "Delivered"
  ).length;

  const ukCount = deliveries.filter(
    (d) => d.country === "United Kingdom"
  ).length;
  const irelandCount = deliveries.filter(
    (d) => d.country === "Ireland"
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 p-5 text-slate-800 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-400">
              Universal Food / Operations
            </p>
            <h1 className="mt-1 text-3xl font-bold text-slate-900">
              Deliveries Management
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Track deliveries, drivers and proof of delivery.
            </p>
          </div>
          <span className="rounded-xl bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Delivery Operations
          </span>
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Deliveries", value: total, color: "text-slate-900" },
            { label: "Pending", value: pending, color: "text-amber-600" },
            { label: "In Transit", value: inTransit, color: "text-violet-600" },
            { label: "Delivered", value: delivered, color: "text-emerald-600" },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className={`mt-3 text-3xl font-bold ${card.color}`}>
                {card.value}
              </p>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">🇬🇧 United Kingdom</p>
            <p className="mt-2 text-2xl font-bold">{ukCount} Deliveries</p>
            <p className="mt-1 text-xs text-slate-400">UK warehouse deliveries</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">🇮🇪 Ireland</p>
            <p className="mt-2 text-2xl font-bold">{irelandCount} Deliveries</p>
            <p className="mt-1 text-xs text-slate-400">Ireland warehouse deliveries</p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-bold">Delivery Records</h2>
            <p className="mt-1 text-sm text-slate-400">
              Search and manage delivery information.
            </p>
          </div>

          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search delivery, order, customer or driver..."
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 md:col-span-1"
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
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Dispatched">Dispatched</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-4">Delivery ID</th>
                  <th className="px-4 py-4">Customer</th>
                  <th className="px-4 py-4">Country</th>
                  <th className="px-4 py-4">Driver</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">POD</th>
                  <th className="px-4 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDeliveries.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4 font-semibold text-blue-600">{d.id}</td>
                    <td className="px-4 py-4 font-medium">{d.customer}</td>
                    <td className="px-4 py-4">{d.country}</td>
                    <td className="px-4 py-4">{d.driver}</td>
                    <td className="px-4 py-4">{d.date}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[d.status]}`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {d.podReference ? (
                        <span className="text-emerald-700">{d.podReference}</span>
                      ) : (
                        <span className="text-slate-400">Not available</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => openDetails(d)}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredDeliveries.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                      No deliveries found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {selectedDelivery && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Delivery Details</h2>
                <button
                  onClick={() => setSelectedId(null)}
                  className="text-2xl text-slate-400 hover:text-slate-700"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-400">Delivery ID</p>
                  <p className="mt-1 font-semibold">{selectedDelivery.id}</p>
                </div>
                <div>
                  <p className="text-slate-400">Order ID</p>
                  <p className="mt-1 font-semibold">{selectedDelivery.orderId}</p>
                </div>
                <div>
                  <p className="text-slate-400">Customer</p>
                  <p className="mt-1 font-semibold">{selectedDelivery.customer}</p>
                </div>
                <div>
                  <p className="text-slate-400">Warehouse</p>
                  <p className="mt-1 font-semibold">{selectedDelivery.country}</p>
                </div>
                <div>
                  <p className="text-slate-400">Driver</p>
                  <p className="mt-1 font-semibold">{selectedDelivery.driver}</p>
                </div>
                <div>
                  <p className="text-slate-400">Driver Phone</p>
                  <p className="mt-1 font-semibold">{selectedDelivery.phone}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-400">Destination</p>
                  <p className="mt-1 font-semibold">{selectedDelivery.destination}</p>
                </div>
              </div>

              <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold">Update Delivery Status</label>
                  <select
                    value={selectedDelivery.status}
                    onChange={(e) => updateStatus(selectedDelivery.id, e.target.value as DeliveryStatus)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  >
                    <option>Pending</option>
                    <option>Dispatched</option>
                    <option>In Transit</option>
                    <option>Delivered</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">Proof of Delivery Reference</label>
                  <input
                    value={podInput}
                    onChange={(e) => setPodInput(e.target.value)}
                    placeholder="Enter POD reference"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                  <p className="mt-2 text-xs text-slate-400">
                    Demo reference only. Actual POD photos must come from the driver app.
                  </p>
                </div>

                <button
                  onClick={savePOD}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Save POD and Mark Delivered
                </button>
              </div>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-slate-400">
          Universal Food • Delivery Management • Sample frontend data
        </p>
      </div>
    </main>
  );
}
