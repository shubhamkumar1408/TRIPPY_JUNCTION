import { COMPANY_INFO } from '../data/travelData';

export const BRAND_LOGO_SRC =
  './assets/aistudio/WhatsApp_Image_2026-12-07_at_1.01.26_PM_cc88a0fd.jpeg';

interface BrandLogoProps {
  variant?: 'horizontal' | 'full';
  darkSurface?: boolean;
}

export function BrandLogo({ variant = 'horizontal', darkSurface = false }: BrandLogoProps) {
  if (variant === 'full') {
    return (
      <div className="inline-flex items-center gap-4 bg-white rounded-xl px-4 py-3 border border-slate-200/80 shadow-xs">
        <img
          src={BRAND_LOGO_SRC}
          alt={`${COMPANY_INFO.name} official mountain logo`}
          className="w-16 h-16 object-contain shrink-0"
        />
        <div className="leading-tight">
          <span className="block font-display text-xl font-bold tracking-tight text-[#131736]">
            TRIPPY <span className="text-[#0284C7]">JUNCTION</span>
          </span>
          <span className="block text-[11px] font-medium text-slate-600 mt-0.5">
            Uttarakhand · Rajasthan · Himachal
          </span>
          <span className="block h-0.5 w-24 mt-1.5 rounded-full bg-gradient-to-r from-[#E53935] via-[#F59E0B] via-[#0EA5E9] to-[#16A34A]" />
        </div>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <span
        className={`w-11 h-11 rounded-lg overflow-hidden flex items-center justify-center shrink-0 ${
          darkSurface ? 'bg-white p-0.5' : ''
        }`}
      >
        <img
          src={BRAND_LOGO_SRC}
          alt={`${COMPANY_INFO.name} logo`}
          className={`w-full h-full object-contain ${
            darkSurface ? '' : 'mix-blend-multiply'
          }`}
        />
      </span>
      <span className="leading-none whitespace-nowrap">
        <span
          className={`block font-display text-lg sm:text-xl font-bold tracking-tight ${
            darkSurface ? 'text-white' : 'text-[#131736]'
          }`}
        >
          TRIPPY <span className="text-[#0284C7]">JUNCTION</span>
        </span>
        <span className="block h-[2px] w-full mt-1 rounded-full bg-gradient-to-r from-[#E53935] via-[#F59E0B] via-[#0EA5E9] to-[#16A34A]" />
      </span>
    </span>
  );
}
