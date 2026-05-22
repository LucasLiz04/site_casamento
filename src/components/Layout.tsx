import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { ScrollToTop } from "./ScrollToTop";

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const handleNavigate = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen font-body text-gray-800 bg-white">
      <Navbar onNavigate={handleNavigate} />
      <main>{children}</main>
      <ScrollToTop />
      <footer className="py-12 bg-gray-50 text-center">
        <p className="font-display text-2xl text-primary mb-4">Rafaela & Lucas Liz</p>
        <p className="text-sm text-gray-500">22 de Agosto de 2026</p>
      </footer>
    </div>
  );
};
