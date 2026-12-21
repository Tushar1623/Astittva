import { useState, useEffect, useRef } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { isLocalBackend, wakeBackend } from "@/lib/api";
import { LOGO_URL } from "@/lib/site";
import { toast } from "sonner";
import Seo from "@/components/Seo";

export default function AdminLoginPage() {
  const { login, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLocalBackend()) {
      wakeBackend({ maxWaitMs: 35000 }).catch(() => {});
    }
  }, []);

  if (user && user !== false) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (loading || authLoading) return;
    const formElements = e.currentTarget?.elements;
    const submittedEmail = (
      emailRef.current?.value ||
      formElements?.email?.value ||
      email ||
      ""
    ).trim();
    const submittedPassword =
      passwordRef.current?.value ||
      formElements?.password?.value ||
      password ||
      "";
    if (submittedEmail !== email) setEmail(submittedEmail);
    if (submittedPassword !== password) setPassword(submittedPassword);

    if (!submittedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submittedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!submittedPassword) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    setError("");
    setStatusMsg("");

    const slowTimer = setTimeout(() => {
      setStatusMsg((prev) => prev || "Connecting to advisory server… please wait.");
    }, 2500);

    try {
      const res = await login(submittedEmail, submittedPassword, {
        onStatus: (msg) => setStatusMsg(msg),
      });
      if (res.ok) {
        toast.success("Welcome back");
        navigate("/admin", { replace: true });
      } else {
        setError(res.error || "Unable to sign in right now. Please try again.");
      }
    } finally {
      clearTimeout(slowTimer);
      setStatusMsg("");
      setLoading(false);
    }
  };

  return (
    <div data-testid="admin-login-page" className="min-h-screen relative flex items-center justify-center px-4 sm:px-6 py-12 overflow-hidden bg-gradient-to-br from-[#31070C] via-[#450C13] to-[#1E0407]">
      <Seo title="Admin Console | Astittva" noIndex={true} path="/admin/login" />

      {/* Ambient luxury radial halos */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 25%, rgba(184, 115, 51, 0.16) 0%, transparent 70%), " +
            "radial-gradient(ellipse 40% 40% at 80% 80%, rgba(106, 30, 45, 0.20) 0%, transparent 60%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-[14px] bg-[#31070C] border border-[#D9B36C]/60 shadow-[0_8px_24px_rgba(0,0,0,0.5)] p-2.5 mx-auto mb-5">
            <img src={LOGO_URL} alt="Astittva" className="w-full h-full object-contain" />
          </div>
          <div className="font-sans text-[10px] tracking-[0.45em] uppercase text-[#D9B36C] font-bold mb-2">
            Astittva Marketing Group
          </div>
          <h1 className="font-serif-display text-3xl sm:text-4xl text-white font-medium tracking-tight">
            Advisory Console
          </h1>
          <p className="text-white/50 text-xs mt-2 max-w-xs mx-auto">
            Authorized management access for private client listings and candidate applications.
          </p>
        </div>

        {/* Login Card */}
        <form
          onSubmit={submit}
          className="rounded-[14px] border border-[#D9B36C]/35 p-8 sm:p-10 space-y-5 shadow-[0_24px_64px_rgba(0,0,0,0.6)] backdrop-blur-2xl"
          style={{
            background: "linear-gradient(135deg, rgba(49, 7, 12, 0.90) 0%, rgba(30, 4, 7, 0.94) 100%)",
          }}
          data-testid="login-form"
        >
          <div>
            <label htmlFor="admin-login-email" className="block text-[10px] tracking-[0.25em] uppercase text-[#D4A359] font-semibold mb-2">
              Email Address
            </label>
            <input
              ref={emailRef}
              id="admin-login-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              data-testid="login-email"
              className="admin-login-input w-full h-12 px-4 rounded-[8px] bg-black/35 border border-white/15 focus:border-[#D4A359] focus:bg-black/50 text-white text-sm placeholder-white/30 transition-all outline-none"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              placeholder="admin@astitva.com"
              autoFocus
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="admin-login-password" className="block text-[10px] tracking-[0.25em] uppercase text-[#D4A359] font-semibold">
                Password
              </label>
            </div>
            <div className="relative">
              <input
                ref={passwordRef}
                id="admin-login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
                data-testid="login-password"
                className="admin-login-input w-full h-12 pl-4 pr-12 rounded-[8px] bg-black/35 border border-white/15 focus:border-[#D4A359] focus:bg-black/50 text-white text-sm placeholder-white/30 transition-all outline-none"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder="••••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                data-testid="login-toggle-password"
                className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-white/60 hover:text-[#D4A359] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {(statusMsg || authLoading) && !error && (
            <div role="status" data-testid="login-status" className="p-3 rounded-[6px] bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
              {statusMsg || "Verifying active session…"}
            </div>
          )}

          {error && (
            <div role="alert" data-testid="login-error" className="p-3 rounded-[6px] bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || authLoading}
            data-testid="login-submit"
            className="w-full min-h-[48px] h-12 rounded-[8px] text-white font-sans text-xs tracking-[0.20em] uppercase font-semibold transition-all duration-300 hover:brightness-110 active:scale-[0.99] disabled:opacity-50 shadow-[0_6px_20px_rgba(184,115,51,0.35)] cursor-pointer disabled:cursor-not-allowed"
            style={{
              background: "linear-gradient(135deg, #B87333 0%, #D4A359 50%, #B87333 100%)",
            }}
          >
            {authLoading ? "Checking Session…" : loading ? "Authenticating…" : "Access Console"}
          </button>

        </form>
      </div>
    </div>
  );
}
