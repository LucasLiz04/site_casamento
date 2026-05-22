import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { clsx } from "clsx";
import { findInvitationByToken } from "../data/invitations";

const flowerImage = `${import.meta.env.BASE_URL}images/flor_convite.png`;
const monogramImage = `${import.meta.env.BASE_URL}images/rl-monogram.png`;

export const VirtualInvitation = () => {
  const { token } = useParams();
  const invitation = findInvitationByToken(token);
  const [isFlipped, setIsFlipped] = useState(false);

  if (!invitation) {
    return <InvitationNotFound />;
  }

  const inviteText = invitation.inviteCount === 1 ? "convite" : "convites";

  return (
    <main className="invitation-page">
      <section className="invitation-stage">
        <div className="relative z-10 flex w-full flex-col items-center gap-3">
          <div
            role="button"
            tabIndex={0}
            aria-label={
              isFlipped
                ? "Virar convite para ver a frente"
                : "Virar convite para ver o verso"
            }
            aria-pressed={isFlipped}
            onClick={() => setIsFlipped((current) => !current)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setIsFlipped((current) => !current);
              }
            }}
            className="invitation-flip-shell group"
          >
            <div
              className={clsx(
                "invitation-flip-card",
                isFlipped && "invitation-flip-card--flipped",
              )}
            >
              <article className="invitation-face invitation-face--cover">
                <div className="invitation-border" />
                <img
                  src={monogramImage}
                  alt=""
                  aria-hidden="true"
                  className="invitation-monogram"
                  draggable={false}
                />
              </article>

              <article className="invitation-face invitation-face--main">
                <div className="invitation-border" />
                <FloralCorner position="top" />
                <FloralCorner position="bottom" />

                <div className="invitation-main-content">
                  <div className="invitation-parents-row">
                    <ParentsNames
                      first="Jeferson Soares de Alencar"
                      second="Renata Maria Coutinho de Alencar"
                    />
                    <ParentsNames
                      first="Francisco de Assis Pereira Liz"
                      second="Lourdes Rocha Liz"
                    />
                  </div>

                  <div className="invitation-title-block">
                    <p className="invitation-kicker">
                      convidam para o casamento de seus filhos
                    </p>

                    <h1 className="invitation-couple-name">
                      <span>Rafaela</span>
                      <span className="invitation-name-joiner">
                        e
                      </span>
                      <span>Lucas</span>
                    </h1>

                    <p className="invitation-ceremony">
                      A realizar-se no dia <span className="invitation-number">22</span> de agosto de <span className="invitation-number">2026</span>, às <span className="invitation-number">16</span>h,
                      <br className="hidden sm:block" />
                      {" "}Estação Galiléia - Campo Grande MS
                    </p>
                  </div>

                  <div className="invitation-guest-block">
                    <p className="invitation-guest-name">
                      {invitation.displayName}
                    </p>
                    <p className="invitation-guest-count">
                      <span className="invitation-number">{invitation.inviteCount}</span>{" "}
                      {inviteText}
                    </p>
                  </div>

                  <div className="invitation-footer-block">
                    <p className="invitation-confirmation">
                      Para mais informações e
                      <br />
                      confirmação de presença, acesse:
                    </p>

                    <Link
                      to="/"
                      onClick={(event) => event.stopPropagation()}
                      className="invitation-site-button"
                    >
                      Ir ao site
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          </div>

          <p className="invitation-flip-hint">
            Toque no convite para virar
          </p>
        </div>
      </section>
    </main>
  );
};

const ParentsNames = ({ first, second }: { first: string; second: string }) => (
  <div className="invitation-parents">
    <p>{first}</p>
    <p>{second}</p>
  </div>
);

const FloralCorner = ({ position }: { position: "top" | "bottom" }) => (
  <img
    src={flowerImage}
    alt=""
    className={clsx(
      "invitation-floral",
      position === "top" && "invitation-floral--top",
      position === "bottom" && "invitation-floral--bottom",
    )}
    aria-hidden="true"
    draggable={false}
  />
);

const InvitationNotFound = () => (
  <main className="flex min-h-screen items-center justify-center bg-[#f7f2e9] px-6 font-body text-[#6f5a05]">
    <section className="relative w-full max-w-2xl border border-[#806700] bg-[#fdfcf9] px-8 py-14 text-center shadow-2xl shadow-[#806700]/10">
      <div className="pointer-events-none absolute inset-3 border border-[#806700]/60" />
      <div className="relative z-10">
        <p className="font-display text-sm uppercase tracking-[0.34em] text-[#806700]/70">
          Rafaela e Lucas
        </p>
        <h1 className="mt-5 font-display text-4xl text-[#806700] md:text-5xl">
          Convite não encontrado
        </h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#6f5a05]/80 md:text-base">
          Verifique se o link recebido está completo ou acesse o site para mais
          informações sobre o casamento.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex min-h-12 items-center justify-center border border-[#806700] bg-[#806700] px-8 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-white transition hover:bg-transparent hover:text-[#806700]"
        >
          Ir ao site
        </Link>
      </div>
    </section>
  </main>
);
