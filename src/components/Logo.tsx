"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LS_KEYS, readJSON } from "@/lib/store";

const DEFAULT_LOGO = "/logo-navajas.png";

export default function Logo({ size = 44, withText = true }: { size?: number; withText?: boolean }) {
  const [src, setSrc] = useState<string>(DEFAULT_LOGO);

  // El logo es editable desde el Panel de Administración (CMS) y persiste
  // en localStorage + base de datos. Se actualiza en vivo en toda la web.
  useEffect(() => {
    const sync = () => {
      setSrc(readJSON<string>(LS_KEYS.logo, DEFAULT_LOGO) || DEFAULT_LOGO);
    };
    sync();
    window.addEventListener("navajas:update", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("navajas:update", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <Link href="/" className="flex items-center gap-3 group">
      {/* El logo original es dorado sobre marrón oscuro: lo integramos con blend + marco dorado
          para que no rompa el UX sobre el header carbón */}
      <span
        className="relative overflow-hidden rounded-full shrink-0 ring-1 ring-[#D4A94E]/50 shadow-[0_4px_18px_-4px_rgba(212,169,78,0.6)]"
        style={{ width: size, height: size }}
      >
        <Image
          src={src}
          alt="Navaja's Club"
          fill
          className="object-cover scale-110"
          priority
          unoptimized={src.startsWith("data:")}
        />
      </span>
      {withText && (
        <span className="leading-none">
          <span className="font-display block text-[1.15rem] font-800 tracking-wide text-[#F5F2EB] group-hover:text-[#E3C77F] transition-colors font-bold">
            NAVAJA&rsquo;S
          </span>
          <span className="block text-[0.68rem] tracking-[0.45em] text-[#D4A94E] font-medium mt-0.5">
            CLUB
          </span>
        </span>
      )}
    </Link>
  );
}
