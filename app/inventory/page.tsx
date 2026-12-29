
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type InventoryProduct = {
  id: string | number;
  name: string;
  sku: string;
  unit: string | null;
  warehouse_id: string | number | null;
};

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryProduct[]>([]);
  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("All");
  const [selectedProduct, setSelectedProduct] =
    useState<InventoryProduct | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchInventory() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("products")
        .select("id, name, sku, unit, warehouse_id")
        .order("name", { ascending: true });

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
        setInventory([]);
      } else {
        setInventory((data || []) as InventoryProduct[]);
      }

      setLoading(false);
    }

    fetchInventory().catch((err) => {
      if (!active) return;

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load products from Supabase."
      );

      setInventory([]);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [reload]);

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.sku.toLowerCase().includes(search.toLowerCase()) ||
        String(item.warehouse_id || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const assigned =
        item.warehouse_id !== null &&
        String(item.warehouse_id).trim() !== "";

      const matchesWarehouse =
        warehouseFilter === "All" ||
        (warehouseFilter === "Assigned" && assigned) ||
        (warehouseFilter === "Unassigned" && !assigned);

      return matchesSearch && matchesWarehouse;
    });
  }, [inventory, search, warehouseFilter]);

  const assignedCount = inventory.filter(
    (item) =>
      item.warehouse_id !== null &&
      String(item.warehouse_id).trim() !== ""
  ).length;

  const unassignedCount = inventory.length - assignedCount;

  const totalProducts = inventory.length;

  function getWarehouseLabel(warehouseId: string | number | null) {
    if (warehouseId === null || String(warehouseId).trim() === "") {
      return "Not assigned";
    }

    return String(warehouseId);
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-800">

      {/* PAGE HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8">

        <div>
          <p className="text-xs text-slate-400">
            Universal Food / Warehouse
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Inventory Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View products and their warehouse assignments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
            Inventory Overview
          </span>

          <button
            onClick={() => setReload((value) => value + 1)}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

      </header>

      <div className="space-y-7 p-5 sm:p-8">

        {/* ERROR MESSAGE */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="font-semibold text-red-700">
              Could not load inventory products.
            </p>

            <p className="mt-1 text-sm text-red-600">
              {error}
            </p>
          </div>
        )}

        {/* DATABASE INFORMATION */}
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-800">
            Database-connected product records
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-700">
            Product name, SKU, unit and warehouse ID are loaded from
            the Supabase products table. Stock quantities and minimum
            levels will appear after the stock schema is connected.
          </p>
        </div>

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Products
            </p>

            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {loading ? "..." : totalProducts}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Products in database
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Assigned Products
            </p>

            <h2 className="mt-4 text-3xl font-bold text-blue-600">
              {loading ? "..." : assignedCount}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Products with warehouse ID
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Unassigned Products
            </p>

            <h2 className="mt-4 text-3xl font-bold text-orange-600">
              {loading ? "..." : unassignedCount}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Products without warehouse ID
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Product Records
            </p>

            <h2 className="mt-4 text-3xl font-bold text-emerald-600">
              {loading ? "..." : inventory.length}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Loaded from Supabase
            </p>
          </div>

        </section>

        {/* WAREHOUSE OVERVIEW */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">

          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Warehouse Assignment
                </p>

                <h3 className="mt-3 text-3xl font-bold text-blue-700">
                  {loading ? "..." : assignedCount} Products
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Products with a warehouse reference
                </p>
              </div>

              <span className="text-4xl">📦</span>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 to-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Pending Assignment
                </p>

                <h3 className="mt-3 text-3xl font-bold text-orange-700">
                  {loading ? "..." : unassignedCount} Products
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Products without a warehouse reference
                </p>
              </div>

              <span className="text-4xl">🏷️</span>
            </div>
          </div>

        </section>

        {/* FILTERS */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            <div>
              <h2 className="font-bold text-slate-900">
                Product Inventory
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Search products and review warehouse assignments.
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
                onChange={(event) =>
                  setWarehouseFilter(event.target.value)
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Products</option>
                <option value="Assigned">Assigned</option>
                <option value="Unassigned">Unassigned</option>
              </select>

            </div>
          </div>
        </section>

        {/* INVENTORY TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Inventory Details
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {loading
                ? "Loading products..."
                : `${filteredInventory.length} products displayed`}
            </p>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">SKU</th>
                  <th className="px-6 py-4">Unit</th>
                  <th className="px-6 py-4">Warehouse ID</th>
                  <th className="px-6 py-4">Assignment</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      Loading inventory from Supabase...
                    </td>
                  </tr>
                )}

                {!loading &&
                  !error &&
                  filteredInventory.map((item) => {
                    const assigned =
                      item.warehouse_id !== null &&
                      String(item.warehouse_id).trim() !== "";

                    return (
                      <tr
                        key={String(item.id)}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800">
                            {item.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            ID: {item.id}
                          </p>
                        </td>

                        <td className="px-6 py-4 font-medium text-slate-600">
                          {item.sku}
                        </td>

                        <td className="px-6 py-4 text-slate-600">
                          {item.unit || "—"}
                        </td>

                        <td className="px-6 py-4 text-slate-600">
                          {getWarehouseLabel(item.warehouse_id)}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              assigned
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {assigned ? "Assigned" : "Not Assigned"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() => setSelectedProduct(item)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                {!loading && !error && filteredInventory.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      No inventory products found.
                    </td>
                  </tr>
                )}

                {!loading && error && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      Inventory could not be loaded.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        </section>

        {/* STOCK SCHEMA NOTICE */}
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-xl text-orange-600">
              !
            </span>

            <div>
              <h2 className="font-bold text-slate-900">
                Stock Quantity Management
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Additional database fields are required.
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-600">
            Live stock quantities, UK and Ireland stock breakdown,
            minimum stock alerts and Add/Remove Stock operations are
            not enabled because their database fields have not yet
            been confirmed.
          </p>

        </section>

        <footer className="border-t border-slate-200 pt-5 text-xs text-slate-400">
          © 2026 Universal Food Wholesale Management System
        </footer>

      </div>

      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">

          <div className="my-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between">

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Product Details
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

            <div className="mt-6 space-y-4">

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Product ID</p>

                <p className="mt-1 break-all font-semibold text-slate-800">
                  {selectedProduct.id}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Product Name</p>

                <p className="mt-1 font-semibold">
                  {selectedProduct.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">SKU</p>

                <p className="mt-1 font-semibold">
                  {selectedProduct.sku}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Unit</p>

                <p className="mt-1 font-semibold">
                  {selectedProduct.unit || "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Warehouse ID</p>

                <p className="mt-1 break-all font-semibold">
                  {getWarehouseLabel(selectedProduct.warehouse_id)}
                </p>
              </div>

            </div>

            <button
              onClick={() => setSelectedProduct(null)}
              className="mt-6 w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>

          </div>
        </div>
      )}

    </main>
  );
}
