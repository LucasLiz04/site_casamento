import { useState, type FormEvent } from "react";
import { SectionContainer } from "./SectionContainer";

const guestbookApiUrl =
  import.meta.env.VITE_GUESTBOOK_API_URL ??
  "/api/guestbook";

export const Guestbook = () => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !message) return;

    setStatus("submitting");
    setFeedbackMessage("");

    try {
      const response = await fetch(guestbookApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          message,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? "Não foi possível enviar sua mensagem agora.");
      }

      setStatus("success");
      setFeedbackMessage("Mensagem enviada com sucesso.");
      setName("");
      setMessage("");

      setTimeout(() => {
        setStatus("idle");
        setFeedbackMessage("");
      }, 3000);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Não foi possível enviar sua mensagem agora.";
      setStatus("error");
      setFeedbackMessage(errorMessage);
    }
  };

  return (
    <SectionContainer id="guestbook" className="bg-[#FAF9F6] border-t border-gray-200">
      <div className="text-center mb-12">
        <h2 className="font-display text-4xl md:text-5xl text-black/80 mb-4">Livro de Visitas</h2>
        <p className="font-body text-gray-600">Deixe uma mensagem para os noivos</p>
      </div>

      <div className="max-w-2xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-primary/20">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <label htmlFor="name" className="block text-sm font-bold text-gray-700 mb-2 font-display uppercase tracking-wider">
              Seu Nome
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              placeholder="Digite seu nome"
              required
            />
          </div>

          <div>
            <label htmlFor="message" className="block text-sm font-bold text-gray-700 mb-2 font-display uppercase tracking-wider">
              Sua Mensagem
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
              placeholder="Escreva sua mensagem com carinho..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={status === "submitting"}
            className="mt-4 bg-primary text-white py-4 rounded-lg font-bold tracking-wider hover:bg-black transition-colors disabled:bg-black/50 disabled:cursor-not-allowed"
          >
            {status === "submitting"
              ? "ENVIANDO..."
              : status === "success"
                ? "MENSAGEM ENVIADA!"
                : "ENVIAR MENSAGEM"}
          </button>

          {feedbackMessage ? (
            <p
              className={`text-sm font-body ${
                status === "success" ? "text-green-700" : "text-red-600"
              }`}
            >
              {feedbackMessage}
            </p>
          ) : null}
        </form>
      </div>
    </SectionContainer>
  );
};
