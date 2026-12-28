"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { scheduleScrollTriggerRefresh } from "@/components/public/home/sections/creative-02/gsap";

export function PublicTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  useEffect(() => {
    scheduleScrollTriggerRefresh();
    void document.fonts.ready.then(() => scheduleScrollTriggerRefresh());
  }, [pathname]);

  if (reduce || pathname === "/") return children;
  return (
    <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.22, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}