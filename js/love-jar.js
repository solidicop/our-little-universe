(() => {
  const reasons = [
    "Because even on my busiest days, ur the one thought that never leaves my mind.",
    "Because its ur smile that can make my mood better.",
    "Because when ur eyes smile, they show a universe which i own.",
    "Because talking to you about absolutely nothing is still one of my favorite things.",
    "Because i always miss u even when im with u.",
    "Because I love how cute you get when ur excited about something.",
    "Because sometimes I catch myself smiling at my phone because of you.",
    "Because I don't have to pretend to be someone else when I'm with you.",
    "Because your little reactions are sometimes more adorable than you realize.",
    "Because theres no where i want to be rather than being by ur side evryday",
    "Because I love that I can tease you and still know how much we care about each other.",
    "Because even when we disagree, I still want us to figure things out together.",
    "Because I love hearing about the little things that happened in your day.",
    "Because you somehow manage to be both my best human and bekrahikkkk.",
    "Because I love the way you care about me.",
    "Because I can imagine the simplest things with u and still be excited ",
    "Because you are the strongest babe ive ever seen",
    "Because I love having someone i can share my darkest thoughts with.",
    "Because if I had to choose someone to annoy for the rest of my life, I'd choose you without hesitation. ",
    "Because out of all the people I could have met, I'm really, really glad I met you."
  ];

  const originalRender = window.renderExperience;
  if (typeof originalRender !== "function") return;

  window.renderExperience = function(page) {
    if (page !== "jar") return originalRender(page);

    window.__loveJarMotionController?.abort();
    const motionController = new AbortController();
    window.__loveJarMotionController = motionController;

    const content = document.querySelector("#experience-content");
    if (!content) return;

    content.innerHTML = `
      <section class="love-jar-page" aria-label="Why I Adore You">
        <p class="page-kicker">A little note, just for you</p>
        <h1 class="page-title">Why I Adore You</h1>
        <p class="page-intro">A jar full of twenty little reasons. Every note has something I want you to know. 💜</p>
        <div class="love-jar-scene">
          <div class="jar-aura" aria-hidden="true"></div>
          <div class="jar-lid" aria-hidden="true"><span></span></div>
          <div class="jar-neck" aria-hidden="true"></div>
          <div class="jar-body" id="love-jar-body" role="img" aria-label="A glowing lavender jar filled with folded notes">
            <span class="jar-note n1">✧</span><span class="jar-note n2">♡</span>
            <span class="jar-note n3">✦</span><span class="jar-note n4">✧</span>
            <span class="jar-note n5">♡</span><span class="jar-note n6">✦</span>
            <span class="jar-note n7">✧</span><span class="jar-note n8">♡</span>
            <span class="jar-glint"></span>
          </div>
          <div class="jar-base-glow" aria-hidden="true"></div>
        </div>
        <p class="jar-handwritten">Shake me!</p>
        <p class="jar-instruction">Give the jar a little shake and let one note find you.</p>
        <button class="primary-button jar-shake-button" id="shake-jar" type="button">Shake the jar <span>✦</span></button>
        <p class="jar-count">20 little reasons, tucked away just for you</p>
        <div class="jar-note-stage" id="jar-note-stage" aria-live="polite"></div>
      </section>`;

    const jar = content.querySelector("#love-jar-body");
    const shakeButton = content.querySelector("#shake-jar");
    const noteStage = content.querySelector("#jar-note-stage");
    let activeReason = null;
      let lastReason = -1;
      let lastMotionAt = 0;

    function shakeJar() {
      if (activeReason !== null) return;
      let next = Math.floor(Math.random() * reasons.length);
      if (reasons.length > 1 && next === lastReason) next = (next + 1 + Math.floor(Math.random() * (reasons.length - 1))) % reasons.length;
      lastReason = next;
      activeReason = next;
      jar.classList.remove("is-shaking");
      void jar.offsetWidth;
      jar.classList.add("is-shaking");
      shakeButton.disabled = true;
      shakeButton.textContent = "A little note is finding you...";
      window.setTimeout(() => {
        if (activeReason === null) return;
        noteStage.innerHTML = `
          <button class="jar-folded-note" id="open-jar-note" type="button" aria-label="Open your folded note">
            <span class="folded-note-sparkle">✧</span><span class="folded-note-heart">♡</span>
            <span class="folded-note-hint">A note for you</span>
            <span class="folded-note-tap">Tap to unfold</span>
          </button>`;
        noteStage.querySelector("#open-jar-note").addEventListener("click", revealNote, { once: true });
        shakeButton.textContent = "Your note is waiting 💜";
      }, 720);
    }

    function revealNote() {
      if (activeReason === null) return;
      const text = reasons[activeReason];
      noteStage.innerHTML = `
        <article class="jar-revealed-note">
          <div class="revealed-note-top">A LITTLE REASON WHY I ADORE YOU</div>
          <p class="revealed-note-text"></p>
          <div class="revealed-note-heart">♡</div>
          <button class="text-button jar-return-button" id="return-jar-note" type="button">Fold it up and put it back ✧</button>
        </article>`;
      noteStage.querySelector(".revealed-note-text").textContent = text;
      noteStage.querySelector("#return-jar-note").addEventListener("click", returnNote, { once: true });
    }

    function returnNote() {
      activeReason = null;
      noteStage.innerHTML = "";
      shakeButton.disabled = false;
      shakeButton.innerHTML = 'Shake the jar <span>✦</span>';
      jar.classList.remove("is-shaking");
    }

    shakeButton.addEventListener("click", shakeJar);
    // Motion-based shaking works on browsers that expose motion events without a permission gate.
    window.addEventListener("devicemotion", event => {
      if (document.hidden || activeReason !== null) return;
      const a = event.accelerationIncludingGravity;
      if (!a) return;
      const magnitude = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2);
      const now = Date.now();
      if (magnitude > 23 && now - lastMotionAt > 1500) {
        lastMotionAt = now;
        shakeJar();
      }
    }, { passive: true, signal: motionController.signal });
  };
})();
