(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const screens = $$(".screen");
  let enteredCode = "";
  let visited = new Set();
  let envelopeOpened = false;

  function showScreen(id) {
    screens.forEach(s => s.classList.toggle("active", s.id === id));
    window.scrollTo?.(0,0);
  }
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove("show"), 2300);
  }
  function updateDots() {
    $$("#code-dots span").forEach((dot, i) => {
      dot.textContent = enteredCode[i] || "";
      dot.classList.toggle("filled", Boolean(enteredCode[i]));
    });
  }
  function checkCode() {
    if (enteredCode.length !== 8) return;
    if (enteredCode === "05122025") {
      showScreen("welcome-message-screen");
    } else {
      const messages = ["Hmm... that's not our little secret 💜","Almost? Try thinking about our story.","Nope! Even the stars are confused ✨"];
      $("#code-feedback").textContent = messages[Math.floor(Math.random()*messages.length)];
      $("#keypad").animate([{transform:"translateX(0)"},{transform:"translateX(-5px)"},{transform:"translateX(5px)"},{transform:"translateX(0)"}],{duration:260});
      enteredCode = ""; updateDots();
    }
  }
  function openPage(page) {
    if (page === "storybook" && visited.size < 5) {
      toast("This star is waiting for the others to shine ✨"); return;
    }
    visited.add(page);
    const star = $(`.experience-star[data-page="${page}"]`);
    if (star) star.classList.add("visited");
    if (page === "memories") window.renderMemories?.();
    else window.renderExperience?.(page);
    if (visited.size >= 5) {
      const final = $(".star-final");
      final.classList.remove("locked");
      $(".star-final .lock")?.remove();
      $(".star-final>span").textContent = "✦";
    }
    showScreen("experience-screen");
  }

  // Gentle, randomized star field; fixed on each visit.
  const field = $("#starfield");
  for (let i=0;i<65;i++) {
    const dot=document.createElement("i");
    dot.className="sky-dot";
    dot.style.left=(Math.random()*100)+"%";
    dot.style.top=(Math.random()*100)+"%";
    dot.style.animationDelay=(Math.random()*4)+"s";
    dot.style.opacity=(.2+Math.random()*.65).toFixed(2);
    field.appendChild(dot);
  }

  $("#open-envelope").addEventListener("click",()=>showScreen("letter-screen"));
  $("#envelope").addEventListener("click",()=>{
    if (envelopeOpened) return;
    envelopeOpened=true;
    $("#envelope").classList.add("open");
    $("#letter-hint").textContent="A little note, just for you 💜";
    setTimeout(()=>$("#letter-continue").classList.remove("hidden"),900);
  });
  $("#letter-continue").addEventListener("click",()=>showScreen("code-screen"));
  $("#keypad").addEventListener("click",e=>{
    const b=e.target.closest("button"); if(!b)return;
    if(b.dataset.digit!==undefined && enteredCode.length<8){enteredCode+=b.dataset.digit;updateDots();checkCode();}
    if(b.dataset.action==="delete"){enteredCode=enteredCode.slice(0,-1);updateDots();$("#code-feedback").textContent="";}
  });
  $("#enter-universe").addEventListener("click",()=>showScreen("galaxy-screen"));
  $$(".experience-star").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.page)));
  $("#back-to-galaxy").addEventListener("click",()=>showScreen("galaxy-screen"));

  window.renderExperience = (page) => {
    const content=$("#experience-content");
    const pages={
      letter:`<p class="page-kicker">A little piece of my heart</p><h1 class="page-title">A Letter for You</h1><div class="glass-panel"><p class="handwritten">My Princess,</p><p class="placeholder-note">[Your personal letter will go here. We'll write it together using your own words.]</p><p class="handwritten">With love,<br>Your Prince. 💜</p></div>`,
      soundtrack:`<p class="page-kicker">Press play when you're ready</p><h1 class="page-title">Our Soundtrack</h1><p class="page-intro">A little collection of songs, all in one place.</p><div class="glass-panel"><div class="vinyl-placeholder"><div class="song-disc" style="width:170px;height:170px;margin:0 auto 22px"></div></div><p class="placeholder-note">Your mixed playlist will live here. Playback will only begin when she presses Play.</p><button class="primary-button" id="playlist-placeholder">Playlist coming soon ✦</button></div>`,
      jar:`<p class="page-kicker">A tiny reminder</p><h1 class="page-title">Why I Adore You</h1><p class="page-intro">A jar full of little reasons. Give it a shake.</p><div class="glass-panel" style="text-align:center"><div style="font-size:100px;filter:drop-shadow(0 0 20px #d4b6ff)">🏺</div><button class="primary-button" id="shake-jar">Shake me! ✨</button><div id="reason-area" style="margin-top:25px"></div><p class="placeholder-note">We'll add your handwritten reasons here later.</p></div>`,
      timeline:`<p class="page-kicker">Every little moment brought us here</p><h1 class="page-title">Our Story</h1><p class="page-intro">A timeline of us, in the order our story happened.</p><div class="glass-panel"><div class="timeline-row"><span class="timeline-dot"></span><div><b>[Enter Text]</b><p class="placeholder-note">[Enter Text]</p></div></div><div class="timeline-row"><span class="timeline-dot"></span><div><b>[Enter Text]</b><p class="placeholder-note">[Enter Text]</p></div></div><div class="timeline-row"><span class="timeline-dot"></span><div><b>[Enter Text]</b><p class="placeholder-note">[Enter Text]</p></div></div></div>`,
      storybook:`<p class="page-kicker">The final star</p><h1 class="page-title">Our Storybook</h1><p class="page-intro">A journey across realms, with the Prince and the Princess.</p><div class="glass-panel"><p class="placeholder-note">The complete 24-chapter fantasy story and epilogue will be added here, with cinematic chapter illustrations and sequential progression.</p><button class="primary-button" id="book-placeholder">Open the storybook ✦</button></div>`
    };
    content.innerHTML=pages[page]||"";
    if(page==="jar"){
      $("#shake-jar")?.addEventListener("click",()=>{
        const area=$("#reason-area");
        area.innerHTML='<div class="reason-paper">[Your reason goes here 💜]</div>';
      });
    }
    if(page==="storybook") $("#book-placeholder")?.addEventListener("click",()=>toast("The full storybook will be added in the next build 💜"));
  };

  // Expose only the navigation helper needed by the Memories module.
  window.showUniverseToast = toast;
  window.showExperienceScreen = showScreen;
})();
