
"use client";

import { useState } from "react";
import Link from "next/link";

const navigation = [
  { name: "Dashboard", icon: "▦", href: "/", active: true },
  { name: "Products", icon: "□", href: "/products" },
  { name: "Inventory", icon: "▤", href: "/inventory" },
  { name: "Orders", icon: "▣", href: "/orders" },
  { name: "Picking Lists", icon: "☷", href: "/picking-lists" },
  { name: "Deliveries", icon: "↗", href: "/deliveries" },
  { name: "Customers", icon: "♙", href: "/customers" },
];

const orders = [
  { id: "ORD-1024", customer: "Green Valley Stores", country: "United Kingdom", amount: "£1,240.00", status: "Processing" },
  { id: "ORD-1023", customer: "Fresh Mart Ltd", country: "Ireland", amount: "€890.00", status: "Pending" },
  { id: "ORD-1022", customer: "City Wholesale", country: "United Kingdom", amount: "£2,150.00", status: "Completed" },
  { id: "ORD-1021", customer: "Daily Needs Market", country: "Ireland", amount: "€675.00", status: "Processing" },
];

const stockItems = [
  { name: "Basmati Rice", quantity: 8, unit: "units left", level: "Low" },
  { name: "Cooking Oil", quantity: 12, unit: "units left", level: "Low" },
  { name: "White Sugar", quantity: 18, unit: "units left", level: "Medium" },
];

const products = [
  "Basmati Rice",
  "Cooking Oil",
  "White Sugar",
  "Wheat Flour",
];

const sales = [
  { day: "Mon", height: "45%" },
  { day: "Tue", height: "65%" },
  { day: "Wed", height: "52%" },
  { day: "Thu", height: "80%" },
  { day: "Fri", height: "60%" },
  { day: "Sat", height: "92%" },
  { day: "Sun", height: "72%" },
];

const pickingLists = [
  { id: "PICK-001", warehouse: "United Kingdom", items: 12, status: "Pending" },
  { id: "PICK-002", warehouse: "Ireland", items: 8, status: "Pending" },
  { id: "PICK-003", warehouse: "United Kingdom", items: 15, status: "In Progress" },
];

const deliveries = [
  { id: "DEL-001", customer: "Green Valley Stores", country: "United Kingdom", status: "In Transit" },
  { id: "DEL-002", customer: "Fresh Mart Ltd", country: "Ireland", status: "Delivered" },
  { id: "DEL-003", customer: "City Wholesale", country: "United Kingdom", status: "Pending" },
];

const ukOrders = orders.filter(
  (order) => order.country === "United Kingdom"
).length;

const irelandOrders = orders.filter(
  (order) => order.country === "Ireland"
).length;

const totalOrders = orders.length;

const pendingOrders = orders.filter(
  (order) => order.status === "Pending"
).length;

const processingOrders = orders.filter(
  (order) => order.status === "Processing"
).length;

const completedOrders = orders.filter(
  (order) => order.status === "Completed"
).length;

