"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SignIn, SignUp } from "@clerk/nextjs";
import { Check, KeyRound, X, Eye, EyeOff } from "lucide-react";
import { NewsSphereLogo } from "@/components/Navbar";

const COMMON_PASSWORDS = new Set([
  "password",
  "12345678",
  "123456789",
  "qwerty123",
  "letmein123",
  "admin1234",
  "welcome123",
]);

function evaluatePassword(pw: string) {
  const rules = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /[0-9]/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
    notCommon: !COMMON_PASSWORDS.has(pw.toLowerCase()),
  };
  const score = Object.values(rules).filter(Boolean).length;
  return { rules, score, valid: score === 6 };
}

function generateStrongPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const nums = "23456789";
  const syms = "!@#$%&*?";
  const pick = (s: string) => s[Math.floor(Math.random() * s.length)];
  const chars = [
    pick(upper),
    pick(upper),
    pick(lower),
    pick(lower),
    pick(lower),
    pick(nums),
    pick(nums),
    pick(syms),
    pick(upper),
    pick(lower),
    pick(nums),
    pick(syms),
  ];
  return chars.sort(() => Math.random() - 0.5).join("");
}

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const pwCheck = evaluatePassword(password);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (mode === "signup") {
      if (!pwCheck.valid) {
        setError("Please choose a stronger password that meets all requirements.");
        return;
      }
      const cleanEmail = email.trim().toLowerCase();
      const usersMap = JSON.parse(localStorage.getItem("newssphere_registered_users") || "{}");
      usersMap[cleanEmail] = { email: cleanEmail, name, password };
      localStorage.setItem("newssphere_registered_users", JSON.stringify(usersMap));
      setMode("signin");
      setPassword("");
      setNotice("Account created! Please sign in to continue.");
      return;
    }

    const userEmail = email.trim().toLowerCase();
    const usersMap = JSON.parse(localStorage.getItem("newssphere_registered_users") || "{}");
    const reg = usersMap[userEmail];
    if (!reg) {
      setError("No account found for this email. Please sign up first.");
      return;
    }
    if (reg.password !== password) {
      setError("Incorrect password. Please try again.");
      return;
    }
    localStorage.setItem(
      "newssphere_user",
      JSON.stringify({
        email: userEmail,
        name: name || userEmail.split("@")[0] || "Reader",
      })
    );
    const perUserPrefs = localStorage.getItem(`newssphere_prefs_${userEmail}`);
    if (perUserPrefs) {
      localStorage.setItem("newssphere_prefs", perUserPrefs);
    }
    router.push("/settings?onboarding=1");
  }

  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (hasClerk) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#E8F5FD] px-4 py-10 gap-4">
        <div className="flex rounded-full bg-white p-1 border border-[#0B1F4D]/10">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              mode === "signin" ? "bg-[#0A5CFF] text-white" : "text-[#3E4C63]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              mode === "signup" ? "bg-[#0A5CFF] text-white" : "text-[#3E4C63]"
            }`}
          >
            Sign up
          </button>
        </div>
        {mode === "signin" ? (
          <SignIn routing="hash" forceRedirectUrl="/settings?onboarding=1" />
        ) : (
          <SignUp routing="hash" forceRedirectUrl="/settings?onboarding=1" />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#E8F5FD] px-4 py-10">
      <div className="ns-card w-full max-w-md p-8 text-[#0B1F4D]">
        <Link href="/" className="flex items-center gap-2.5 justify-center">
          <NewsSphereLogo className="h-8 w-8" />
          <span className="text-xl font-bold">
            NewsSphere <span className="text-[#0A5CFF]">AI</span>
          </span>
        </Link>

        <div className="mt-6 flex rounded-full bg-[#F4FAFF] p-1 border border-[#0B1F4D]/10">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`flex-1 rounded-full py-2 text-xs font-semibold ${
              mode === "signin" ? "bg-[#0A5CFF] text-white" : "text-[#3E4C63]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
              setNotice(null);
            }}
            className={`flex-1 rounded-full py-2 text-xs font-semibold ${
              mode === "signup" ? "bg-[#0A5CFF] text-white" : "text-[#3E4C63]"
            }`}
          >
            Sign up
          </button>
        </div>

        {notice && (
          <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
            {notice}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold mb-1">Full name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              type="email"
              required
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold">Password</label>
              {mode === "signup" && (
                <button
                  type="button"
                  onClick={() => setPassword(generateStrongPassword())}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A5CFF] hover:underline"
                >
                  <KeyRound className="h-3 w-3" /> Suggest strong password
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3.5 py-2.5 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-2.5 text-[#3E4C63] hover:text-[#0B1F4D]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {mode === "signup" && password.length > 0 && (
              <div className="mt-2.5 space-y-1.5 rounded-xl bg-[#F4FAFF] p-3 border border-[#0B1F4D]/10 text-[11px]">
                <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      pwCheck.score <= 2
                        ? "bg-rose-500 w-1/3"
                        : pwCheck.score <= 5
                        ? "bg-amber-500 w-2/3"
                        : "bg-emerald-500 w-full"
                    }`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1 text-[#3E4C63]">
                  {[
                    { ok: pwCheck.rules.length, label: "8+ characters" },
                    { ok: pwCheck.rules.upper, label: "Uppercase (A-Z)" },
                    { ok: pwCheck.rules.lower, label: "Lowercase (a-z)" },
                    { ok: pwCheck.rules.number, label: "Number (0-9)" },
                    { ok: pwCheck.rules.symbol, label: "Symbol (!@#$)" },
                    { ok: pwCheck.rules.notCommon, label: "Not common" },
                  ].map((r) => (
                    <span key={r.label} className="inline-flex items-center gap-1">
                      {r.ok ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <X className="h-3 w-3 text-rose-500" />
                      )}
                      {r.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#0A5CFF] py-3 text-sm font-semibold text-white hover:bg-[#084CE0]"
          >
            {mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
