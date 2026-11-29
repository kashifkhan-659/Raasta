import type { ReactNode } from "react";
import { Check } from "lucide-react";

type Props = {
  type?: "radio" | "checkbox";
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  detail?: string;
  disabled?: boolean;
  icon?: ReactNode;
};

/** A large tappable card that is a real radio/checkbox input (keyboard: arrows for radio, space for checkbox). */
export function ChoiceCard({ type = "radio", name, value, checked, onChange, title, detail, disabled, icon }: Props) {
  return (
    <label className={`block ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
      <input type={type} name={name} value={value} checked={checked} onChange={onChange} disabled={disabled} className="peer sr-only" />
      <span className="flex min-h-14 items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-soft transition-colors duration-150 peer-checked:border-primary peer-checked:ring-2 peer-checked:ring-primary peer-checked:bg-primary-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:border-primary">
        <span
          aria-hidden
          className={`flex size-6 shrink-0 items-center justify-center border-2 ${type === "radio" ? "rounded-full" : "rounded-md"} ${checked ? "border-primary bg-primary-fill text-white" : "border-line-strong"}`}
        >
          {checked && <Check size={14} strokeWidth={3} />}
        </span>
        {icon}
        <span className="flex flex-col">
          <span className="font-medium">{title}</span>
          {detail && <span className="text-sm text-muted">{detail}</span>}
        </span>
      </span>
    </label>
  );
}
