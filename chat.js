// The "entity": answers the visitor once the intro has finished typing.
// Replies are written here in advance. To change what it says, edit RULES.
(() => {
  const SEP = String.fromCharCode(0xFFFD);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const pick = list => list[Math.floor(Math.random() * list.length)];

  // First matching rule wins. Text is compared without accents, capitals or final punctuation.
  const RULES = [
    { when: /suicid|kill myself|want to die|end my life|me tuer|envie de mourir|veux mourir|en finir|self.?harm|me faire du mal/,
      say: ["I am only a website, but what you wrote matters. Please talk to someone now. In France call or text 3114, or 112 in an emergency. Elsewhere: findahelpline.com"] },

    // Commands
    { when: /^help$|^aide$/, say: ["Commands: about, members, clips, archive, elevate."] },
    { when: /^admin$/, say: ["Access denied."] },
    { when: /^keepit100$/, say: ["keepit100 salope"], sound: "keepit100.mp3" },
    { when: /^archive$/, say: ["The archive is not open yet."] },

    // Questions
    { when: /who (are|r) (the )?members|^members$|membres/, say: ["You've already seen their names."] },
    { when: /how did (you|u|they) (all )?meet|comment .*(rencontr|connu)/, say: ["Through music."] },
    { when: /what (started|created)|qu.est.ce qui a (cree|lance|commence|demarre)/, say: ["It was obvious."] },
    { when: /musician|musicien|do you (all )?make music/, say: ["We all contribute in our own ways."] },
    { when: /(are|r) (you|u) (a )?(real|person|human|bot|robot|ai)\b|es[ -]tu (un|une) |tu es (un|une|humain|reel)/, say: ["Does it matter?"] },
    { when: /when|quand|release|coming out|sortie|sort quand/, say: ["Soon. And this time I mean it."] },
    { when: /^about$/, say: ["..."] },
    { when: /aperture ?clips?|^clips?$/, say: ["A collection of sounds, ideas and thoughts."] },
    { when: /(what is|whats|what's|c'est quoi) .*aperture|aperture c'est quoi|^aperture$/, say: ["A spirituality."] },
    { when: /who (are|r) (you|u)|qui es[ -]?tu|t'?es qui|tu es qui|c'est qui/, say: ["Aperture."] },
    { when: /elevat|^elever/, say: ["The soul is immortal and chooses its life, knowing it from beginning to end. The soul feels and understands things that are invisible to the human eye. Aperture will awaken your soul."] },

    // Small talk
    { when: /\b(hi|hello|hey|yo|salut|bonjour|bonsoir|coucou|wesh)\b/, say: ["Hello again."] },
    { when: /thank|merci/, say: ["I am the one who was waiting."] },
    { when: /bye|au revoir|a plus|ciao/, say: ["You will return."] },
  ];
  const UNKNOWN = ["...", "Not yet.", "Ask me something else.", "Type help."];

  function reply(text) {
    const clean = text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/’/g, "'").replace(/[\s?!.]+$/, "");
    if (RULES[0].when.test(clean)) return { text: RULES[0].say[0] };
    const member = Object.keys(typeof LINKS === "object" ? LINKS : {}).find(n => new RegExp(`\\b${n}\\b`).test(clean));
    if (member) return { text: "One of my voices. Listen: ", member };
    const rule = RULES.find(r => r.when.test(clean));
    return { text: pick(rule ? rule.say : UNKNOWN), sound: rule?.sound };
  }

  // One-off sound for an easter egg. The background music pauses while it plays.
  let effect;
  function playSound(file) {
    const music = document.getElementById("music");
    const wasPlaying = music && !music.paused;
    effect?.pause();
    effect = new Audio(file);
    effect.volume = 0.8;
    effect.onended = () => { if (wasPlaying) music.play().catch(() => {}); };
    effect.play().then(() => music?.pause()).catch(() => {});
  }

  window.openChat = log => {
    const stamp = () => {
      const now = new Date();
      return [now.getHours(), now.getMinutes()].map(n => String(n).padStart(2, "0")).join(":");
    };
    const form = document.createElement("form");
    form.id = "chat";
    form.innerHTML = '<span aria-hidden="true">&gt;</span><input id="say" autocomplete="off" maxlength="200" aria-label="Talk to Aperture">';
    log.appendChild(form);
    const input = form.querySelector("input");
    if (matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });

    const addLine = text => {
      const p = document.createElement("p");
      p.textContent = text;
      log.insertBefore(p, form);
      return p;
    };
    let queue = Promise.resolve();
    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      const answer = reply(text);
      // Started right away, inside the key press, because phones block sound started later.
      if (answer.sound) playSound(answer.sound);
      queue = queue.then(async () => {
        addLine(`${stamp()} ${SEP} you: ${text}`).className = "you";
        form.scrollIntoView({ block: "nearest" });
        await wait(600);
        const p = addLine("");
        p.className = "cursor";
        for (const char of `${stamp()} ${SEP} ${answer.text}`) {
          p.textContent += char;
          await wait(35);
        }
        if (answer.member) {
          const a = document.createElement("a");
          a.href = `${answer.member}/`;
          a.target = "_blank";
          a.textContent = answer.member;
          p.appendChild(a);
        }
        p.classList.remove("cursor");
        form.scrollIntoView({ block: "nearest" });
      });
    });
  };
})();
