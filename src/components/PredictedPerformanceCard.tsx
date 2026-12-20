"use client";

import React, { useState, useEffect, useCallback } from "react";
import { BrainCircuit, RefreshCw, ShieldCheck, AlertTriangle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import {
  getRiskPrediction,
  recalculateRiskPrediction,
  getInsights,
} from "@/lib/api/dashboard";
import { useDashboardUI } from "@/context/DashboardUIContext";
import { RiskPredictionResponse } from "@/types/student";

function formatUpdatedTime(iso?: string): string {
  if (!iso) return "just now";
  const d = new Date(iso.endsWith("Z") || iso.includes("+") ? iso : `${iso}Z`);
  if (isNaN(d.getTime())) return "recently";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const PredictedPerformanceCard: React.FC = () => {
  const { user, isLoggedIn, isLoaded } = useAuth();
  const { setDashboardData } = useDashboardUI();

  const [prediction, setPrediction] = useState<RiskPredictionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [formattedTime, setFormattedTime] = useState<string>("—");

  const loadPrediction = useCallback(async () => {
    try {
      setIsLoading(true);
      setHasError(false);
      const res = await getRiskPrediction();
      setPrediction(res);
      setFormattedTime(formatUpdatedTime(res.created_at));
    } catch (err) {
      console.warn("Prediction unavailable right now:", err);
      setHasError(true);
      setPrediction(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isLoggedIn && process.env.NEXT_PUBLIC_USE_MOCK === "false") {
      setIsLoading(false);
      return;
    }
    loadPrediction();
  }, [isLoaded, isLoggedIn, user?.id, loadPrediction]);

  const handleRecalculate = async () => {
    try {
      setIsRecalculating(true);
      setHasError(false);
      const res = await recalculateRiskPrediction();
      setPrediction(res);
      setFormattedTime(formatUpdatedTime(res.created_at));
      // Sync updated ML insight sticky note if available
      getInsights()
        .then((insights) =>
          setDashboardData((prev) => ({
            ...prev,
            insights,
          }))
        )
        .catch(() => {});
    } catch (err) {
      console.warn("Prediction recalculation unavailable:", err);
      setHasError(true);
    } finally {
      setIsRecalculating(false);
    }
  };

  const level = prediction?.risk_level || "low";
  const badgeConfig =
    level === "high"
      ? {
          label: "High risk",
          classes: "bg-rose-500/15 text-rose-400 border-rose-500/30",
          dotClass: "bg-rose-400",
          probClass: "text-rose-400",
        }
      : level === "medium"
      ? {
          label: "Medium risk",
          classes: "bg-amber-500/15 text-amber-400 border-amber-500/30",
          dotClass: "bg-amber-400",
          probClass: "text-amber-400",
        }
      : {
          label: "Low risk",
          classes: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
          dotClass: "bg-emerald-400",
          probClass: "text-[#D2F800]",
        };

  const probabilityPct =
    prediction?.risk_probability !== undefined
      ? Math.round(prediction.risk_probability * 100)
      : 0;
  const reasons = prediction?.top_reasons || [];

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#14161C] border border-white/[0.07] p-6 shadow-card-dark transition-all duration-300 hover:border-white/[0.12]">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#D2F800]/10 border border-[#D2F800]/20 flex items-center justify-center text-[#D2F800] shrink-0">
            <BrainCircuit className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Predicted Performance &amp; Risk Analysis
            </h3>
            <p className="text-xs text-zinc-500 font-medium">
              {prediction?.status === "ok"
                ? `Model ${prediction.model_version || "rf-v1"} · updated ${formattedTime}`
                : "RandomForest + TreeSHAP Academic Risk Engine"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          {prediction?.status === "ok" && (
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${badgeConfig.classes}`}
            >
              <span className={`w-2 h-2 rounded-full ${badgeConfig.dotClass}`} />
              <span>{badgeConfig.label}</span>
            </span>
          )}

          <button
            type="button"
            onClick={handleRecalculate}
            disabled={isRecalculating || isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-[#D2F800] hover:text-black border border-white/10 text-xs font-bold text-zinc-200 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRecalculating ? "animate-spin" : ""}`}
            />
            <span>{isRecalculating ? "Updating..." : "Recalculate"}</span>
          </button>
        </div>
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="py-6 flex items-center justify-center text-xs text-zinc-400">
          Computing risk profile...
        </div>
      ) : hasError ? (
        <div className="pt-5 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-zinc-400">Prediction unavailable right now</p>
          <button
            type="button"
            onClick={loadPrediction}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer self-start sm:self-center"
          >
            Try again
          </button>
        </div>
      ) : prediction?.status !== "ok" ? (
        <div className="pt-5 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-white">Not enough data yet</p>
            <p className="text-xs text-zinc-400 mt-1">
              Mid-semester marks and attendance records are required before generating a risk forecast.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-zinc-400 self-start sm:self-center">
            Awaiting Marks
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5 items-center">
          {/* Left Metrics: Risk Probability & Grade Band */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-[#1A1D24] border border-white/[0.05]">
              <span className="text-xs text-zinc-400 font-medium block">
                Risk Probability
              </span>
              <span
                className={`text-2xl sm:text-3xl font-extrabold tabular-nums mt-1 block ${badgeConfig.probClass}`}
              >
                {probabilityPct}%
              </span>
              <span className="text-[11px] text-zinc-500 font-medium">
                {badgeConfig.label}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#1A1D24] border border-white/[0.05]">
              <span className="text-xs text-zinc-400 font-medium block">
                Predicted Grade
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums mt-1 block">
                Band {prediction.predicted_grade_band || "—"}
              </span>
              <span className="text-[11px] text-[#D2F800] font-medium">
                End-Sem Estimate
              </span>
            </div>
          </div>

          {/* Right List: Top-3 SHAP Factors */}
          <div className="lg:col-span-7 flex flex-col gap-2">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Key Contributing Factors (SHAP)
            </span>
            <ul className="flex flex-col gap-2">
              {reasons.slice(0, 3).map((r, idx) => (
                <li
                  key={`${r.feature}-${idx}`}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#1A1D24] border border-white/[0.05] text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {level === "low" && r.feature === "overall" ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 ${
                          level === "high" ? "text-rose-400" : "text-amber-400"
                        }`}
                      />
                    )}
                    <span className="text-zinc-200 font-medium truncate">
                      {r.message}
                    </span>
                  </div>
                  {r.impact > 0 && (
                    <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                      +{(r.impact * 100).toFixed(1)}%
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
