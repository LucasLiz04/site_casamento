import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiCheck, FiCopy } from "react-icons/fi";
import { trackSiteEvent } from "../lib/eventLogger";
import { PIX_COPY_CODE, PIX_DETAILS } from "../lib/pix";

export const PixPaymentPage = () => {
  const [copyStatus, setCopyStatus] = useState<"idle" | "success" | "error">("idle");
  const [keyStatus, setKeyStatus] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    trackSiteEvent({
      eventName: "pix_opened",
      source: "pix_page",
      targetName: "pix_page",
    });
  }, []);

  const handleCopy = async (
    value: string,
    setter: (status: "idle" | "success" | "error") => void,
    onSuccess?: () => void
  ) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setter("success");
      onSuccess?.();
    } catch {
      setter("error");
    }

    window.setTimeout(() => setter("idle"), 3000);
  };

  return (
    <div className="min-h-screen bg-[#fcfaf6] text-gray-900">
      <div className="mx-auto flex min-h-screen max-w-[1320px] flex-col lg:flex-row">
        <section className="flex flex-1 items-center px-6 py-10 md:px-10 lg:px-14">
          <div className="w-full max-w-xl">
            <div className="mb-8 flex items-center gap-3">
              <div className="rounded-full border border-[#f3d2bd] bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.28em] text-[#d46a2e]">
                Pix
              </div>
              <div className="h-px flex-1 bg-gradient-to-r from-[#f1c6ac] to-transparent" />
            </div>

            <h1 className="max-w-md font-display text-5xl leading-[0.95] text-[#1f1b1a] md:text-7xl">
              Transfira com Pix para Rafaela.
            </h1>

            <p className="mt-6 max-w-md text-sm leading-7 text-gray-600 md:text-base">
              Abra o app do seu banco, escaneie o QR Code ou copie o codigo Pix.
            </p>

            <div className="mt-10 rounded-[2rem] border border-[#ecd8c9] bg-white/80 p-5 shadow-[0_24px_90px_rgba(59,38,24,0.08)] backdrop-blur">
              <div className="grid gap-5 sm:grid-cols-2">
                <DetailItem label="Recebedora" value={PIX_DETAILS.recipientName} />
                <DetailItem label="Banco" value={PIX_DETAILS.bankName} />
                <DetailItem label="Cidade" value={PIX_DETAILS.city} />
                <DetailRow
                  label="Chave Pix"
                  value={PIX_DETAILS.pixKey}
                  onCopy={() =>
                    handleCopy(PIX_DETAILS.pixKey, setKeyStatus, () =>
                      trackSiteEvent({
                        eventName: "pix_key_copied",
                        source: "pix_page",
                        targetName: "pix_key",
                      })
                    )
                  }
                  status={keyStatus}
                />
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-[#1f1b1a]/12 bg-white px-5 py-3 text-sm font-medium tracking-[0.18em] text-[#1f1b1a] uppercase transition-colors hover:border-[#d46a2e] hover:text-[#d46a2e]"
              >
                <FiArrowLeft className="text-base" />
                Voltar ao site
              </Link>

              <button
                type="button"
                onClick={() =>
                  handleCopy(PIX_COPY_CODE, setCopyStatus, () =>
                    trackSiteEvent({
                      eventName: "pix_code_copied",
                      source: "pix_page",
                      targetName: "pix_code",
                    })
                  )
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#1f1b1a] px-6 py-3 text-sm font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#d46a2e]"
              >
                {copyStatus === "success" ? <FiCheck className="text-base" /> : <FiCopy className="text-base" />}
                Copiar codigo Pix
              </button>
            </div>
          </div>
        </section>

        <section className="relative flex w-full items-center justify-center overflow-hidden px-6 py-8 md:px-10 lg:w-[46%] lg:px-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#ffb388_0%,#f27835_45%,#cd4c11_100%)]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.26),transparent_70%)]" />
          <div className="relative z-10 w-full max-w-[32rem] rounded-[2.2rem] border border-white/20 bg-white/10 p-4 shadow-[0_30px_120px_rgba(92,32,7,0.35)] backdrop-blur md:p-6">
            <div className="rounded-[1.8rem] bg-[#fff8f2] px-6 py-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#d46a2e]">
                Pagamento via Pix
              </p>
              <h2 className="mt-4 font-display text-4xl leading-none text-[#1f1b1a] md:text-5xl">
                Escaneie ou copie
              </h2>
              <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-gray-600">
                Use o QR Code no app do seu banco ou copie o codigo Pix completo para finalizar o
                envio.
              </p>

              <div className="mx-auto mt-8 w-fit rounded-[1.5rem] bg-white p-4 shadow-[0_18px_40px_rgba(190,95,39,0.15)]">
                <img
                  src={`${import.meta.env.BASE_URL}images/qr_code_pix.png`}
                  alt="QR Code Pix"
                  className="h-56 w-56 object-contain md:h-72 md:w-72"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  handleCopy(PIX_COPY_CODE, setCopyStatus, () =>
                    trackSiteEvent({
                      eventName: "pix_code_copied",
                      source: "pix_page",
                      targetName: "pix_code",
                    })
                  )
                }
                className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-white px-6 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-[#d46a2e] shadow-[0_18px_40px_rgba(190,95,39,0.15)] transition-transform hover:-translate-y-0.5"
              >
                {copyStatus === "success" ? <FiCheck className="text-lg" /> : <FiCopy className="text-lg" />}
                {copyStatus === "success" ? "Codigo copiado" : "Copiar codigo do QR Code"}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const DetailItem = ({ label, value }: { label: string; value: string }) => {
  return (
    <div>
      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-[#b07b5f]">{label}</p>
      <p className="mt-2 text-base text-[#1f1b1a]">{value}</p>
    </div>
  );
};

const DetailRow = ({
  label,
  value,
  onCopy,
  status,
}: {
  label: string;
  value: string;
  onCopy: () => void;
  status: "idle" | "success" | "error";
}) => {
  return (
    <div className="sm:col-span-2">
      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-[#b07b5f]">{label}</p>
      <div className="mt-2 flex flex-col gap-3 rounded-2xl border border-[#f0dfd2] bg-[#fffaf6] p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="break-all text-base text-[#1f1b1a]">{value}</p>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#d46a2e]/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#d46a2e] transition-colors hover:border-[#d46a2e] sm:self-auto"
        >
          {status === "success" ? <FiCheck className="text-sm" /> : <FiCopy className="text-sm" />}
          {status === "success" ? "Copiada" : "Copiar"}
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-500">
        {status === "error" ? "Nao foi possivel copiar automaticamente." : "Use esta chave se preferir colar manualmente no app do banco."}
      </p>
    </div>
  );
};
