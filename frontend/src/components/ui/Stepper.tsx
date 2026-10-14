import React from 'react';
import { Check } from 'lucide-react';

export interface StepItem {
  number: number;
  title: string;
  subtitle?: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStep: number;
  onStepClick?: (stepNumber: number) => void;
  className?: string;
}

export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  onStepClick,
  className = '',
}) => {
  return (
    <nav aria-label="Progress Stepper" className={`w-full ${className}`}>
      <ol className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {steps.map((step) => {
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;
          const isClickable = Boolean(onStepClick);

          return (
            <li key={step.number} className="w-full">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => onStepClick?.(step.number)}
                aria-current={isActive ? 'step' : undefined}
                className={`w-full min-h-[48px] p-2.5 rounded-craft text-xs font-semibold text-left transition-all border flex flex-col justify-between focus-ring ${
                  isActive
                    ? 'bg-craft-primary text-white border-craft-primary shadow-craft-sm scale-[1.02]'
                    : isCompleted
                    ? 'bg-craft-secondary-light text-craft-secondary border-craft-secondary/30 hover:border-craft-secondary'
                    : 'bg-white text-craft-text-muted border-craft-border hover:bg-craft-subtle'
                } ${isClickable ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`text-[10px] uppercase font-bold tracking-wider ${isActive ? 'text-craft-gold-light' : ''}`}>
                    Step 0{step.number}
                  </span>
                  {isCompleted && (
                    <span className="w-4 h-4 rounded-full bg-craft-secondary text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div className="truncate font-medium text-[11px] mt-0.5">
                  {step.title.includes(': ') ? step.title.split(': ')[1] : step.title}
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
