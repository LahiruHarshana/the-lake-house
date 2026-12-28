import { PrimaryButton } from "@/components/public/openbrief";
import styles from "./creative-public.module.css";

export function CreativeEmpty({
  eyebrow,
  title,
  body,
  cta,
}: {
  eyebrow: string;
  title: string;
  body: string;
  cta?: { href: string; label: string };
}) {
  return (
    <section className={`${styles.page} ${styles.empty}`}>
      <div className={styles.shell}>
        <div className="mx-auto max-w-2xl rounded-[var(--lh-radius-media)] bg-[var(--lh-surface-soft)] p-8 md:p-12">
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2 className={`${styles.h2} mt-4`}>{title}</h2>
          <p className={`${styles.body} mx-auto mt-4 max-w-lg`}>{body}</p>
          {cta ? (
            <div className="mt-8 flex justify-center">
              <PrimaryButton href={cta.href} variant="dark">
                {cta.label}
              </PrimaryButton>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
