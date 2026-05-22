import { useState } from "react";
import { SectionContainer } from "./SectionContainer";
import { clsx } from "clsx";

const RSVP_OPTIONS = [
  {
    name: "Site",
    icon: `${import.meta.env.BASE_URL}images/rsvp_icon.png`,
    link: "https://www.andressaqueirozeventos.com.br/confirmarPresenca.php?p=preencher&idEvento=319",
    label: "Site",
    buttonText: "CONFIRMAR",
  },
  {
    name: "WhatsApp",
    icon: `${import.meta.env.BASE_URL}images/whatsapp_logo.png`,
    link: "https://wa.me/5567991766970",
    label: "WhatsApp",
    buttonText: "ENVIAR MENSAGEM",
  },
];

export const RSVP = () => {
  return (
    <SectionContainer id="rsvp" className="bg-white">
      <div className="text-center mb-12">
        <h2 className="font-display text-4xl md:text-5xl text-black/80 mb-4">
          Confirmar Presença
        </h2>
        <div className="flex flex-col md:flex-row justify-center items-center gap-1 font-body text-lg text-gray-700">
          <span>Por favor, confirme sua presença até o dia</span>
          <span className="font-bold">22 de Junho.</span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-8">
        {RSVP_OPTIONS.map((option) => (
          <RSVPCard key={option.name} {...option} />
        ))}
      </div>
    </SectionContainer>
  );
};

const RSVPCard = ({
  icon,
  link,
  label,
  buttonText,
}: {
  icon: string;
  link: string;
  label: string;
  buttonText: string;
}) => {
  const [isHovering, setIsHovering] = useState(false);

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative bg-white w-72 h-[380px] rounded-2xl shadow-lg border border-transparent hover:border-primary transition-all duration-300 flex flex-col overflow-hidden"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      style={{ transform: isHovering ? "scale(1.02)" : "scale(1)" }}
    >
      <div className="flex-1 flex items-center justify-center p-8">
        <img src={icon} alt={label} className="w-24 h-24 object-contain" />
      </div>
      <div className="bg-white p-6 text-center border-t border-gray-100">
        <h3 className="font-display text-xl mb-4 text-gray-800">{label}</h3>
        <span
          className={clsx(
            "inline-block px-6 py-3 rounded-full text-sm font-medium tracking-wider transition-colors duration-300",
            isHovering ? "bg-primary text-white" : "bg-black text-white",
          )}
        >
          {buttonText}
        </span>
      </div>
    </a>
  );
};
