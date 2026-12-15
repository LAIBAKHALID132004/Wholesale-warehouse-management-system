
"use client";

import { useMemo, useState } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  sku: string;
  ukPrice: number;
  irelandPrice: number;
  ukStock: number;
  irelandStock: number;
};

type ProductForm = Omit<Product, "id">;

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Basmati Rice",
    category: "Grains",
    sku: "PRD-001",
    ukPrice: 2.5,
    irelandPrice: 2.9,
    ukStock: 50,
    irelandStock: 30,
  },
  {
    id: 2,
    name: "Cooking Oil",
    category: "Oils",
    sku: "PRD-002",
    ukPrice: 1.2,
    irelandPrice: 1.4,
    ukStock: 30,
    irelandStock: 20,
  },
  {
    id: 3,
    name: "White Sugar",
    category: "Groceries",
    sku: "PRD-003",
    ukPrice: 1.5,
    irelandPrice: 1.7,
    ukStock: 40,
    irelandStock: 25,
  },
  {
    id: 4,
    name: "Wheat Flour",
    category: "Grains",
    sku: "PRD-004",
    ukPrice: 1.8,
    irelandPrice: 2.0,
    ukStock: 25,
    irelandStock: 15,
  },
];

const emptyForm: ProductForm = {
  name: "",
  category: "Grains",
  sku: "",
  ukPrice: 0,
  irelandPrice: 0,
  ukStock: 0,
  irelandStock: 0,
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);

  const categories = [
    "All",
    ...Array.from(new Set(products.map((product) => product.category))),
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.sku.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  const totalStock = products.reduce(
    (total, product) => total + product.ukStock + product.irelandStock,
    0
  );

  const lowStock = products.filter(
    (product) => product.ukStock < 15 || product.irelandStock < 15
  ).length;

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      sku: product.sku,
      ukPrice: product.ukPrice,
      irelandPrice: product.irelandPrice,
      ukStock: product.ukStock,
      irelandStock: product.irelandStock,
    });
    setShowForm(true);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim() || !form.sku.trim()) {
      return;
    }

    if (editingId !== null) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingId ? { ...form, id: editingId } : product
        )
      );
    } else {
      const newProduct: Product = {
        ...form,
        id: Math.max(0, ...products.map((product) => product.id)) + 1,
      };

      setProducts((current) => [...current, newProduct]);
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function deleteProduct(id: number) {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setProducts((current) =>
        current.filter((product) => product.id !== id)
      );
    }
  }

  function stockStatus(uk: number, ireland: number) {
    if (uk < 15 || ireland < 15) {
      return {
        label: "Low Stock",
        style: "bg-red-50 text-red-600",
      };
    }

    return {
      label: "In Stock",
      style: "bg-emerald-50 text-emerald-700",
    };
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-800">

      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
        <div>
          <p className="text-xs text-slate-400">
            Universal Food / Catalogue
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Products Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your wholesale products and catalogue.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
        >
          + Add Product
        </button>
      </header>

      <div className="space-y-7 p-5 sm:p-8">

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Products</p>
              <span className="rounded-xl bg-blue-50 p-3 text-xl text-blue-600">□</span>
            </div>
            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {products.length}
            </h2>
            <p className="mt-1 text-xs text-slate-400">Catalogue items</p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Stock Units</p>
              <span className="rounded-xl bg-indigo-50 p-3 text-xl text-indigo-600">▤</span>
            </div>
            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {totalStock}
            </h2>
            <p className="mt-1 text-xs text-slate-400">UK + Ireland warehouses</p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">UK Stock</p>
              <span className="rounded-xl bg-blue-50 p-3 text-xl">🇬🇧</span>
            </div>
            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {products.reduce((sum, product) => sum + product.ukStock, 0)}
            </h2>
            <p className="mt-1 text-xs text-slate-400">United Kingdom units</p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Ireland Stock</p>
              <span className="rounded-xl bg-emerald-50 p-3 text-xl">🇮🇪</span>
            </div>
            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {products.reduce((sum, product) => sum + product.irelandStock, 0)}
            </h2>
            <p className="mt-1 text-xs text-slate-400">Ireland units</p>
          </div>

        </div>

        {/* WAREHOUSE INFORMATION */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

          <div className="flex items-center justify-between rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-5">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                🇬🇧 United Kingdom Warehouse
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Product pricing in British Pounds
              </p>
              <p className="mt-3 text-sm font-bold text-blue-700">
                Currency: GBP (£)
              </p>
            </div>
            <span className="text-3xl">📦</span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-white p-5">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                🇮🇪 Ireland Warehouse
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Product pricing in Euros
              </p>
              <p className="mt-3 text-sm font-bold text-emerald-700">
                Currency: EUR (€)
              </p>
            </div>
            <span className="text-3xl">📦</span>
          </div>

        </div>

        {/* SEARCH AND FILTER */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            <div>
              <h2 className="font-bold text-slate-900">Product Catalogue</h2>
              <p className="mt-1 text-xs text-slate-400">
                View and manage all available products.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                placeholder="Search product or SKU..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white sm:w-64"
              />

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* PRODUCTS TABLE */}
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold text-slate-900">All Products</h2>
              <p className="mt-1 text-xs text-slate-400">
                {filteredProducts.length} products displayed
              </p>
            </div>

            <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
              {lowStock} Low Stock Alerts
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">UK Price</th>
                  <th className="px-6 py-4 font-semibold">Ireland Price</th>
                  <th className="px-6 py-4 font-semibold">UK Stock</th>
                  <th className="px-6 py-4 font-semibold">Ireland Stock</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => {
                  const status = stockStatus(
                    product.ukStock,
                    product.irelandStock
                  );

                  return (
                    <tr key={product.id} className="transition hover:bg-slate-50">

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
                              {product.sku}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-500">
                        {product.category}
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-700">
                        £{product.ukPrice.toFixed(2)}
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-700">
                        €{product.irelandPrice.toFixed(2)}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {product.ukStock} units
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {product.irelandStock} units
                      </td>

                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${status.style}`}>
                          {status.label}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditForm(product)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteProduct(product.id)}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                      No products found. Try another search.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        </div>

        {/* ADD / EDIT PRODUCT MODAL */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
            <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">

              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {editingId !== null ? "Edit Product" : "Add New Product"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Enter product and warehouse details.
                  </p>
                </div>

                <button
                  onClick={() => setShowForm(false)}
                  className="rounded-lg bg-slate-100 px-3 py-2 text-slate-500 hover:bg-slate-200"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Product Name
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      placeholder="Enter product name"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      SKU
                    </label>
                    <input
                      required
                      value={form.sku}
                      onChange={(event) => setForm({ ...form, sku: event.target.value })}
                      placeholder="e.g. PRD-005"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(event) => setForm({ ...form, category: event.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      <option>Grains</option>
                      <option>Oils</option>
                      <option>Groceries</option>
                      <option>Beverages</option>
                      <option>Other</option>
                    </select>
                  </div>

                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                  <h3 className="mb-4 font-semibold text-slate-800">
                    🇬🇧 United Kingdom
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">
                        Price (£ GBP)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={form.ukPrice}
                        onChange={(event) => setForm({ ...form, ukPrice: Number(event.target.value) })}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">
                        Stock Units
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        required
                        value={form.ukStock}
                        onChange={(event) => setForm({ ...form, ukStock: Number(event.target.value) })}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                  </div>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                  <h3 className="mb-4 font-semibold text-slate-800">
                    🇮🇪 Ireland
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">
                        Price (€ EUR)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={form.irelandPrice}
                        onChange={(event) => setForm({ ...form, irelandPrice: Number(event.target.value) })}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">
                        Stock Units
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        required
                        value={form.irelandStock}
                        onChange={(event) => setForm({ ...form, irelandStock: Number(event.target.value) })}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>

                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 hover:bg-blue-700"
                  >
                    {editingId !== null ? "Save Changes" : "Add Product"}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer className="border-t border-slate-200 pt-5 text-xs text-slate-400">
          © 2026 Universal Food Wholesale Management System
        </footer>

      </div>
    </main>
  );
}
