import { useState, useEffect } from "react";
import { differenceInSeconds } from "date-fns";
import { SectionContainer } from "./SectionContainer";

const TARGET_DATE = new Date("2026-08-22T16:00:00");

export const Countdown = () => {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const difference = differenceInSeconds(TARGET_DATE, now);
      setTimeLeft(difference > 0 ? difference : 0);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, []);

  const days = Math.floor(timeLeft / (3600 * 24));
  const hours = Math.floor((timeLeft % (3600 * 24)) / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  return (
    <SectionContainer id="countdown" className="bg-white text-center">
      <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-black/80 mb-4">
        Contagem Regressiva
      </h2>
      <p className="font-body text-xl text-gray-500 uppercase tracking-widest mb-12">
        Para o grande dia
      </p>

      <div className="flex flex-wrap justify-center gap-6 md:gap-12">
        <TimeUnit value={days} label="Dias" />
        <TimeUnit value={hours} label="Horas" />
        <TimeUnit value={minutes} label="Minutos" />
        <TimeUnit value={seconds} label="Segundos" />
      </div>
    </SectionContainer>
  );
};

const TimeUnit = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center bg-[#FAF9F6] border border-primary/30 rounded-xl p-6 w-28 md:w-36 shadow-sm">
    <span className="font-display text-4xl md:text-5xl font-bold text-primary">
      {String(value).padStart(2, "0")}
    </span>
    <span className="font-body text-xs md:text-sm font-medium tracking-wider text-gray-600 mt-2 uppercase">
      {label}
    </span>
  </div>
);
