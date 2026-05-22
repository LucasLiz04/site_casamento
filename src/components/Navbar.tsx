import { useState, useEffect } from "react";
import { clsx } from "clsx";

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
}

export const Navbar = ({ onNavigate }: NavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={clsx(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 flex flex-col items-center py-6 md:py-8",
        isScrolled ? "bg-white/95 shadow-md backdrop-blur-md py-4" : "bg-transparent"
      )}
    >
      {/* Names at the top when not scrolled */}
      <div className={clsx(
        "font-display text-2xl md:text-3xl transition-all duration-500 mb-4",
        isScrolled ? "opacity-0 h-0 overflow-hidden mb-0" : "opacity-100"
      )}>
        <span className={clsx("transition-colors duration-500", isScrolled ? "text-gray-800" : "text-white text-shadow")}>Rafaela</span>
        <span className={clsx("mx-2 font-script text-xl transition-colors duration-500", isScrolled ? "text-gray-400" : "text-white/60 text-shadow")}>&</span>
        <span className={clsx("transition-colors duration-500", isScrolled ? "text-gray-800" : "text-white text-shadow")}>Lucas Liz</span>
      </div>

      <div className={clsx(
        "flex flex-wrap justify-center gap-x-2 gap-y-2 md:gap-12 font-body font-semibold uppercase tracking-[0.1em] md:tracking-[0.25em] text-[9px] md:text-xs transition-all duration-500 px-4",
        isScrolled ? "text-gray-900" : "text-white text-shadow-md"
      )}>
        <button onClick={() => onNavigate("hero")} className="hover:text-primary transition-colors cursor-pointer px-2 py-1">
          Início
        </button>
        <button onClick={() => onNavigate("rsvp")} className="hover:text-primary transition-colors cursor-pointer px-2 py-1">
          Confirmar Presença
        </button>
        <button onClick={() => onNavigate("gifts")} className="hover:text-primary transition-colors cursor-pointer px-2 py-1">
          Presentes
        </button>
        <button onClick={() => onNavigate("location")} className="hover:text-primary transition-colors cursor-pointer px-2 py-1">
          Local
        </button>
        <button onClick={() => onNavigate("beauty-salons")} className="hover:text-primary transition-colors cursor-pointer px-2 py-1">
          Salões
        </button>
      </div>
    </nav>
  );
};
