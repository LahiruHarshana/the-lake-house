import { Suspense } from "react";
import { PublicTransition } from "@/app/(public)/public-transition";

export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={children}>
      <PublicTransition>{children}</PublicTransition>
    </Suspense>
  );
}