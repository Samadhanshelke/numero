import { Info } from "lucide-react";

// Reusable info tooltip component
export function InfoTooltip({ text, className = '' }: { text: string; className?: string }) {
    // note: we use role="tooltip" on the popup and aria-describedby on the button for accessibility
    const id = `info-tip-${Math.random().toString(36).slice(2, 9)}`;
    return (
      <span className={`relative inline-flex items-center ${className}`}>
        <button
          aria-describedby={id}
          type="button"
          className="flex items-center justify-center w-6 h-6 rounded-full bg-white/6 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20"
        >
          <Info className="w-4 h-4 text-white/70" />
        </button>
  
        {/* Tooltip: hidden by default, show on parent hover/focus-within */}
        <div
          id={id}
          role="tooltip"
          className="pointer-events-none absolute z-50 w-64 right-0 transform translate-y-2 opacity-0 scale-95 transition-all duration-150 ease-out 
                     origin-top-right group-hover:opacity-100 group-hover:translate-y-3 group-hover:scale-100
                     group-focus-within:opacity-100 group-focus-within:translate-y-3 group-focus-within:scale-100"
          style={{ right: '0' }}
        >
          <div className="bg-[#0b1226] border border-white/8 text-white text-xs p-3 rounded shadow-lg">
            {text}
          </div>
        </div>
  
        {/* Workaround so hover/focus applies to sibling tooltip:
            wrap button in a parent with group styles when using; but we provide a small inline wrapper below when used. */}
      </span>
    );
  }
  