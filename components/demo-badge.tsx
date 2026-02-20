"use client";

export function DemoBadge() {
  return (
    <div className="flex justify-center mb-6">
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
        Demo Mode
      </span>
    </div>
  );
}
