
"use client";

import { useState } from "react";

export default function UploadsPage() {
  const [logo, setLogo] = useState<File | null>(null);
  const [proof, setProof] = useState<File | null>(null);

  const [logoPreview, setLogoPreview] = useState("");
  const [proofPreview, setProofPreview] = useState("");

  function handleFile(
    file: File | undefined,
    type: "logo" | "proof"
  ) {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5 MB.");
      return;
    }

    const preview = URL.createObjectURL(file);

    if (type === "logo") {
      setLogo(file);
      setLogoPreview(preview);
    } else {
      setProof(file);
      setProofPreview(preview);
    }
  }

  function handleUpload(type: "logo" | "proof") {
    const file = type === "logo" ? logo : proof;

    if (!file) {
      alert("Please select an image first.");
      return;
    }

    alert(
      "Frontend test successful! Actual cloud upload will be connected after Supabase access."
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        <h1 className="text-3xl font-bold text-slate-900">
          File Upload Management
        </h1>

        <p className="mt-2 text-slate-500">
          Upload store logos and delivery proof images.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">

          {/* Store Logo */}

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-xl">
                🏪
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Store Logo
                </h2>
                <p className="text-sm text-slate-500">
                  Upload customer business logo
                </p>
              </div>
            </div>

            <label className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 p-8 text-center hover:border-blue-500">
              <div className="text-4xl">📁</div>

              <p className="mt-3 font-semibold text-slate-700">
                Choose Store Logo
              </p>

              <p className="mt-1 text-sm text-slate-400">
                JPG, PNG or WEBP (Maximum 5 MB)
              </p>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleFile(e.target.files?.[0], "logo")
                }
              />
            </label>

            {logoPreview && (
              <div className="mt-5">
                <img
                  src={logoPreview}
                  alt="Store logo preview"
                  className="h-40 w-full rounded-xl object-contain bg-slate-50"
                />
                <p className="mt-2 text-sm text-slate-600">
                  {logo?.name}
                </p>
              </div>
            )}

            <button
              onClick={() => handleUpload("logo")}
              className="mt-5 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Upload Store Logo
            </button>
          </section>

          {/* Delivery Proof */}

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-green-100 p-3 text-xl">
                📦
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Delivery Proof
                </h2>
                <p className="text-sm text-slate-500">
                  Upload delivery confirmation image
                </p>
              </div>
            </div>

            <label className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 p-8 text-center hover:border-green-500">
              <div className="text-4xl">📷</div>

              <p className="mt-3 font-semibold text-slate-700">
                Choose Delivery Proof
              </p>

              <p className="mt-1 text-sm text-slate-400">
                JPG, PNG or WEBP (Maximum 5 MB)
              </p>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleFile(e.target.files?.[0], "proof")
                }
              />
            </label>

            {proofPreview && (
              <div className="mt-5">
                <img
                  src={proofPreview}
                  alt="Delivery proof preview"
                  className="h-40 w-full rounded-xl object-contain bg-slate-50"
                />
                <p className="mt-2 text-sm text-slate-600">
                  {proof?.name}
                </p>
              </div>
            )}

            <button
              onClick={() => handleUpload("proof")}
              className="mt-5 w-full rounded-xl bg-green-600 py-3 font-semibold text-white hover:bg-green-700"
            >
              Upload Delivery Proof
            </button>
          </section>

        </div>

        <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <h3 className="font-bold text-blue-900">
            Upload Information
          </h3>

          <p className="mt-2 text-sm text-blue-800">
            Files are currently previewed locally in your browser.
            Cloud storage integration will be added after Supabase
            configuration.
          </p>
        </div>

      </div>
    </main>
  );
}