const pendingPicking = pickingLists.filter(
  (list) => list.status === "Pending"
).length;

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  const searchableItems = [
    ...orders.map((item) => ({
      name: item.id,
      detail: `${item.customer} • ${item.status}`,
      href: "/orders",
    })),

    ...stockItems.map((item) => ({
      name: item.name,
      detail: `${item.quantity} ${item.unit} • ${item.level} Stock`,
      href: "/inventory",
    })),

    ...products.map((item) => ({
      name: item,
      detail: "Product Catalogue",
      href: "/products",
    })),

    ...pickingLists.map((item) => ({
      name: item.id,
      detail: `${item.warehouse} • ${item.status}`,
      href: "/picking-lists",
    })),

    ...deliveries.map((item) => ({
      name: item.id,
      detail: `${item.customer} • ${item.status}`,
      href: "/deliveries",
    })),

    ...navigation.map((item) => ({
      name: item.name,
      detail: "Dashboard Section",
      href: item.href,
    })),
  ];

  const filteredResults = searchQuery.trim()
    ? searchableItems.filter((item) =>
        `${item.name} ${item.detail}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      )
    : [];

  const notificationCount =
    pendingOrders +
    stockItems.filter((item) => item.level === "Low").length +
    pendingPicking;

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
              <h1 className="text-base font-bold">Universal Food</h1>
              <p className="text-xs text-slate-400">Wholesale Management</p>
            </div>
          </div>

          <div className="px-5 pt-8">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[2px] text-slate-500">
              Main Menu
            </p>

            <nav className="space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative z-30 flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    item.active
                      ? "bg-blue-600 font-semibold text-white shadow-lg shadow-blue-900/30"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="w-5 text-center text-lg">
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>

          <div className="mt-auto p-5">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-semibold">Admin Portal</p>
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

              {/* FUNCTIONAL SEARCH */}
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
                        <Link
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
                        </Link>
                      ))
                    ) : (
                      <p className="p-3 text-sm text-slate-500">
                        No matching results found.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* FUNCTIONAL NOTIFICATIONS */}
              <div className="relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() => setShowNotifications(!showNotifications)}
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
                          Dashboard alerts
                        </p>
                      </div>

                      <button
                        onClick={() => setShowNotifications(false)}
                        className="text-xl text-slate-400 hover:text-slate-700"
                      >
                        ×
                      </button>
                    </div>

                    <div className="mt-3 space-y-3">

                      <Link
                        href="/orders"
                        className="block rounded-xl bg-orange-50 p-3 transition hover:bg-orange-100"
                      >
                        <p className="text-sm font-semibold text-orange-800">
                          Pending Orders
                        </p>
                        <p className="mt-1 text-xs text-orange-700">
                          {pendingOrders} orders are waiting for processing.
                        </p>
                      </Link>

                      <Link
                        href="/inventory"
                        className="block rounded-xl bg-red-50 p-3 transition hover:bg-red-100"
                      >
                        <p className="text-sm font-semibold text-red-800">
                          Low Stock Alert
                        </p>
                        <p className="mt-1 text-xs text-red-700">
                          {stockItems.filter((item) => item.level === "Low").length} products have low stock.
                        </p>
                      </Link>

                      <Link
                        href="/picking-lists"
                        className="block rounded-xl bg-blue-50 p-3 transition hover:bg-blue-100"
                      >
                        <p className="text-sm font-semibold text-blue-800">
                          Pending Picking Lists
                        </p>
                        <p className="mt-1 text-xs text-blue-700">
                          {pendingPicking} picking lists are waiting.
                        </p>
                      </Link>

                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                  A
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold">Administrator</p>
                  <p className="text-xs text-slate-400">Admin Account</p>
                </div>
              </div>
            </div>
          </header>

          <div className="space-y-7 p-5 sm:p-8">

            {/* WELCOME SECTION */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Welcome back, Admin 👋
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Here's what's happening with your wholesale business today.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm">
                December 2026
              </div>
            </div>

            {/* REVENUE CARDS */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">UK Revenue</p>
                  <span className="rounded-xl bg-blue-50 p-3 text-xl text-blue-600">£</span>
                </div>
                <h3 className="mt-5 text-3xl font-bold text-slate-900">£4,820.50</h3>
                <p className="mt-2 text-xs text-slate-400">Illustrative revenue</p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">Ireland Revenue</p>
                  <span className="rounded-xl bg-emerald-50 p-3 text-xl text-emerald-600">€</span>
                </div>
                <h3 className="mt-5 text-3xl font-bold text-slate-900">€3,650.75</h3>
                <p className="mt-2 text-xs text-slate-400">Illustrative revenue</p>
              </div>
            </div>

            {/* ORDERS BY COUNTRY */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">Orders by Country</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Order distribution across UK and Ireland
                  </p>
                </div>
                <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                  {totalOrders} Total Orders
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="font-semibold text-slate-700">🇬🇧 United Kingdom</p>
                  <h4 className="mt-4 text-3xl font-bold text-blue-700">{ukOrders}</h4>
                  <p className="mt-1 text-xs text-slate-500">Total UK Orders</p>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-blue-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${totalOrders ? (ukOrders / totalOrders) * 100 : 0}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-blue-700">
                    {totalOrders ? Math.round((ukOrders / totalOrders) * 100) : 0}% of total orders
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-50 p-5">
                  <p className="font-semibold text-slate-700">🇮🇪 Ireland</p>
                  <h4 className="mt-4 text-3xl font-bold text-emerald-700">{irelandOrders}</h4>
                  <p className="mt-1 text-xs text-slate-500">Total Ireland Orders</p>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-emerald-100">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${totalOrders ? (irelandOrders / totalOrders) * 100 : 0}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-emerald-700">
                    {totalOrders ? Math.round((irelandOrders / totalOrders) * 100) : 0}% of total orders
                  </p>
                </div>
              </div>
            </div>

            {/* ORDER STATUS SUMMARY */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div>
                <h3 className="font-bold text-slate-900">Order Status Summary</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Current status of wholesale orders
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-orange-50 p-5">
                  <p className="text-sm font-medium text-orange-700">Pending Orders</p>
                  <h4 className="mt-3 text-3xl font-bold text-orange-700">{pendingOrders}</h4>
                  <p className="mt-1 text-xs text-orange-600">Waiting for processing</p>
                </div>

                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-sm font-medium text-blue-700">Processing Orders</p>
                  <h4 className="mt-3 text-3xl font-bold text-blue-700">{processingOrders}</h4>
                  <p className="mt-1 text-xs text-blue-600">Currently being processed</p>
                </div>

                <div className="rounded-xl bg-emerald-50 p-5">
                  <p className="text-sm font-medium text-emerald-700">Completed Orders</p>
                  <h4 className="mt-3 text-3xl font-bold text-emerald-700">{completedOrders}</h4>
                  <p className="mt-1 text-xs text-emerald-600">Successfully completed</p>
                </div>
              </div>
            </div>

            {/* WAREHOUSE + SALES */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

              {/* WAREHOUSE OVERVIEW */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">Warehouse Overview</h3>
                    <p className="mt-1 text-xs text-slate-400">Stock by location</p>
                  </div>
                  <span className="text-xl">⌖</span>
                </div>

                <div className="mt-6 space-y-5">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-700">🇬🇧 United Kingdom</p>
                      <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">UK</span>
                    </div>
                    <p className="mt-3 text-2xl font-bold text-slate-900">450</p>
                    <p className="text-xs text-slate-400">Illustrative stock units</p>
                    <div className="mt-3 h-2 rounded-full bg-slate-200">
                      <div className="h-2 w-[75%] rounded-full bg-blue-500" />
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-700">🇮🇪 Ireland</p>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">IE</span>
                    </div>
                    <p className="mt-3 text-2xl font-bold text-slate-900">320</p>
                    <p className="text-xs text-slate-400">Illustrative stock units</p>
                    <div className="mt-3 h-2 rounded-full bg-slate-200">
                      <div className="h-2 w-[55%] rounded-full bg-emerald-500" />
                    </div>
                  </div>
                </div>
              </div>

              {/* SALES CHART */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900">Weekly Sales Overview</h3>
                    <p className="mt-1 text-xs text-slate-400">Illustrative weekly activity</p>
                  </div>
                  <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                    This Week
                  </span>
                </div>

                <div className="mt-8 flex h-52 items-end justify-around gap-3 border-b border-slate-100 px-2">
                  {sales.map((item) => (
                    <div
                      key={item.day}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                      <div
                        className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-blue-600 to-blue-400 transition-all hover:opacity-80"
                        style={{ height: item.height }}
                      />
                      <span className="pb-2 text-xs text-slate-400">{item.day}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  Sample sales activity — connect real sales data later
                </div>
              </div>
            </div>

            {/* PICKING LISTS + DELIVERIES */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

              {/* PENDING PICKING LISTS */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900">Pending Picking Lists</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Warehouse orders waiting to be picked
                    </p>
                  </div>
                  <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                    {pendingPicking} Pending
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {pickingLists.map((list) => (
                    <div
                      key={list.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{list.id}</p>
                        <p className="mt-1 text-xs text-slate-500">{list.warehouse}</p>
                        <p className="mt-1 text-xs text-slate-400">{list.items} items</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        list.status === "Pending"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-blue-100 text-blue-700"
                      }`}>
                        {list.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* RECENT DELIVERIES */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div>
                  <h3 className="font-bold text-slate-900">Recent Deliveries</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Latest delivery activity
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  {deliveries.map((delivery) => (
                    <div
                      key={delivery.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{delivery.id}</p>
                        <p className="mt-1 text-xs text-slate-500">{delivery.customer}</p>
                        <p className="mt-1 text-xs text-slate-400">{delivery.country}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        delivery.status === "Delivered"
                          ? "bg-emerald-100 text-emerald-700"
                          : delivery.status === "In Transit"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-orange-100 text-orange-700"
                      }`}>
                        {delivery.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RECENT ORDERS + LOW STOCK */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

              {/* RECENT ORDERS */}
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm xl:col-span-2">
                <div className="flex items-center justify-between border-b border-slate-100 p-6">
                  <div>
                    <h3 className="font-bold text-slate-900">Recent Orders</h3>
                    <p className="mt-1 text-xs text-slate-400">Latest wholesale orders</p>
                  </div>
                  <span className="text-xs font-semibold text-blue-600">Sample Data</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-400">
                      <tr>
                        <th className="px-6 py-4 font-medium">Order ID</th>
                        <th className="px-6 py-4 font-medium">Customer</th>
                        <th className="px-6 py-4 font-medium">Country</th>
                        <th className="px-6 py-4 font-medium">Amount</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {orders.map((order) => (
                        <tr key={order.id} className="transition hover:bg-slate-50">
                          <td className="whitespace-nowrap px-6 py-4 font-semibold text-blue-600">{order.id}</td>
                          <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700">{order.customer}</td>
                          <td className="whitespace-nowrap px-6 py-4 text-slate-500">{order.country}</td>
                          <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-700">{order.amount}</td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              order.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700"
                                : order.status === "Pending"
                                ? "bg-orange-50 text-orange-700"
                                : "bg-blue-50 text-blue-700"
                            }`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* LOW STOCK */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">Low Stock Alert</h3>
                    <p className="mt-1 text-xs text-slate-400">Products to review</p>
                  </div>
                  <span className="rounded-xl bg-red-50 p-3 text-lg text-red-500">!</span>
                </div>

                <div className="mt-5 space-y-4">
                  {stockItems.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{item.name}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {item.quantity} {item.unit}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        item.level === "Low"
                          ? "bg-red-50 text-red-600"
                          : "bg-orange-50 text-orange-600"
                      }`}>
                        {item.level}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-4 rounded-xl bg-orange-50 p-3 text-xs leading-5 text-orange-700">
                  These are illustrative alerts. Actual alerts will use warehouse stock data.
                </p>
              </div>
            </div>

            {/* FOOTER */}
            <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400">
              <p>© 2026 Universal Food Wholesale Management System</p>
              <p>Admin Portal • Sprint 2</p>
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}
