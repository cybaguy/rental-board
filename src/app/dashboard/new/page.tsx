"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { NEIGHBORHOODS, CATEGORIES } from "@/lib/constants";
import { Separator } from "@/components/ui/separator";

export default function NewAssetPage() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState(""); // Keep this for submission errors
  const [imageError, setImageError] = useState(""); // NEW: For file upload errors
  const [loading, setLoading] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(e.target.files || []);
    
    // Check if they are exceeding the limit
    if (files.length + selectedFiles.length > 3) {
      setImageError("You can only upload a maximum of 3 images.");
      e.target.value = ""; // Reset the input so they can try again
      return;
    }

    setImageError("");
    
    // ADD new files to the existing list instead of replacing them
    const newFiles = [...files, ...selectedFiles];
    setFiles(newFiles);
    
    // Generate previews for all files
    const newPreviews = newFiles.map(file => URL.createObjectURL(file));
    setPreviews(newPreviews);
    
    e.target.value = ""; // Clear input so they can select the same file again if needed
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (files.length === 0) {
      setError("Please upload at least 1 image.");
      return;
    }
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    // We append the files manually to ensure they are formatted correctly for the array
    files.forEach(file => formData.append("images", file));

    const res = await fetch("/api/assets", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    } else {
      const body = await res.json();
      setError(body.error || "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-24">
      <main className="max-w-3xl mx-auto px-6 py-12">

        <Link href="/dashboard" className="text-sm font-semibold text-gray-500 hover:text-gray-900 mb-6 inline-flex items-center gap-1">
          ← Back to Dashboard
        </Link>

        <h1 className="text-3xl md:text-4xl font-extrabold mb-2">List a new asset</h1>
        <p className="text-gray-500 mb-8">Share your gear with your neighbors and earn money.</p>

        {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium mb-6">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">

          <div className="space-y-4">
            <h2 className="text-xl font-bold border-b pb-2 border-gray-100">Asset Details</h2>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Asset Name</label>
              <input name="name" placeholder="e.g. Bosch Hammer Drill" required className="w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder-gray-500 font-medium" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
                <select name="category" required className="w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium appearance-none">
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Neighborhood</label>
                <select name="neighborhood" required className="w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium appearance-none">
                  <option value="">Select neighborhood</option>
                  {NEIGHBORHOODS.map((hood) => (
                    <option key={hood} value={hood}>{hood}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
              <textarea name="description" placeholder="Describe the condition, what's included, and any rules." required rows={4} className="w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder-gray-500 font-medium resize-none" />
            </div>
          </div>

          <Separator className="my-8" />

          <div className="space-y-4">
            <h2 className="text-xl font-bold border-b pb-2 border-gray-100">Pricing & Photos</h2>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Daily Rate (₦)</label>
              <input name="dailyRate" type="number" placeholder="e.g. 5000" required className="w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder-gray-500 font-medium" />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Photos (Up to 3)</label>
              
              <div className="mt-1 flex justify-center px-6 pt-8 pb-8 border-2 border-gray-300 border-dashed rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors relative cursor-pointer group">
                <div className="space-y-2 text-center pointer-events-none">
                  <svg className="mx-auto h-10 w-10 text-gray-400 group-hover:text-gray-600" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex text-sm text-gray-600 justify-center">
                    <span className="relative font-bold text-slate-900">Click anywhere here</span>
                    <p className="pl-1">to upload images</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG up to 10MB each</p>
                </div>
                {/* The actual input covers the whole box */}
                <input 
                  name="images" 
                  type="file" 
                  accept="image/*" 
                  multiple 
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                />
              </div>

              {/* NEW: Image Error Message close to the box */}
              {imageError && <p className="text-sm text-red-600 mt-2 font-medium">{imageError}</p>}

              {/* Image Previews with Remove Buttons */}
              {previews.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-4">
                  {previews.map((preview, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 group/preview">
                      <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                      
                      <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-md">
                        {index === 0 ? "Cover" : "Gallery"}
                      </div>

                      <button 
                        type="button"
                        onClick={() => {
                          const updatedFiles = files.filter((_, i) => i !== index);
                          setFiles(updatedFiles);
                          setPreviews(updatedFiles.map(file => URL.createObjectURL(file)));
                        }}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full shadow-md z-10"
                        title="Remove image"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 bg-[#583cfb] hover:bg-[#472fc7] text-white rounded-xl text-lg font-bold shadow-lg transition-colors disabled:opacity-50"
            >
              {loading ? "Publishing..." : "Publish Listing"}
            </button>
          </div>

        </form>
      </main>
    </div>
  );
}