import React from 'react';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="SorghumCare">
      <span className={`${compact ? 'w-8 h-8 text-base rounded-xl' : 'w-10 h-10 text-xl rounded-2xl'} bg-[#163422] flex items-center justify-center text-white font-bold shadow-[0_4px_10px_rgba(22,52,34,0.18)]`} aria-hidden="true">
        🌾
      </span>
      <span className={`${compact ? 'text-xl' : 'text-2xl'} font-extrabold tracking-tight text-[#163422]`}>SorghumCare</span>
    </span>
  );
}
