import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function ProtectedRoute({ children, roles }) {
  const { user, loading, authError, refresh, clearTokens } = useAuth();
  const navigate = useNavigate();
  const [retrying, setRetrying] = useState(false);

  if (loading || user === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5]">
        <div className="text-copper text-sm tracking-[0.3em] uppercase">Loading</div>
      </div>
    );
  }

  if (!user && authError) {
    const handleRetry = async () => {
      setRetrying(true);
      try {
        await refresh();
      } finally {
        setRetrying(false);
      }
    };
    const handleBackToLogin = () => {
      clearTokens();
      navigate("/admin/login", { replace: true });
    };

    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#FAF8F5]">
        <div className="w-full max-w-md rounded-xl border border-[#DAC1BF] bg-white p-8 shadow-sm text-center space-y-4">
          <div className="text-xs tracking-[0.25em] uppercase text-[#8A501C] font-semibold">
            Advisory Console
          </div>
          <h1 className="font-serif-display text-2xl text-[#201B15]">Connection Interrupted</h1>
          <p role="alert" className="text-sm text-[#544341] leading-relaxed">
            {authError}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#4B0F0F] text-white text-xs tracking-[0.15em] uppercase font-semibold hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {retrying ? "Reconnecting…" : "Retry Connection"}
            </button>
            <button
              type="button"
              onClick={handleBackToLogin}
              className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#DAC1BF] text-[#201B15] text-xs tracking-[0.15em] uppercase font-semibold hover:bg-[#F7ECE2] cursor-pointer"
            >
              Sign In Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/admin" replace />;
  }
  return children;
}
