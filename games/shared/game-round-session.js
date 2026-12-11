(() => {
    let finished = false;
    let returnNotice = null;
    let confettiLayer = null;

    window.GameRoundSession = Object.freeze({
        restart() {
            returnNotice?.remove();
            returnNotice = null;
            confettiLayer?.remove();
            confettiLayer = null;
            delete document.body.dataset.roundFinished;
            finished = false;
        },
        finish(won = false, options = {}) {
            if (finished) return;
            finished = true;

            const notice = document.createElement("div");
            notice.className = "game-round-return-notice";
            if (won) notice.classList.add("game-round-victory");
            notice.setAttribute("role", "dialog");
            notice.setAttribute("aria-modal", "true");
            notice.setAttribute("aria-live", "assertive");

            if (won) {
                confettiLayer = document.createElement("div");
                confettiLayer.className = "game-round-confetti-layer";
                confettiLayer.setAttribute("aria-hidden", "true");

                const trophy = document.createElement("div");
                trophy.className = "game-round-trophy";
                trophy.textContent = "🏆";
                trophy.setAttribute("aria-hidden", "true");
                notice.appendChild(trophy);

                for (let i = 0; i < 32; i++) {
                    const confetti = document.createElement("span");
                    confetti.className = "game-round-confetti";
                    confetti.setAttribute("aria-hidden", "true");
                    confetti.style.setProperty("--x", `${Math.random() * 100}vw`);
                    confetti.style.setProperty("--delay", `${Math.random() * 1.2}s`);
                    confetti.style.setProperty("--color", ["#ffd54a", "#63e6be", "#ff8787", "#91a7ff"][i % 4]);
                    confettiLayer.appendChild(confetti);
                }
                document.body.appendChild(confettiLayer);
            } else {
                const mark = document.createElement("div");
                mark.className = "game-round-mark";
                mark.textContent = "🎮";
                mark.setAttribute("aria-hidden", "true");
                notice.appendChild(mark);
            }

            const kicker = document.createElement("p");
            kicker.className = "game-round-kicker";
            kicker.textContent = won ? "RUNDE GESCHAFFT" : "RUNDE BEENDET";

            const heading = document.createElement("h2");
            heading.textContent = options.title || (won ? "🎉 Du hast gewonnen!" : "😢 Game Over!");

            const message = document.createElement("p");
            message.textContent = options.message || (won
                ? "Toll gespielt! Du hast das Spiel geschafft."
                : "Die Runde ist beendet. Versuch es beim nächsten Mal erneut.");

            const score = options.score === undefined ? null : document.createElement("p");
            if (score) {
                score.className = "game-round-score";
                score.textContent = `Dein Score: ${options.score}`;
            }

            const actions = document.createElement("div");
            actions.className = "game-round-actions";

            const back = document.createElement("a");
            back.href = "../../index.html";
            back.className = "game-round-action game-round-back";
            back.textContent = "Zurück zu dem Hauptmenü";

            actions.appendChild(back);
            notice.appendChild(kicker);
            notice.appendChild(heading);
            notice.appendChild(message);
            if (score) notice.appendChild(score);
            notice.appendChild(actions);

            document.body.appendChild(notice);
            returnNotice = notice;
            document.body.dataset.roundFinished = "true";
            back.focus();
        }
    });

    const style = document.createElement("style");
    style.textContent = `
        body[data-round-finished="true"]::after {
            position: fixed;
            z-index: 9998;
            inset: 0;
            content: "";
            background: rgba(5, 7, 18, 0.76);
            backdrop-filter: blur(7px);
        }
        .game-round-confetti-layer {
            position: fixed;
            z-index: 9999;
            inset: 0;
            overflow: hidden;
            pointer-events: none;
        }
        body[data-round-finished="true"] {
            overflow: hidden;
        }
        .game-round-return-notice {
            position: fixed;
            z-index: 10000;
            inset: 50% auto auto 50%;
            transform: translate(-50%, -50%);
            width: min(460px, calc(100vw - 32px));
            max-height: calc(100vh - 32px);
            overflow-y: auto;
            padding: 32px clamp(22px, 7vw, 42px) 36px;
            border: 1px solid rgba(208, 176, 255, 0.42);
            border-radius: 24px;
            background:
                radial-gradient(ellipse at 50% -18%, rgba(255, 107, 157, 0.2), transparent 58%),
                linear-gradient(145deg, #201d3b 0%, #161a33 55%, #11182d 100%);
            box-shadow:
                0 30px 90px rgba(0, 0, 0, 0.58),
                0 0 0 6px rgba(200, 100, 255, 0.06),
                0 0 42px rgba(200, 100, 255, 0.24);
            color: #e6ddfa;
            font: 700 16px/1.45 system-ui, sans-serif;
            text-align: center;
            animation: game-round-overlay-in .42s cubic-bezier(.2, .8, .2, 1) both;
        }
        .game-round-victory {
            border-color: rgba(255, 221, 0, 0.72);
            box-shadow:
                0 30px 90px rgba(0, 0, 0, 0.58),
                0 0 0 6px rgba(255, 221, 0, 0.07),
                0 0 48px rgba(255, 221, 0, 0.2);
        }
        .game-round-mark,
        .game-round-trophy {
            display: grid;
            width: 82px;
            height: 82px;
            place-items: center;
            margin: 0 auto 12px;
            border: 1px solid rgba(255, 255, 255, 0.13);
            border-radius: 24px;
            background: rgba(255, 255, 255, 0.06);
            font-size: 46px;
            filter: drop-shadow(0 8px 18px rgba(255, 107, 157, 0.25));
        }
        .game-round-mark {
            animation: game-round-mark-in .48s cubic-bezier(.2, .8, .2, 1) both;
        }
        .game-round-trophy {
            width: auto;
            height: auto;
            border: 0;
            background: transparent;
            font-size: 68px;
            animation: round-trophy 1.2s ease-in-out infinite alternate;
            filter: drop-shadow(0 8px 18px rgba(255, 221, 0, 0.28));
        }
        .game-round-return-notice .game-round-kicker {
            margin: 0 0 8px;
            color: #c4a8f3;
            font-size: .72rem;
            font-weight: 900;
            letter-spacing: .18em;
        }
        .game-round-victory .game-round-kicker {
            color: #ffdd8a;
        }
        .game-round-return-notice h2 {
            margin: 0 0 12px;
            color: #ff8bb5;
            font: 900 clamp(2rem, 8vw, 2.55rem)/1.12 system-ui, sans-serif;
            letter-spacing: -.035em;
            text-shadow: 0 0 24px rgba(255, 107, 157, 0.42);
        }
        .game-round-victory h2 {
            color: #ffe27a;
            text-shadow: 0 0 24px rgba(255, 221, 0, 0.34);
        }
        .game-round-return-notice p {
            margin: 0 0 10px;
            color: #c9c4dc;
            font-size: 1rem;
            line-height: 1.6;
        }
        .game-round-return-notice .game-round-score {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 150px;
            margin: 8px 0 2px;
            padding: 9px 18px;
            border: 1px solid rgba(255, 221, 0, 0.3);
            border-radius: 999px;
            background: rgba(255, 221, 0, 0.08);
            color: #ffe27a;
            font-size: 1.1rem;
            font-weight: 900;
        }
        .game-round-actions {
            display: grid;
            grid-template-columns: 1fr;
            margin-top: 24px;
        }
        .game-round-action {
            display: grid;
            place-items: center;
            min-height: 52px;
            border: 1px solid rgba(255, 255, 255, 0.42);
            border-radius: 14px;
            padding: 13px 22px;
            color: #211a33;
            background: linear-gradient(110deg, #ffe27a, #ff9fbd 58%, #d7b6ff);
            font: 900 15px/1.2 system-ui, sans-serif;
            cursor: pointer;
            text-decoration: none;
            box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22), 0 0 24px rgba(255, 158, 194, 0.15);
            transition: transform .18s ease, filter .18s ease, box-shadow .18s ease;
        }
        .game-round-action:hover {
            transform: translateY(-2px);
            filter: brightness(1.08);
            box-shadow: 0 14px 28px rgba(0, 0, 0, 0.28), 0 0 28px rgba(255, 158, 194, 0.24);
        }
        .game-round-action:active { transform: translateY(0); }
        .game-round-action:focus-visible { outline: 3px solid #fff; outline-offset: 4px; }
        .game-round-confetti {
            position: absolute;
            left: var(--x);
            top: -12vh;
            width: 10px;
            height: 16px;
            background: var(--color);
            animation: round-confetti 3s var(--delay) ease-in 1 forwards;
        }
        @keyframes game-round-overlay-in { from { opacity: 0; transform: translate(-50%, -50%) scale(.92); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
        @keyframes game-round-mark-in { from { opacity: 0; transform: translateY(8px) rotate(-8deg) scale(.8); } to { opacity: 1; transform: translateY(0) rotate(0) scale(1); } }
        @keyframes round-trophy { to { transform: translateY(-8px) rotate(5deg); } }
        @keyframes round-confetti { to { transform: translateY(125vh) rotate(540deg); } }
        @media (max-width: 520px) {
            .game-round-return-notice { padding: 28px 20px 24px; }
            .game-round-mark { width: 72px; height: 72px; border-radius: 20px; font-size: 40px; }
        }
        @media (prefers-reduced-motion: reduce) {
            .game-round-return-notice, .game-round-mark, .game-round-trophy { animation: none; }
            .game-round-confetti { display: none; }
        }
    `;
    document.head.appendChild(style);
})();
