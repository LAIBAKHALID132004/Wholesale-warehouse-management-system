
"use client";

import { useMemo, useState, type FormEvent } from "react";

type Warehouse = "UK" | "Ireland";

type InventoryProduct = {
  id: number;
  name: string;
  sku: string;
  category: string;
  ukStock: number;
  irelandStock: number;
  minimumStock: number;
};

const initialInventory: InventoryProduct[] = [
  { id: 1, name: "Basmati Rice", sku: "PRD-001", category: "Grains", ukStock: 50, irelandStock: 30, minimumStock: 15 },
  { id: 2, name: "Cooking Oil", sku: "PRD-002", category: "Oils", ukStock: 30, irelandStock: 20, minimumStock: 15 },
  { id: 3, name: "White Sugar", sku: "PRD-003", category: "Groceries", ukStock: 40, irelandStock: 25, minimumStock: 15 },
  { id: 4, name: "Wheat Flour", sku: "PRD-004", category: "Grains", ukStock: 25, irelandStock: 15, minimumStock: 15 },
];

export default function InventoryPage() {
  const [inventory, setInventory] = useState(initialInventory);
  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState<InventoryProduct | null>(null);
  const [warehouse, setWarehouse] = useState<Warehouse>("UK");
  const [action, setAction] = useState<"Add" | "Remove">("Add");
  const [quantity, setQuantity] = useState("1");
  const [message, setMessage] = useState("");

  const totalUK = inventory.reduce((sum, item) => sum + item.ukStock, 0);
  const totalIreland = inventory.reduce((sum, item) => sum + item.irelandStock, 0);
  const totalStock = totalUK + totalIreland;

  const lowStockCount = inventory.filter(
    (item) => item.ukStock <= item.minimumStock || item.irelandStock <= item.minimumStock
  ).length;

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.sku.toLowerCase().includes(search.toLowerCase());

      const ukLow = item.ukStock <= item.minimumStock;
      const irelandLow = item.irelandStock <= item.minimumStock;
      const matchesWarehouse =
        warehouseFilter === "All" ||
        (warehouseFilter === "UK" && item.ukStock >= 0) ||
        (warehouseFilter === "Ireland" && item.irelandStock >= 0);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Low Stock" && (ukLow || irelandLow)) ||
        (statusFilter === "In Stock" && !ukLow && !irelandLow);

      return matchesSearch && matchesWarehouse && matchesStatus;
    });
  }, [inventory, search, warehouseFilter, statusFilter]);

  function openAdjustment(product: InventoryProduct, location: Warehouse) {
    setSelectedProduct(product);
    setWarehouse(location);
    setAction("Add");
    setQuantity("1");
    setMessage("");
  }

  function handleAdjustment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedProduct) return;

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      setMessage("Enter a valid positive whole number.");
      return;
    }

    const currentStock =
      warehouse === "UK"
        ? selectedProduct.ukStock
        : selectedProduct.irelandStock;

    if (action === "Remove" && amount > currentStock) {
      setMessage("There is not enough stock available to remove.");
      return;
    }

    setInventory((current) =>
      current.map((item) => {
        if (item.id !== selectedProduct.id) return item;

        const change = action === "Add" ? amount : -amount;

        return warehouse === "UK"
          ? { ...item, ukStock: item.ukStock + change }
          : { ...item, irelandStock: item.irelandStock + change };
      })
    );

    setSelectedProduct(null);
    setMessage("");
  }

  function getStockStatus(stock: number, minimum: number) {
    if (stock === 0) {
      return { label: "Out of Stock", style: "bg-red-100 text-red-700" };
    }

    if (stock <= minimum) {
      return { label: "Low Stock", style: "bg-orange-100 text-orange-700" };
    }

    return { label: "In Stock", style: "bg-emerald-100 text-emerald-700" };
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-800">

      {/* PAGE HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
        <div>
          <p className="text-xs text-slate-400">Universal Food / Warehouse</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Inventory Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor and manage stock across UK and Ireland warehouses.
          </p>
        </div>

        <span className="rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
          Inventory Overview
        </span>
      </header>

      <div className="space-y-7 p-5 sm:p-8">

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Stock Units</p>
            <h2 className="mt-4 text-3xl font-bold text-slate-900">{totalStock}</h2>
            <p className="mt-2 text-xs text-slate-400">Combined warehouse stock</p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">🇬🇧 UK Warehouse</p>
            <h2 className="mt-4 text-3xl font-bold text-blue-600">{totalUK}</h2>
            <p className="mt-2 text-xs text-slate-400">Available stock units</p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">🇮🇪 Ireland Warehouse</p>
            <h2 className="mt-4 text-3xl font-bold text-emerald-600">{totalIreland}</h2>
            <p className="mt-2 text-xs text-slate-400">Available stock units</p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Low Stock Products</p>
            <h2 className="mt-4 text-3xl font-bold text-orange-600">{lowStockCount}</h2>
            <p className="mt-2 text-xs text-slate-400">Products needing attention</p>
          </div>

        </section>

        {/* WAREHOUSE CARDS */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">

          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-700">🇬🇧 United Kingdom</p>
                <h3 className="mt-3 text-3xl font-bold text-blue-700">{totalUK} Units</h3>
                <p className="mt-1 text-xs text-slate-500">UK warehouse inventory</p>
              </div>
              <span className="text-4xl">📦</span>
            </div>
            <div className="mt-5 h-2 rounded-full bg-blue-100">
              <div
                className="h-2 rounded-full bg-blue-500"
                style={{ width: `${totalStock ? (totalUK / totalStock) * 100 : 0}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-700">🇮🇪 Ireland</p>
                <h3 className="mt-3 text-3xl font-bold text-emerald-700">{totalIreland} Units</h3>
                <p className="mt-1 text-xs text-slate-500">Ireland warehouse inventory</p>
              </div>
              <span className="text-4xl">📦</span>
            </div>
            <div className="mt-5 h-2 rounded-full bg-emerald-100">
              <div
                className="h-2 rounded-full bg-emerald-500"
                style={{ width: `${totalStock ? (totalIreland / totalStock) * 100 : 0}%` }}
              />
            </div>
          </div>

        </section>

        {/* FILTERS */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Warehouse Stock</h2>
              <p className="mt-1 text-xs text-slate-400">
                Search products and review their stock levels.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search product or SKU..."
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />

              <select
                value={warehouseFilter}
                onChange={(event) => setWarehouseFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Warehouses</option>
                <option value="UK">United Kingdom</option>
                <option value="Ireland">Ireland</option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Statuses</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
              </select>
            </div>
          </div>
        </section>

        {/* INVENTORY TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">Inventory Details</h2>
            <p className="mt-1 text-xs text-slate-400">
              {filteredInventory.length} products displayed
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">UK Stock</th>
                  <th className="px-6 py-4">Ireland Stock</th>
                  <th className="px-6 py-4">Total Stock</th>
                  <th className="px-6 py-4">Minimum Level</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredInventory.map((item) => {
                  const ukStatus = getStockStatus(item.ukStock, item.minimumStock);
                  const irelandStatus = getStockStatus(item.irelandStock, item.minimumStock);
                  const hasLowStock =
                    item.ukStock <= item.minimumStock ||
                    item.irelandStock <= item.minimumStock;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">{item.name}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {item.sku} · {item.category}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-700">{item.ukStock} units</p>
                        <span className={`mt-1 inline-block rounded-full px-2 py-1 text-[10px] font-semibold ${ukStatus.style}`}>
                          {ukStatus.label}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-700">{item.irelandStock} units</p>
                        <span className={`mt-1 inline-block rounded-full px-2 py-1 text-[10px] font-semibold ${irelandStatus.style}`}>
                          {irelandStatus.label}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-bold text-slate-800">
                        {item.ukStock + item.irelandStock}
                      </td>

                      <td className="px-6 py-4 text-slate-500">
                        {item.minimumStock} units
                      </td>

                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          hasLowStock
                            ? "bg-orange-50 text-orange-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}>
                          {hasLowStock ? "Attention Needed" : "Healthy"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openAdjustment(item, "UK")}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            UK ±
                          </button>
                          <button
                            onClick={() => openAdjustment(item, "Ireland")}
                            className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            IE ±
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredInventory.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      No inventory products found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        </section>

        {/* LOW STOCK ALERTS */}
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-xl text-orange-600">!</span>
            <div>
              <h2 className="font-bold text-slate-900">Low Stock Monitoring</h2>
              <p className="mt-1 text-xs text-slate-400">
                Products with stock at or below their minimum level.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {inventory.filter(
              (item) =>
                item.ukStock <= item.minimumStock ||
                item.irelandStock <= item.minimumStock
            ).map((item) => (
              <div key={item.id} className="rounded-xl bg-orange-50/70 p-4">
                <p className="font-semibold text-slate-800">{item.name}</p>
                {item.ukStock <= item.minimumStock && (
                  <p className="mt-2 text-xs text-blue-700">
                    🇬🇧 UK: {item.ukStock} units
                  </p>
                )}
                {item.irelandStock <= item.minimumStock && (
                  <p className="mt-2 text-xs text-emerald-700">
                    🇮🇪 Ireland: {item.irelandStock} units
                  </p>
                )}
              </div>
            ))}

            {lowStockCount === 0 && (
              <p className="text-sm text-emerald-700">No low-stock products.</p>
            )}
          </div>
        </section>

        <footer className="border-t border-slate-200 pt-5 text-xs text-slate-400">
          © 2026 Universal Food Wholesale Management System
        </footer>

      </div>

      {/* STOCK ADJUSTMENT MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Adjust Stock
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {selectedProduct.name}
                </p>
              </div>

              <button
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg bg-slate-100 px-3 py-2 text-slate-500 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdjustment} className="mt-6 space-y-5">

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Selected Warehouse</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {warehouse === "UK" ? "🇬🇧 United Kingdom" : "🇮🇪 Ireland"}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Current stock: {warehouse === "UK" ? selectedProduct.ukStock : selectedProduct.irelandStock} units
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Adjustment Type
                </label>
                <select
                  value={action}
                  onChange={(event) => setAction(event.target.value as "Add" | "Remove")}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Add">Add Stock</option>
                  <option value="Remove">Remove Stock</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Quantity (whole units)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {message && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {message}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Confirm Adjustment
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </main>
  );
}
