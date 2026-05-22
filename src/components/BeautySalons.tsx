import { useState } from "react";
import { SectionContainer } from "./SectionContainer";

interface Salon {
  name: string;
  instagram: string;
  handle: string;
}

const SALONS: Salon[] = [
  {
    name: "Aura Beleza Spa",
    instagram: "https://www.instagram.com/aura.belezaspa?igsh=MWs2a2Z3aXZ4YXlkMA==",
    handle: "@aura.belezaspa",
  },
  {
    name: "Denise Macedo",
    instagram: "https://instagram.com/denisemacedo_?igshid=MjAxZDBhZDhlNA==",
    handle: "@denisemacedo_",
  },
  {
    name: "Escova e Beleza fast",
    instagram: "https://www.instagram.com/escovaevai?igsh=dG5wZmJtdmdiYmZz",
    handle: "@escovaevai",
  },
  {
    name: "Espaço Kaunis",
    instagram: "https://www.instagram.com/espacokaunis?igsh=dTRnZ2k3ajVxb2p2",
    handle: "@espacokaunis",
  },
  {
    name: "Fast Escova",
    instagram: "https://www.instagram.com/fastescova.mscampogrande?igsh=MW5pbnAwMjczaGMweg==",
    handle: "@fastescova.mscampogrande",
  },
  {
    name: "Four Salon",
    instagram: "https://www.instagram.com/foursalon_?igsh=enhuMmNvaHphZG0x",
    handle: "@foursalon_",
  },
  {
    name: "Home Beauty Experience",
    instagram: "https://www.instagram.com/homebeautyexperience?igsh=NDA4NGQ3bzRhNGdh",
    handle: "@homebeautyexperience",
  },
  {
    name: "Jacques Janine",
    instagram: "https://www.instagram.com/jacquesjaninecampogrande/",
    handle: "@jacquesjaninecampogrande",
  },
  {
    name: "Manu Ferreira Makeup",
    instagram: "https://instagram.com/manuferreiramakeup?igshid=MjAxZDBhZDhlNA==",
    handle: "@manuferreiramakeup",
  },
  {
    name: "New Salon",
    instagram: "https://www.instagram.com/newsalonn?igsh=MTNpdm45aDY4eHlreg==",
    handle: "@newsalonn",
  },
  {
    name: "Sense Salon Spa",
    instagram: "https://www.instagram.com/sense.cg?igsh=c28xOThmdnkwNzJs",
    handle: "@sense.cg",
  },
  {
    name: "Studio Agapê",
    instagram: "https://www.instagram.com/studioagapebonilha?igsh=NGozYTlvbHppczR2",
    handle: "@studioagapebonilha",
  },
  {
    name: "Studio Sandra",
    instagram: "https://www.instagram.com/studiosandra?igsh=MTF1N2p1aGRjbTZ3Zg==",
    handle: "@studiosandra",
  },
  {
    name: "Tefara Conceito",
    instagram: "https://www.instagram.com/tefaraconceito?igsh=bHQwdDAwZTZyeHds",
    handle: "@tefaraconceito",
  },
  {
    name: "Villas Centro de Beleza",
    instagram: "https://www.instagram.com/villascentrodebeleza?igsh=eXRuYXJ1Z3F0Mnpv",
    handle: "@villascentrodebeleza",
  },
].sort((a, b) => a.name.localeCompare(b.name));

// Instagram SVG Icon
const InstagramIcon = ({ size = 20 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="2" y="2" width="20" height="20" rx="5.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
  </svg>
);

// Scissors / scissors decorative icon for salons
const ScissorsIcon = ({ size = 18 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="6" cy="6" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.5" />
    <line x1="8.5" y1="8.5" x2="19" y2="19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="8.5" y1="15.5" x2="15" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="19" y1="5" x2="15" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const BeautySalons = () => {
  return (
    <SectionContainer id="beauty-salons" className="bg-white">
      {/* Header */}
      <div className="text-center mb-14">
        <h2 className="font-display text-4xl md:text-5xl text-black/80 mb-4">
          Salões de Beleza
        </h2>
        <p className="font-body text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Para as nossas convidadas — especialmente quem vem de fora — separamos
          alguns salões de confiança em Campo Grande para cabelo e maquiagem. 💄✨
        </p>
      </div>

      {/* Salons grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {SALONS.map((salon) => (
          <SalonCard key={salon.name} salon={salon} />
        ))}
      </div>
    </SectionContainer>
  );
};

/* ─── Regular Salon Card ─────────────────────────────────────── */
const SalonCard = ({ salon }: { salon: Salon }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={salon.instagram}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center text-center rounded-2xl overflow-hidden border border-gray-100 bg-white transition-all duration-300"
      style={{
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: hovered
          ? "0 16px 36px rgba(212,175,55,0.2)"
          : "0 4px 16px rgba(0,0,0,0.07)",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Top gradient bar */}
      <div
        className="w-full h-1.5 transition-all duration-300"
        style={{ backgroundColor: hovered ? "#D4AF37" : "#e5e7eb" }}
      />

      <div className="flex flex-col items-center gap-3 px-6 py-7">
        {/* Icon circle */}
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300"
          style={{
            backgroundColor: hovered ? "#D4AF37" : "#f9f5ea",
            color: hovered ? "#fff" : "#D4AF37",
          }}
        >
          <ScissorsIcon size={22} />
        </div>

        <h3 className="font-display text-xl text-gray-800 leading-tight">{salon.name}</h3>
        <p
          className="font-body text-xs tracking-wide transition-colors duration-300"
          style={{ color: hovered ? "#D4AF37" : "#9ca3af" }}
        >
          {salon.handle}
        </p>

        <span
          className="mt-1 inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300"
          style={{
            backgroundColor: hovered ? "#D4AF37" : "#111827",
            color: "#fff",
          }}
        >
          <InstagramIcon size={13} />
          Instagram
        </span>
      </div>
    </a>
  );
};

