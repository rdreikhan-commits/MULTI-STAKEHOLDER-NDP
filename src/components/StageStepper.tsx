"use client";

import React from "react";
import { Check, Lock, RotateCcw } from "lucide-react";
import { NPD_STAGES_META } from "@/lib/constants";

export interface StageItem {
  id: string;
  stageNo: number;
  stageName: string;
  status: string;
  versionNo: string;
  slaDueAt?: string | null;
}

export function StageStepper({
  stages,
  selectedStageNo,
  onSelectStage,
}: {
  stages: StageItem[];
  selectedStageNo: number;
  onSelectStage: (stageNo: number) => void;
}) {
  return (
    <div className="w-full overflow-x-auto px-1 py-1.5">
      <div className="flex min-w-[680px] items-stretch gap-2">
        {NPD_STAGES_META.map((meta) => {
          const st = stages.find((s) => s.stageNo === meta.stageNo);
          const status = st?.status || "LOCKED";
          const isSelected = selectedStageNo === meta.stageNo;
          const isCompleted = status === "COMPLETED";
          const isRevision = status === "REVISION";
          const isActive = status === "IN_PROGRESS" || isRevision;
          const isLocked = status === "LOCKED";

          let pillClass =
            "border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] hover:border-[#CBD5E1]";
          if (isCompleted) {
            pillClass =
              "border-[#1D63ED]/25 bg-[#EFF6FF] text-[#1D63ED] hover:bg-[#DBEAFE]";
          } else if (isActive) {
            pillClass =
              "border-[#1D63ED] bg-[#1D63ED] text-white shadow-sm";
          }

          return (
            <button
              key={meta.stageNo}
              type="button"
              onClick={() => onSelectStage(meta.stageNo)}
              className={`relative flex flex-1 flex-col justify-between rounded-2xl border px-3 py-2.5 text-left transition-all ${pillClass} ${
                isSelected ? "ring-2 ring-[#1D63ED]/30 ring-offset-1" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono-num text-[11px] font-bold">
                  {meta.stageNo}. {st?.versionNo || "v1.0"}
                </span>
                {isCompleted ? (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1D63ED] text-white">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                ) : isRevision ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : isLocked ? (
                  <Lock className="h-3 w-3 opacity-60" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-white" />
                )}
              </div>
              <div className="mt-1.5 text-xs font-semibold leading-snug">
                {meta.shortName}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
