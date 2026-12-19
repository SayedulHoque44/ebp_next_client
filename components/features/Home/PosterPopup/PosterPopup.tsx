"use client";
import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { IoClose } from "react-icons/io5";
import SystemManagementHooks from "@/features/System/hooks/system.hooks";
import { QUERY_KEY } from "@/constants/constendData";

/** System category (Admin Management → System Types) whose posters feed this popup */
const WEB_SYSTEM_CATEGORY = "Web_Sayed";

/**
 * PosterPopup
 *
 * Shows the first "Active" poster of the Web_Sayed system as a modal popup
 * on every homepage load. Managed from Admin Management → System Types → Posters.
 */
const PosterPopup = () => {
  const { data } = SystemManagementHooks.useGetAllSystems({
    queryKey: [QUERY_KEY.SYSTEMS],
  });

  const poster = useMemo(() => {
    const webSystem = data?.data?.find(
      (system) => system.category === WEB_SYSTEM_CATEGORY,
    );
    return webSystem?.posters?.find(
      (p) => p.status === "Active" && p.url?.trim(),
    );
  }, [data]);

  const [open, setOpen] = useState(true);
  const [loaded, setLoaded] = useState(false);

  const visible = open && !!poster && loaded;

  // Lock body scroll & close on Escape while visible
  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [visible]);

  if (!poster || !open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={poster.name}
      onClick={() => setOpen(false)}
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm transition-opacity duration-300 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative transition-transform duration-300 ${
          visible ? "scale-100" : "scale-95"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close poster"
          className="absolute -right-3 -top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-800 shadow-lg transition hover:scale-110 hover:bg-gray-100"
        >
          <IoClose size={22} />
        </button>
        <Image
          src={poster.url}
          sizes="(max-width: 640px) 92vw, 600px"
          alt={poster.name}
          width={900}
          height={1200}
          priority
          onLoad={() => setLoaded(true)}
          onError={() => setOpen(false)}
          className="h-auto max-h-[85vh] w-auto max-w-[92vw] rounded-xl object-contain shadow-2xl sm:max-w-[600px]"
        />
      </div>
    </div>
  );
};

export default PosterPopup;
