import Image from "next/image";
import { Reveal } from "@/components/animations/reveal";

export function PageHero({
  eyebrow,
  title,
  children,
  image,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  image?: { src: string; alt: string };
}) {
  return (
    <header className="border-b border-line bg-ivory">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 pt-28 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-end">
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="headline mt-4 max-w-3xl">{title}</h1>
          {children ? <div className="mt-5 max-w-2xl space-y-3 text-base leading-7 text-muted">{children}</div> : null}
        </Reveal>
        {image ? (
          <div className="relative min-h-[280px] overflow-hidden rounded-[2rem] lg:min-h-[360px]">
            <Image src={image.src} alt={image.alt} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 40vw" priority />
          </div>
        ) : null}
      </div>
    </header>
  );
}