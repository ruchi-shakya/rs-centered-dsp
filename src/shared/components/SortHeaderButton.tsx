import { ArrowUpDown } from "lucide-react";
import type { ReactNode } from "react";

type SortHeaderButtonProps = {
  label: ReactNode;
  active: boolean;
  onClick: () => void;
  className?: string;
};

export default function SortHeaderButton(props: SortHeaderButtonProps) {
  const { label, active, onClick, className } = props;

  return (
    <button
      type="button"
      onClick={onClick}
      className={className ?? "inline-flex items-center gap-1 font-medium text-slate-500 transition hover:text-slate-800"}
    >
      <span>{label}</span>
      <ArrowUpDown className={["h-3.5 w-3.5", active ? "text-slate-800" : "text-slate-400"].join(" ")} />
    </button>
  );
}
