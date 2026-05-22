import type { ReactNode } from "react";
import { clsx } from "clsx";

interface SectionContainerProps {
  id: string;
  children: ReactNode;
  className?: string;
  fullWidth?: boolean;
}

export const SectionContainer = ({ id, children, className, fullWidth = false }: SectionContainerProps) => {
  return (
    <section id={id} className={clsx("w-full py-16 md:py-24 scroll-mt-20", className)}>
      <div className={clsx("mx-auto px-4", !fullWidth && "max-w-6xl")}>
        {children}
      </div>
    </section>
  );
};
