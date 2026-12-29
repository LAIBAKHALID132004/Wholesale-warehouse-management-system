
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const BUCKET_NAME = "wholesale-uploads";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

type UploadType = "logo" | "proof";

export default function UploadsPage() {
  const [logo, setLogo] = useState<File | null>(null);
  const [proof, setProof] = useState<File | null>(null);

  const [logoPreview, setLogoPreview] = useState("");
  const [proofPreview, setProofPreview] = useState("");

  const [uploading, setUploading] = useState<UploadType | null>(null);

  const [messages, setMessages] = useState<
    Record<UploadType, string>
  >({
    logo: "",
    proof: "",
  });

  const [uploadedPaths, setUploadedPaths] = useState<
    Record<UploadType, string>
  >({
    logo: "",
    proof: "",
  });

  const [uploadedLinks, setUploadedLinks] = useState<
    Record<UploadType, string>
  >({
    logo: "",
    proof: "",
  });

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      if (proofPreview) URL.revokeObjectURL(proofPreview);
    };
  }, [logoPreview, proofPreview]);

  function setMessage(type: UploadType, message: string) {
    setMessages((previous) => ({
      ...previous,
      [type]: message,
    }));
  }

  function handleFile(
    file: File | undefined,
    type: UploadType
  ) {
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setMessage(
        type,
        "Only JPG, PNG and WEBP images are allowed."
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setMessage(type, "File size must not exceed 5 MB.");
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

    setMessage(type, "");
    setUploadedLinks((previous) => ({
      ...previous,
      [type]: "",
    }));
    setUploadedPaths((previous) => ({
      ...previous,
      [type]: "",
    }));
  }

  async function handleUpload(type: UploadType) {
    const file = type === "logo" ? logo : proof;

    if (!file) {
      setMessage(type, "Please select an image first.");
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setMessage(type, "Invalid file type.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setMessage(type, "File size must not exceed 5 MB.");
      return;
    }

    setUploading(type);
    setMessage(type, "Uploading to Supabase Storage...");

    try {
      const folder =
        type === "logo" ? "store-logos" : "delivery-proofs";

      const safeFileName = file.name.replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      );

      const storagePath =
        `${folder}/${crypto.randomUUID()}-${safeFileName}`;

      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(storagePath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        throw error;
      }

      setUploadedPaths((previous) => ({
        ...previous,
        [type]: data.path,
      }));

      const { data: signedData, error: signedError } =
        await supabase.storage
          .from(BUCKET_NAME)
          .createSignedUrl(data.path, 3600);

      if (signedError) {
        setMessage(
          type,
          `File uploaded successfully. Saved path: ${data.path}. Preview link unavailable: ${signedError.message}`
        );
      } else {
        setUploadedLinks((previous) => ({
          ...previous,
          [type]: signedData.signedUrl,
        }));

        setMessage(
          type,
          "Upload successful! File saved in Supabase Storage."
        );
      }
    } catch (error) {
      setMessage(
        type,
        error instanceof Error
          ? error.message
          : "Upload failed. Please check Supabase Storage settings."
      );
    } finally {
      setUploading(null);
    }
  }

  function UploadMessage({ type }: { type: UploadType }) {
    const message = messages[type];

    if (!message) return null;

    const success = message.startsWith("Upload successful");
    const uploaded = message.startsWith("File uploaded successfully");

    return (
      <div
        className={`mt-4 rounded-xl p-3 text-sm ${
          success || uploaded
            ? "bg-emerald-50 text-emerald-700"
            : message.startsWith("Uploading")
            ? "bg-blue-50 text-blue-700"
            : "bg-red-50 text-red-700"
        }`}
      >
        {message}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <header>
          <p className="text-sm text-slate-400">
            Universal Food / Management
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            File Upload Management
          </h1>

          <p className="mt-2 text-slate-500">
            Upload store logos and delivery proof images
            to cloud storage.
          </p>
        </header>

        {/* STORAGE INFORMATION */}
        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5">

          <h3 className="font-bold text-blue-900">
            Supabase Storage
          </h3>

          <p className="mt-2 text-sm text-blue-800">
            Storage bucket: {BUCKET_NAME}
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-700">
            Supported formats: JPG, PNG and WEBP.
            Maximum file size: 5 MB.
          </p>

        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">

          {/* STORE LOGO */}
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

            <label
              htmlFor="store-logo"
              className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 p-8 text-center hover:border-blue-500"
            >
              <div className="text-4xl">📁</div>

              <p className="mt-3 font-semibold text-slate-700">
                Choose Store Logo
              </p>

              <p className="mt-1 text-sm text-slate-400">
                JPG, PNG or WEBP (Maximum 5 MB)
              </p>

              <input
                id="store-logo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(event) =>
                  handleFile(event.target.files?.[0], "logo")
                }
              />
            </label>

            {logoPreview && (
              <div className="mt-5">

                <img
                  src={logoPreview}
                  alt="Store logo preview"
                  className="h-40 w-full rounded-xl bg-slate-50 object-contain"
                />

                <p className="mt-2 break-all text-sm text-slate-600">
                  {logo?.name}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {(logo!.size / 1024).toFixed(1)} KB
                </p>

              </div>
            )}

            <button
              onClick={() => handleUpload("logo")}
              disabled={!logo || uploading !== null}
              className="mt-5 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {uploading === "logo"
                ? "Uploading..."
                : "Upload Store Logo"}
            </button>

            <UploadMessage type="logo" />

            {uploadedPaths.logo && (
              <div className="mt-4 rounded-xl bg-slate-50 p-3">

                <p className="text-xs font-semibold text-slate-500">
                  Saved Storage Path
                </p>

                <p className="mt-1 break-all text-xs text-slate-700">
                  {uploadedPaths.logo}
                </p>

                {uploadedLinks.logo && (
                  <a
                    href={uploadedLinks.logo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline"
                  >
                    View Uploaded Logo
                  </a>
                )}

              </div>
            )}

          </section>

          {/* DELIVERY PROOF */}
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

            <label
              htmlFor="delivery-proof"
              className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 p-8 text-center hover:border-green-500"
            >
              <div className="text-4xl">📷</div>

              <p className="mt-3 font-semibold text-slate-700">
                Choose Delivery Proof
              </p>

              <p className="mt-1 text-sm text-slate-400">
                JPG, PNG or WEBP (Maximum 5 MB)
              </p>

              <input
                id="delivery-proof"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(event) =>
                  handleFile(event.target.files?.[0], "proof")
                }
              />
            </label>

            {proofPreview && (
              <div className="mt-5">

                <img
                  src={proofPreview}
                  alt="Delivery proof preview"
                  className="h-40 w-full rounded-xl bg-slate-50 object-contain"
                />

                <p className="mt-2 break-all text-sm text-slate-600">
                  {proof?.name}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {(proof!.size / 1024).toFixed(1)} KB
                </p>

              </div>
            )}

            <button
              onClick={() => handleUpload("proof")}
              disabled={!proof || uploading !== null}
              className="mt-5 w-full rounded-xl bg-green-600 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {uploading === "proof"
                ? "Uploading..."
                : "Upload Delivery Proof"}
            </button>

            <UploadMessage type="proof" />

            {uploadedPaths.proof && (
              <div className="mt-4 rounded-xl bg-slate-50 p-3">

                <p className="text-xs font-semibold text-slate-500">
                  Saved Storage Path
                </p>

                <p className="mt-1 break-all text-xs text-slate-700">
                  {uploadedPaths.proof}
                </p>

                {uploadedLinks.proof && (
                  <a
                    href={uploadedLinks.proof}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm font-semibold text-green-600 hover:underline"
                  >
                    View Uploaded Proof
                  </a>
                )}

              </div>
            )}

          </section>

        </div>

        {/* UPLOAD INFORMATION */}
        <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-5">

          <h3 className="font-bold text-blue-900">
            Upload Information
          </h3>

          <p className="mt-2 text-sm leading-6 text-blue-800">
            Uploaded images are stored in the configured Supabase
            Storage bucket. Private-file viewing uses temporary
            signed URLs. The file path is displayed after upload.
            Connecting a logo to a customer record or proof to a
            delivery record requires the corresponding database
            relationship.
          </p>

          <p className="mt-2 text-xs text-blue-700">
            Signed preview links expire after one hour.
          </p>

        </div>

      </div>
    </main>
  );
}
