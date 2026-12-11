"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LOCATIONS } from "@/lib/locations";

const PHONE_DIGITS: Record<string, { min: number; max: number }> = {
  "+234": { min: 10, max: 10 },
  "+44": { min: 10, max: 10 },
  "+1": { min: 10, max: 10 },
  "+49": { min: 10, max: 11 },
  "+31": { min: 9, max: 9 },
  "+233": { min: 9, max: 9 },
  "+254": { min: 9, max: 9 },
};

export function RegisterForm({ onSuccess }: { onSuccess?: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/browse";
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [countryCode, setCountryCode] = useState("");
  const [stateName, setStateName] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [phoneCode, setPhoneCode] = useState("+234");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const selectedCountry = LOCATIONS.find((c) => c.code === countryCode);
  const availableStates = selectedCountry?.states || [];
  const selectedState = availableStates.find((s) => s.name === stateName);
  const availableCities = selectedState?.cities || [];

  const hasLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  const isPasswordValid = hasLength && hasLetter && hasNumber && hasSpecial;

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
    setNeighborhood("");
    if (selectedCountry) setPhoneCode(selectedCountry.phoneCode);
  }, [countryCode]);

  useEffect(() => {
    setNeighborhood("");
  }, [stateName]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    const name = (formData.get("name") as string)?.trim();
    const email = (formData.get("email") as string)?.trim();
    let rawPhone = (formData.get("phoneNumber") as string)?.trim();

    const newErrors: Record<string, string> = {};
    if (!name) newErrors.name = "Full name is required.";
    if (!email) newErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Please enter a valid email address.";
    if (!isPasswordValid) newErrors.password = "Password must be 8+ chars with letters, numbers, and a special character.";
    if (!countryCode) newErrors.country = "Please select your country.";
    if (!stateName) newErrors.state = "Please select your state/region.";
    if (!neighborhood) newErrors.neighborhood = "Please select your neighborhood/city.";
    
    if (!rawPhone) {
      newErrors.phoneNumber = "Phone number is required.";
    } else {
      if (phoneCode === "+234" && rawPhone.startsWith("0")) rawPhone = rawPhone.substring(1);
      const rule = PHONE_DIGITS[phoneCode];
      if (rule && (rawPhone.length < rule.min || rawPhone.length > rule.max)) {
        newErrors.phoneNumber = `Phone must be exactly ${rule.min} digits for ${phoneCode}`;
      } else if (!/^\d+$/.test(rawPhone)) {
        newErrors.phoneNumber = "Phone number must contain only digits.";
      }
    }
    if (!termsAccepted) newErrors.terms = "You must agree to the Terms of Service.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    const payload = {
      name,
      email,
      password,
      neighborhood: `${neighborhood}, ${stateName}`,
      phoneNumber: `${phoneCode}${rawPhone}`,
    };

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        if (onSuccess) {
          onSuccess();
          router.refresh();
        } else {
          router.push(callbackUrl);
          router.refresh();
        }
      } else {
        const body = await res.json();
        if (body.error?.toLowerCase().includes("email")) setErrors({ email: body.error });
        else if (body.error?.toLowerCase().includes("phone")) setErrors({ phoneNumber: body.error });
        else setErrors({ general: body.error || "Something went wrong" });
        setLoading(false);
      }
    } catch {
      setErrors({ general: "Network error. Please try again." });
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Sign up</h1>

      {errors.general && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{errors.general}</div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
          <input name="name" type="text" onChange={() => clearError("name")} placeholder="First and last name" className={`w-full bg-white border rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${errors.name ? "border-red-500" : "border-gray-300"}`} />
          {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
          <input name="email" type="email" onChange={() => clearError("email")} placeholder="Email" className={`w-full bg-white border rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${errors.email ? "border-red-500" : "border-gray-300"}`} />
          {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
          <input name="password" type="password" value={password} onChange={(e) => { setPassword(e.target.value); clearError("password"); }} placeholder="Create a password" className={`w-full bg-white border rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${errors.password ? "border-red-500" : "border-gray-300"}`} />
          <div className="mt-2 space-y-1 text-xs">
            <p className={hasLength ? "text-green-600" : "text-gray-400"}>{hasLength ? "✓" : "○"} At least 8 characters</p>
            <p className={hasLetter ? "text-green-600" : "text-gray-400"}>{hasLetter ? "✓" : "○"} Contains a letter</p>
            <p className={hasNumber ? "text-green-600" : "text-gray-400"}>{hasNumber ? "✓" : "○"} Contains a number</p>
            <p className={hasSpecial ? "text-green-600" : "text-gray-400"}>{hasSpecial ? "✓" : "○"} Contains a special character</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Location</label>
          <div className="space-y-2">
            <select value={countryCode} onChange={(e) => { setCountryCode(e.target.value); clearError("country"); }} className={`w-full bg-white border rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${errors.country ? "border-red-500" : "border-gray-300"}`}>
              <option value="">Select Country</option>
              {LOCATIONS.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
            {errors.country && <p className="text-sm text-red-600 mt-1">{errors.country}</p>}
            {selectedCountry && (
              <select value={stateName} onChange={(e) => { setStateName(e.target.value); clearError("state"); }} className={`w-full bg-white border rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${errors.state ? "border-red-500" : "border-gray-300"}`}>
                <option value="">Select State / Region</option>
                {availableStates.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
              </select>
            )}
            {errors.state && <p className="text-sm text-red-600 mt-1">{errors.state}</p>}
            {selectedState && (
              <select value={neighborhood} onChange={(e) => { setNeighborhood(e.target.value); clearError("neighborhood"); }} className={`w-full bg-white border rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${errors.neighborhood ? "border-red-500" : "border-gray-300"}`}>
                <option value="">Select Neighborhood / City</option>
                {availableCities.map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
            )}
            {errors.neighborhood && <p className="text-sm text-red-600 mt-1">{errors.neighborhood}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
          <div className="flex gap-2">
            <input type="text" value={phoneCode} readOnly className="w-24 bg-gray-100 border border-gray-300 rounded-lg px-4 py-3 text-gray-600 cursor-not-allowed" />
            <input name="phoneNumber" type="tel" onChange={() => clearError("phoneNumber")} placeholder="8012345678" className={`flex-1 w-full bg-white border rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${errors.phoneNumber ? "border-red-500" : "border-gray-300"}`} />
          </div>
          {errors.phoneNumber && <p className="text-sm text-red-600 mt-1">{errors.phoneNumber}</p>}
        </div>

        <div className="pt-2">
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" checked={termsAccepted} onChange={(e) => { setTermsAccepted(e.target.checked); clearError("terms"); }} className="mt-1 w-4 h-4 rounded border-gray-300 text-slate-900" />
            <span className="text-xs text-gray-600">
              I agree to the <a href="#" className="text-[#583cfb] underline">Terms of Service</a> and <a href="#" className="text-[#583cfb] underline">Privacy Policy</a>.
            </span>
          </label>
          {errors.terms && <p className="text-sm text-red-600 mt-1">{errors.terms}</p>}
        </div>

        <button type="submit" disabled={loading} className="w-full bg-[#583cfb] hover:bg-[#472fc7] text-white py-3.5 rounded-lg font-bold shadow-md transition-colors disabled:opacity-50 mt-4">
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            href={`/login${callbackUrl !== "/browse" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
            onClick={() => {
              if (onSuccess) onSuccess();
            }}
            className="text-[#583cfb] font-bold hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </>
  );
}