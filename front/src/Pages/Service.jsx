import React, { useState } from "react";
import useCount from "../hooks/Count";
import { API_BASE_URL } from "../services/api";

const Service = () => {
  const { count, increment, decrement, reset } = useCount();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [uploadError, setUploadError] = useState("");

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file) {
      setUploadError("Please select an image file first.");
      return;
    }

    setUploading(true);
    setUploadError("");
    setUploadedUrl("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${API_BASE_URL}/api/upload-cloud`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || `Upload failed (${res.status})`);
      }

      setUploadedUrl(data.data?.imageUrl || "");
    } catch (error) {
      setUploadError(error.message || "Could not upload image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-blue-50 p-6 sm:p-8">
      <div className="w-full max-w-2xl space-y-8 rounded-2xl bg-white p-8 text-center shadow-lg">
        <div>
          <h1 className="mb-3 text-3xl font-bold text-blue-800">Our Services</h1>
          <p className="text-gray-600">
            Interactive counter hook &amp; live Cloudinary media upload service.
          </p>
        </div>

        <section className="rounded-xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-2xl font-bold text-slate-900">Counter: {count}</h2>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={increment}
              className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700"
            >
              Increment
            </button>
            <button
              type="button"
              onClick={decrement}
              className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
            >
              Decrement
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
            >
              Reset
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-blue-200 bg-blue-50 p-6 text-left">
          <h2 className="text-xl font-bold text-blue-900">Cloudinary Image Upload</h2>
          <p className="mt-1 text-sm text-slate-600">
            Upload an image directly through <code className="rounded bg-blue-100 px-1 py-0.5">/api/upload-cloud</code>.
          </p>
          <form onSubmit={handleUpload} className="mt-4 space-y-3">
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-700"
            />
            <button
              type="submit"
              disabled={uploading || !file}
              className="rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload to Cloudinary"}
            </button>
          </form>

          {uploadError && (
            <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-700">{uploadError}</p>
          )}
          {uploadedUrl && (
            <div className="mt-4 rounded-lg bg-white p-4">
              <p className="text-sm font-semibold text-green-700">Uploaded successfully!</p>
              <a
                href={uploadedUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 block break-all text-xs text-blue-700 underline"
              >
                {uploadedUrl}
              </a>
              <img
                src={uploadedUrl}
                alt="Uploaded preview"
                className="mt-3 max-h-48 rounded-lg border object-contain"
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Service;
