import { cn } from "@/lib/cn";

export function SectionShell({
  children,
  className,
  id,
  tone = "ivory",
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  tone?: "ivory" | "white" | "forest";
}) {
  return (
    <section
      id={id}
      className={cn(
        "public-section",
        tone === "ivory" && "bg-ivory",
        tone === "white" && "bg-white",
        tone === "forest" && "bg-forest text-white",
        className,
      )}
    >
      <div className="mx-auto max-w-[1440px] px-6">{children}</div>
    </section>
  );
}

export function SectionIntro({
  eyebrow,
  heading,
  lead,
  align = "left",
  inverted,
}: {
  eyebrow: string;
  heading: string;
  lead?: string;
  align?: "left" | "center";
  inverted?: boolean;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
      <p className={cn("eyebrow", inverted && "text-sand")}>{eyebrow}</p>
      <h2 className={cn("headline mt-4", inverted && "text-white")}>{heading}</h2>
      {lead ? <p className={cn("mt-5 text-lg leading-8", inverted ? "text-white/85" : "text-muted")}>{lead}</p> : null}
    </div>
  );
}