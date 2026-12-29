
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string | number;
  name: string;
  sku: string | null;
  unit: string | null;
  warehouse_id: string | null;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("products")
        .select("id, name, sku, unit, warehouse_id")
        .order("name", { ascending: true });

      if (error) {
        setError(error.message);
        setProducts([]);
      } else {
        setProducts(data ?? []);
      }

      setLoading(false);
    }

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const term = search.toLowerCase();

    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        (product.sku ?? "").toLowerCase().includes(term)
    );
  }, [products, search]);

  const assignedWarehouse = products.filter(
    (product) => product.warehouse_id
  ).length;

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-800">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
        <div>
          <p className="text-xs text-slate-400">
            Universal Food / Catalogue
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Products Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Products loaded from your Supabase database.
          </p>
        </div>

        <span className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          Live Database
        </span>
      </header>

      <div className="space-y-7 p-5 sm:p-8">
        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Products</p>
            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {loading ? "..." : products.length}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Products in Supabase
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Assigned Warehouses</p>
            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {loading ? "..." : assignedWarehouse}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Products with a warehouse ID
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Unassigned Warehouses</p>
            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {loading ? "..." : products.length - assignedWarehouse}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Products without a warehouse ID
            </p>
          </div>
        </div>

        {/* WAREHOUSE INFORMATION */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex items-center justify-between rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-5">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                🇬🇧 United Kingdom
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Warehouse information will appear when warehouse records
                are mapped.
              </p>
            </div>
            <span className="text-3xl">📦</span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-white p-5">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                🇮🇪 Ireland
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Warehouse information will appear when warehouse records
                are mapped.
              </p>
            </div>
            <span className="text-3xl">📦</span>
          </div>
        </div>

        {/* SEARCH */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-slate-900">
                Product Catalogue
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Search products stored in the database.
              </p>
            </div>

            <input
              type="text"
              placeholder="Search product or SKU..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white sm:w-72"
            />
          </div>
        </div>

        {/* DATABASE STATUS */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-semibold">Could not load products.</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {/* PRODUCTS TABLE */}
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">All Products</h2>
            <p className="mt-1 text-xs text-slate-400">
              {loading
                ? "Loading database records..."
                : `${filteredProducts.length} products displayed`}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">SKU</th>
                  <th className="px-6 py-4 font-semibold">Unit</th>
                  <th className="px-6 py-4 font-semibold">Warehouse ID</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      Loading products from Supabase...
                    </td>
                  </tr>
                )}

                {!loading &&
                  !error &&
                  filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg">
                            📦
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              ID: {product.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {product.sku || "—"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {product.unit || "—"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {product.warehouse_id || "Not assigned"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            product.warehouse_id
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-orange-50 text-orange-700"
                          }`}
                        >
                          {product.warehouse_id
                            ? "Assigned"
                            : "Unassigned"}
                        </span>
                      </td>
                    </tr>
                  ))}

                {!loading && !error && filteredProducts.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      {products.length === 0
                        ? "No products found in the Supabase products table."
                        : "No matching products. Try another search."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="border-t border-slate-200 pt-5 text-xs text-slate-400">
          © 2026 Universal Food Wholesale Management System
        </footer>
      </div>
    </main>
  );
}
