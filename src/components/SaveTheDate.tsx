import { SectionContainer } from "./SectionContainer";
import { clsx } from "clsx";

const IMAGES = [
  `${import.meta.env.BASE_URL}images/1C5A2784.jpg`,
  `${import.meta.env.BASE_URL}images/1C5A2846.jpg`,
  `${import.meta.env.BASE_URL}images/1C5A2903.jpg`,
];

export const SaveTheDate = () => {
  return (
    <SectionContainer id="save-the-date" fullWidth className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
      <div className="flex flex-col md:flex-row w-full max-w-7xl mx-auto px-4 gap-12 md:gap-24 items-center">
        {/* Typography Side */}
        <div className="flex-1 flex flex-col justify-center items-center md:items-start text-center md:text-left z-10">
          <h1 className="font-display text-7xl md:text-9xl tracking-tighter leading-[0.9] text-gray-900 mb-6">
            <span className="block">SAVE</span>
            <span className="block">THE</span>
            <span className="block">DATES</span>
          </h1>
          <p className="font-display text-4xl md:text-6xl text-gray-800 tracking-widest mb-16">
            22.08.2026
          </p>

          {/* Vinyl Decoration */}
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border border-gray-300 flex items-center justify-center animate-spin-slow">
            <div className="text-[10px] md:text-xs font-body tracking-[0.2em] text-gray-400 text-center leading-relaxed">
              VOCÊ<br />FOI<br />CONVIDADO
            </div>
          </div>
        </div>

        {/* Images Timeline Side */}
        <div className="flex-1 flex flex-col md:flex-row gap-8 md:gap-4 items-center justify-center">
          <TimelineImage src={IMAGES[0]} className="md:translate-y-0" />
          <TimelineImage src={IMAGES[1]} className="md:translate-y-12" />
          <TimelineImage src={IMAGES[2]} className="md:translate-y-0" />
        </div>
      </div>
    </SectionContainer>
  );
};

const TimelineImage = ({ src, className }: { src: string; className?: string }) => (
  <div className={clsx("w-56 h-80 md:w-48 md:h-72 rounded-full overflow-hidden border-4 border-white shadow-xl transform transition-transform duration-500 hover:scale-105", className)}>
    <img src={src} alt="Couple" className="w-full h-full object-cover filter grayscale hover:grayscale-0 transition-all duration-500" />
  </div>
);
