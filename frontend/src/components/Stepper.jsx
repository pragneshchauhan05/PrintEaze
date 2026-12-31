import React from 'react';
import { Check } from 'lucide-react';

export function Stepper({ steps, currentStep }) {
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center justify-between gap-2">
        {steps.map((label, idx) => {
          const stepNum = idx + 1;
          const isCompleted = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;
          return (
            <li key={label} className="flex-1 flex flex-col items-center text-center">
              <div className="flex items-center w-full">
                <div
                  className={`flex-1 h-0.5 ${idx === 0 ? 'invisible' : isCompleted || isCurrent ? 'bg-primary' : 'bg-slate-200'}`}
                />
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 border-2 transition-colors ${
                    isCompleted
                      ? 'bg-primary border-primary text-white'
                      : isCurrent
                      ? 'bg-white border-primary text-primary'
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : stepNum}
                </div>
                <div
                  className={`flex-1 h-0.5 ${idx === steps.length - 1 ? 'invisible' : isCompleted ? 'bg-primary' : 'bg-slate-200'}`}
                />
              </div>
              <span
                className={`mt-1.5 text-[11px] sm:text-xs font-medium ${
                  isCurrent ? 'text-primary' : isCompleted ? 'text-dark' : 'text-slate-400'
                }`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
