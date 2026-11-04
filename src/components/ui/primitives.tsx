import { Check, ChevronDown, Search } from "lucide-react";
import {
  cloneElement,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type TableHTMLAttributes,
} from "react";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function Card({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-start justify-between gap-3 p-3.5 pb-2", className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-sm font-semibold tracking-tight text-slate-950", className)} {...props} />;
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs text-slate-500", className)} {...props} />;
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-3.5 pt-2", className)} {...props} />;
}

export function Button({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "secondary" | "ghost" | "outline";
  size?: "default" | "sm";
  children: ReactNode;
}) {
  const variantClass =
    variant === "default"
      ? "theme-btn-primary text-white hover:opacity-95"
      : variant === "secondary"
        ? "border border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
        : variant === "outline"
          ? "border border-slate-200 bg-white text-slate-700 hover:bg-blue-50 hover:text-slate-950"
        : "text-slate-600 hover:bg-blue-50";

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-lg px-3 text-[13px] font-medium transition",
        size === "sm" ? "h-7 px-2.5 text-xs" : "h-8.5",
        variantClass,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function Label({
  className,
  ...props
}: HTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("text-[13px] font-medium text-slate-700", className)} {...props} />;
}

export function Tabs({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-4", className)} {...props}>{children}</div>;
}

export function TabsList({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "grid h-11 w-full grid-cols-3 items-center rounded-2xl border border-slate-200 bg-slate-100/80 p-1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)]",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  active,
  children,
  ...props
}: HTMLAttributes<HTMLButtonElement> & { active?: boolean; children: ReactNode }) {
  return (
    <button
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-xl px-3 text-[13px] font-medium transition",
        active
          ? "bg-white text-slate-950 shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
          : "text-slate-500 hover:text-slate-950",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Table({
  className,
  ...props
}: TableHTMLAttributes<HTMLTableElement>) {
  return <table className={cn("w-full caption-bottom text-sm", className)} {...props} />;
}

export function TableHeader({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={className} {...props} />;
}

export function TableBody({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={className} {...props} />;
}

export function TableRow({
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={className} {...props} />;
}

export function TableHead({
  className,
  ...props
}: HTMLAttributes<HTMLTableCellElement> & { colSpan?: number }) {
  return (
    <th
      className={cn(
        "h-10 px-3 text-left align-middle text-[11px] font-medium uppercase tracking-[0.08em] text-slate-500",
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({
  className,
  ...props
}: HTMLAttributes<HTMLTableCellElement> & { colSpan?: number }) {
  return <td className={cn("h-11 px-3 align-middle text-sm text-slate-700", className)} {...props} />;
}

export function Th({
  className,
  ...props
}: HTMLAttributes<HTMLTableCellElement>) {
  return <TableHead className={className} {...props} />;
}

export function Td({
  className,
  ...props
}: HTMLAttributes<HTMLTableCellElement>) {
  return <TableCell className={className} {...props} />;
}

export function Separator({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("h-px bg-slate-200", className)} {...props} />;
}

export function Switch({
  className,
  checked = false,
  onChange,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> & {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "inline-flex h-6 w-11 items-center rounded-full border transition",
        checked ? "border-blue-500 bg-blue-500" : "border-slate-300 bg-slate-200",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "ml-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition",
          checked ? "translate-x-5" : "translate-x-0",
        )}
      />
    </button>
  );
}

export function Checkbox({
  className,
  checked = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { checked?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      className={cn(
        "inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[4px] border transition",
        checked ? "border-blue-500 bg-blue-500 text-white" : "border-slate-300 bg-white text-transparent",
        className,
      )}
      {...props}
    >
      <Check className="h-3 w-3" />
    </button>
  );
}

type FloatingContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement>;
  contentRef: React.RefObject<HTMLDivElement>;
};

const FloatingContext = createContext<FloatingContextValue | null>(null);

function useFloatingContext(componentName: string) {
  const context = useContext(FloatingContext);
  if (!context) {
    throw new Error(`${componentName} must be used within a matching container`);
  }
  return context;
}

export function Popover({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null as unknown as HTMLButtonElement);
  const contentRef = useRef<HTMLDivElement>(null as unknown as HTMLDivElement);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (contentRef.current?.contains(target)) return;
      onOpenChange(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open, onOpenChange]);

  return (
    <FloatingContext.Provider value={{ open, setOpen: onOpenChange, triggerRef, contentRef }}>
      <div className="relative">{children}</div>
    </FloatingContext.Provider>
  );
}

export function PopoverTrigger({
  asChild = false,
  children,
}: {
  asChild?: boolean;
  children: ReactElement;
}) {
  const context = useFloatingContext("PopoverTrigger");
  const child = children as ReactElement<{ onClick?: () => void }>;
  if (!asChild) {
    return (
      <button ref={context.triggerRef} type="button" onClick={() => context.setOpen(!context.open)}>
        {children}
      </button>
    );
  }
  return cloneElement(child as ReactElement<any>, {
    ref: context.triggerRef as never,
    onClick: () => context.setOpen(!context.open),
  });
}

export function PopoverContent({
  className,
  align = "start",
  ...props
}: HTMLAttributes<HTMLDivElement> & { align?: "start" | "center" | "end" }) {
  const context = useFloatingContext("PopoverContent");
  if (!context.open) return null;
  return (
    <div
      ref={context.contentRef}
      className={cn(
        "absolute top-[calc(100%+8px)] z-50 rounded-2xl border border-slate-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.14)]",
        align === "start" ? "left-0" : align === "center" ? "left-1/2 -translate-x-1/2" : "right-0",
        className,
      )}
      {...props}
    />
  );
}

export function Command({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("w-full", className)} {...props} />;
}

export function CommandInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white", className)} {...props} />;
}

export function CommandList({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("w-full", className)} {...props} />;
}

export function CommandGroup({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("w-full", className)} {...props} />;
}

type SelectContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  value?: string;
  onValueChange?: (value: string) => void;
  triggerRef: React.RefObject<HTMLButtonElement>;
  contentRef: React.RefObject<HTMLDivElement>;
};

const SelectContext = createContext<SelectContextValue | null>(null);

function useSelectContext(componentName: string) {
  const context = useContext(SelectContext);
  if (!context) {
    throw new Error(`${componentName} must be used within Select`);
  }
  return context;
}

export function Select({
  value,
  onValueChange,
  children,
}: {
  value?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null as unknown as HTMLButtonElement);
  const contentRef = useRef<HTMLDivElement>(null as unknown as HTMLDivElement);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (contentRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  return (
    <SelectContext.Provider value={{ open, setOpen, value, onValueChange, triggerRef, contentRef }}>
      <div className="relative">{children}</div>
    </SelectContext.Provider>
  );
}

export function SelectTrigger({
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  const context = useSelectContext("SelectTrigger");
  return (
    <button
      ref={context.triggerRef}
      type="button"
      onClick={() => context.setOpen(!context.open)}
      className={cn(
        "flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 text-left text-[14px] text-slate-700 transition focus:border-blue-400",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  const context = useSelectContext("SelectValue");
  return <span className="truncate">{context.value ?? placeholder ?? ""}</span>;
}

export function SelectContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const context = useSelectContext("SelectContent");
  if (!context.open) return null;
  return (
    <div
      ref={context.contentRef}
      className={cn(
        "absolute top-[calc(100%+8px)] z-50 max-h-64 w-full overflow-auto rounded-2xl border border-slate-200 bg-white p-1 shadow-[0_16px_40px_rgba(15,23,42,0.14)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function SelectItem({
  className,
  value,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { value: string }) {
  const context = useSelectContext("SelectItem");
  return (
    <div
      role="option"
      aria-selected={context.value === value}
      onClick={() => {
        context.onValueChange?.(value);
        context.setOpen(false);
      }}
      className={cn(
        "flex cursor-pointer items-center rounded-xl px-3 py-2 text-[14px] text-slate-700 transition hover:bg-blue-50 hover:text-blue-700",
        context.value === value && "bg-blue-50 text-blue-700",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Dialog({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open, onOpenChange]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/30 p-4">
      <div className="relative w-full max-w-lg">{children}</div>
    </div>
  );
}

export function DialogHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-1.5 text-center sm:text-left", className)} {...props} />;
}

export function DialogTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-lg font-semibold text-slate-950", className)} {...props} />;
}

export function DialogDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-slate-500", className)} {...props} />;
}

export function DialogContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.14)]", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function DialogFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-center justify-end gap-2", className)} {...props} />;
}

export type SearchableSelectOption = {
  value: string;
  label: string;
  searchText?: string;
};

type SearchableSelectProps = {
  value: string;
  options: SearchableSelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  dropdownClassName?: string;
  triggerClassName?: string;
};

export function SearchableSelect({
  value,
  options,
  onChange,
  disabled = false,
  placeholder = "Select option",
  searchPlaceholder = "Search...",
  emptyMessage = "No matching options",
  className,
  dropdownClassName,
  triggerClassName,
}: SearchableSelectProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return options;
    return options.filter((option) => {
      const haystack = `${option.label} ${option.searchText ?? option.value}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current) return;
      const target = event.target as Node;
      if (!containerRef.current.contains(target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          setOpen((current) => !current);
          setQuery("");
        }}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 text-left text-[14px] text-slate-700 outline-none transition focus:border-blue-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500",
          triggerClassName,
        )}
      >
        <span className="truncate">{selectedOption?.label ?? placeholder}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-400 transition", open ? "rotate-180" : "")} />
      </button>

      {open ? (
        <div className={cn("absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_16px_40px_rgba(15,23,42,0.14)]", dropdownClassName)}>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-[14px] text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white"
            />
          </div>
          <div className="mt-2 max-h-64 overflow-y-auto">
            {filteredOptions.length ? (
              filteredOptions.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={cn(
                      "group relative flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[14px] transition",
                      isSelected ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-blue-50 hover:text-blue-700",
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected ? <Check className="h-4 w-4 shrink-0" /> : null}
                    {option.label.length > 16 ? (
                      <div className="pointer-events-none absolute inset-x-1 top-1/2 z-20 hidden -translate-y-1/2 rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[12px] font-medium text-blue-700 shadow-sm group-hover:block">
                        {option.label}
                      </div>
                    ) : null}
                  </button>
                );
              })
            ) : (
              <div className="px-3 py-3 text-[13px] text-slate-500">{emptyMessage}</div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
