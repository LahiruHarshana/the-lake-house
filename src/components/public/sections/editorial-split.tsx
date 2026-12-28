import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { cn } from "@/lib/cn";

export function EditorialSplit({
  eyebrow,
  heading,
  body,
  cta,
  image,
  reverse,
  className,
}: {
  eyebrow: string;
  heading: string;
  body: string;
  cta?: { label: string; href: string };
  image: { src: string; alt: string };
  reverse?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid items-center gap-10 py-20 lg:grid-cols-2 lg:gap-16", className)}>
      <Reveal className={cn(reverse && "lg:order-2")}>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="headline mt-4 max-w-xl">{heading}</h2>
        <p className="mt-6 max-w-lg text-lg leading-8 text-muted">{body}</p>
        {cta ? (
          <Link href={cta.href} className="btn btn-line mt-8">
            {cta.label}
          </Link>
        ) : null}
      </Reveal>
      <div className={cn("relative min-h-[380px] overflow-hidden rounded-[2rem] sm:min-h-[480px]", reverse && "lg:order-1")}>
        <Image src={image.src} alt={image.alt} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
      </div>
    </div>
  );
}