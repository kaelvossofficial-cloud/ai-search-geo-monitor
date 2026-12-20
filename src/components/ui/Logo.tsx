import { cn } from "@/lib/utils";

export function CiteraLogo({
  className,
  showText = true,
  size = "md",
}: {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize = size === "sm" ? "text-base" : size === "lg" ? "text-xl" : "text-lg";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-xl bg-blue-600 shadow-sm shadow-blue-600/25 shrink-0",
          iconSize
        )}
      >
        <svg viewBox="0 0 32 32" className="h-[72%] w-[72%]" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="9" stroke="white" strokeWidth="2" strokeOpacity="0.28" />
          <path
            d="M22.2 10.8C20.6 9.1 18.4 8 16 8C11.6 8 8 11.6 8 16C8 20.4 11.6 24 16 24C18.6 24 20.9 22.7 22.4 20.8"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="22.5" cy="16" r="2.6" fill="#93C5FD" />
        </svg>
      </span>
      {showText && (
        <span className={cn("font-semibold tracking-tight text-slate-900", textSize)}>
          Citera
        </span>
      )}
    </span>
  );
}
