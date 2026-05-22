import { useState } from "react";
import { Link } from "react-router-dom";
import { SectionContainer } from "./SectionContainer";
import { clsx } from "clsx";
import { trackSiteEvent } from "../lib/eventLogger";
import { PIX_DETAILS, PIX_PAYMENT_ROUTE } from "../lib/pix";

const GIFTS = [
  {
    name: "Magalu",
    image: `${import.meta.env.BASE_URL}images/magalu-marketplace-1.png`,
    link: "https://www.querodecasamento.com.br/lista-de-casamento/rafaela-coutinho-lucas-liz",
    label: "Lista na Magalu",
  },
  {
    name: "Havan",
    image: `${import.meta.env.BASE_URL}images/havan_logo.jpeg`,
    link: "https://lista.havan.com.br/Convidado/ItensListaPresente/892782",
    label: "Lista na Havan",
  },
];

export const Gifts = () => {
  const [copyStatus, setCopyStatus] = useState<"idle" | "success" | "error">("idle");

  const handleCopyPixKey = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PIX_DETAILS.pixKey);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = PIX_DETAILS.pixKey;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopyStatus("success");
      trackSiteEvent({
        eventName: "pix_key_copied",
        source: "gifts_section",
        targetName: "pix_key",
      });
    } catch {
      setCopyStatus("error");
    }

    window.setTimeout(() => setCopyStatus("idle"), 3000);
  };

  return (
    <SectionContainer id="gifts" className="bg-[#FAF9F6]">
      <div className="text-center mb-12">
        <h2 className="font-display text-4xl md:text-5xl text-black/80 mb-4">Lista de Presentes</h2>
        <p className="font-body text-gray-600 max-w-2xl mx-auto">
          Sua presença é o nosso maior presente. Mas se desejar nos presentear, aqui estão algumas sugestões.
        </p>
      </div>

      <div className="max-w-xl mx-auto bg-white rounded-2xl p-8 shadow-xl border border-primary/20 text-center mb-16">
        <Link
          to={PIX_PAYMENT_ROUTE}
          className="block p-4 bg-white rounded-xl border border-primary/20 shadow-sm hover:shadow-md transition-all mb-6 mx-auto w-fit"
        >
           <img src={`${import.meta.env.BASE_URL}images/qr_code_pix.png`} alt="QR Code Pix" className="w-48 h-48 object-contain" />
        </Link>
        <h3 className="font-display text-2xl font-bold text-primary mb-2">Presentear com PIX</h3>
        <p className="mb-5 text-sm text-gray-500">
          Chave Pix: <span className="font-medium text-gray-700">{PIX_DETAILS.pixKey}</span>
        </p>
        <button
          type="button"
          onClick={handleCopyPixKey}
          className="inline-flex items-center justify-center rounded-full bg-black px-6 py-3 text-sm font-medium tracking-wider text-white transition-colors hover:bg-primary"
        >
          COPIAR CHAVE PIX
        </button>
        <p className="mt-3 text-sm text-gray-500">
          {copyStatus === "success"
            ? "Chave Pix copiada."
            : copyStatus === "error"
              ? "Não foi possível copiar automaticamente."
              : "Toque no botão para copiar a chave Pix."}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-8">
        {GIFTS.map((gift) => (
          <GiftCard
            key={gift.name}
            {...gift}
            onOpen={() =>
              trackSiteEvent({
                eventName: "gift_list_opened",
                source: "gifts_section",
                targetName: gift.name.toLowerCase(),
                metadata: {
                  label: gift.label,
                  link: gift.link,
                },
              })
            }
          />
        ))}
      </div>
    </SectionContainer>
  );
};

const GiftCard = ({
  name,
  image,
  link,
  label,
  onOpen,
}: {
  name: string;
  image: string;
  link: string;
  label: string;
  onOpen: () => void;
}) => {
  const [isHovering, setIsHovering] = useState(false);

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onOpen}
      className="group relative bg-white w-72 h-[420px] rounded-2xl shadow-lg border border-transparent hover:border-primary transition-all duration-300 flex flex-col overflow-hidden"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      style={{ transform: isHovering ? "scale(1.02)" : "scale(1)" }}
    >
      <div className="flex-1 flex items-center justify-center p-8">
        <img src={image} alt={name} className="max-w-full max-h-32 object-contain" />
      </div>
      <div className="bg-white p-6 text-center border-t border-gray-100">
        <h3 className="font-display text-xl mb-4 text-gray-800">{label}</h3>
        <span className={clsx(
          "inline-block px-6 py-3 rounded-full text-sm font-medium tracking-wider transition-colors duration-300",
          isHovering ? "bg-primary text-white" : "bg-black text-white"
        )}>
          VER LISTA
        </span>
      </div>
    </a>
  );
};
