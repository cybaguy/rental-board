"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { LOCATIONS } from "@/lib/locations";
import { Separator } from "@/components/ui/separator";

export default function NewAssetPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // File state
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  // Location state (cascading)
  const [countryCode, setCountryCode] = useState("");
  const [stateName, setStateName] = useState("");
  const [cityName, setCityName] = useState("");

  const selectedCountry = LOCATIONS.find((c) => c.code === countryCode);
  const availableStates = selectedCountry?.states || [];
  const selectedState = availableStates.find((s) => s.name === stateName);
  const availableCities = selectedState?.cities || [];

  function clearError(field: string) {
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  }

  useEffect(() => {
    setStateName("");
    setCityName("");
  }, [countryCode]);

  useEffect(() => {
    setCityName("");
  }, [stateName]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    e.target.value = "";

    if (files.length + selectedFiles.length > 3) {
      setErrors((prev) => ({ ...prev, images: "You can only upload a maximum of 3 images." }));
      return;
    }

    const oversized = selectedFiles.some((f) => f.size > 10 * 1024 * 1024);
    if (oversized) {
      setErrors((prev) => ({ ...prev, images: "One or more images exceed the 10MB limit." }));
      return;
    }

    clearError("images");
    const newFiles = [...files, ...selectedFiles];
    setFiles(newFiles);
    setPreviews(newFiles.map((file) => URL.createObjectURL(file)));
  }

  function removeImage(index: number) {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    setPreviews(updatedFiles.map((file) => URL.createObjectURL(file)));
    clearError("images");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    const name = (formData.get("name") as string)?.trim();
    const category = formData.get("category") as string;
    const description = (formData.get("description") as string)?.trim();
    const dailyRateRaw = formData.get("dailyRate") as string;

    const newErrors: Record<string, string> = {};

    if (!name) newErrors.name = "Asset name is required.";
    if (!category) newErrors.category = "Please select a category.";
    if (!description) newErrors.description = "Description is required.";

    const dailyRate = parseInt(dailyRateRaw);
    if (!dailyRateRaw || isNaN(dailyRate) || dailyRate <= 0) {
      newErrors.dailyRate = "Daily rate must be a positive number.";
    }

    if (!countryCode) newErrors.country = "Please select a country.";
    if (!stateName) newErrors.state = "Please select a state.";
    if (!cityName) newErrors.city = "Please select a city/neighborhood.";

    if (files.length === 0) {
      newErrors.images = "Please upload at least 1 image.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    // Append files
    files.forEach((file) => formData.append("images", file));
    
    // Add location as combined string + country for server validation
    formData.append("neighborhood", `${cityName}, ${stateName}`);
    formData.append("country", countryCode);

    try {
      const res = await fetch("/api/assets", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        const body = await res.json();
        if (body.error?.toLowerCase().includes("image")) {
          setErrors({ images: body.error });
        } else {
          setErrors({ general: body.error || "Something went wrong" });
        }
        setLoading(false);
      }
    } catch {
      setErrors({ general: "Network error. Please try again." });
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

        {errors.general && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium mb-6">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          
          <div className="space-y-4">
            <h2 className="text-xl font-bold border-b pb-2 border-gray-100">Asset Details</h2>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Asset Name</label>
              <input 
                name="name" 
                onChange={() => clearError("name")}
                placeholder="e.g. Bosch Hammer Drill" 
                className={`w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder-gray-500 font-medium ${errors.name ? 'ring-2 ring-red-500' : ''}`} 
              />
              {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
              <select 
                name="category" 
                onChange={() => clearError("category")}
                className={`w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium appearance-none ${errors.category ? 'ring-2 ring-red-500' : ''}`}
              >
                <option value="">Select category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && <p className="text-sm text-red-600 mt-1">{errors.category}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Location</label>
              <div className="space-y-2">
                <select 
                  value={countryCode} 
                  onChange={(e) => { setCountryCode(e.target.value); clearError("country"); }}
                  className={`w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium appearance-none ${errors.country ? 'ring-2 ring-red-500' : ''}`}
                >
                  <option value="">Select Country</option>
                  {LOCATIONS.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
                {errors.country && <p className="text-sm text-red-600 mt-1">{errors.country}</p>}

                {selectedCountry && (
                  <select 
                    value={stateName} 
                    onChange={(e) => { setStateName(e.target.value); clearError("state"); }}
                    className={`w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium appearance-none ${errors.state ? 'ring-2 ring-red-500' : ''}`}
                  >
                    <option value="">Select State</option>
                    {availableStates.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
                  </select>
                )}
                {errors.state && <p className="text-sm text-red-600 mt-1">{errors.state}</p>}

                {selectedState && (
                  <select 
                    value={cityName} 
                    onChange={(e) => { setCityName(e.target.value); clearError("city"); }}
                    className={`w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium appearance-none ${errors.city ? 'ring-2 ring-red-500' : ''}`}
                  >
                    <option value="">Select City</option>
                    {availableCities.map((city) => <option key={city} value={city}>{city}</option>)}
                  </select>
                )}
                {errors.city && <p className="text-sm text-red-600 mt-1">{errors.city}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
              <textarea 
                name="description" 
                onChange={() => clearError("description")}
                placeholder="Describe the condition, what's included, and any rules." 
                rows={4} 
                className={`w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder-gray-500 font-medium resize-none ${errors.description ? 'ring-2 ring-red-500' : ''}`} 
              />
              {errors.description && <p className="text-sm text-red-600 mt-1">{errors.description}</p>}
            </div>
          </div>

          <Separator className="my-8" />

          <div className="space-y-4">
            <h2 className="text-xl font-bold border-b pb-2 border-gray-100">Pricing & Photos</h2>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Daily Rate (₦)</label>
              <input 
                name="dailyRate" 
                type="number" 
                min="1"
                onChange={() => clearError("dailyRate")}
                placeholder="e.g. 5000" 
                className={`w-full bg-gray-100 border-none rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder-gray-500 font-medium ${errors.dailyRate ? 'ring-2 ring-red-500' : ''}`} 
              />
              {errors.dailyRate && <p className="text-sm text-red-600 mt-1">{errors.dailyRate}</p>}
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
                <input 
                  type="file" 
                  accept="image/*" 
                  multiple 
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                />
              </div>

              {errors.images && <p className="text-sm text-red-600 mt-2 font-medium">{errors.images}</p>}

              {previews.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-4">
                  {previews.map((preview, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200">
                      <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-md">
                        {index === 0 ? "Cover" : "Gallery"}
                      </div>
                      <button 
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full shadow-md z-10 hover:bg-red-700"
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