(() => {
  const content = () => document.querySelector("#experience-content");
  let supabaseClient = null;
  let savedPositions = null;
  let memoriesCache = null;
  let activeIndex = 0;
  let dragState = null;

  const placeholderMemories = Array.from({ length: 25 }, (_, i) => ({
    id: `memory-${i + 1}`,
    kind: [5, 12, 19, 23].includes(i) ? "video" : "photo",
    title: ["A little moment", "One of my favorites", "Just us", "A day to keep", "My happy place"][i % 5],
    date: "A date we'll add later",
    caption: "A memory is waiting to be placed here...",
    url: null
  }));

  function client() {
    if (supabaseClient) return supabaseClient;
    if (!window.supabase || !window.SUPABASE_URL || !window.SUPABASE_PUBLISHABLE_KEY) return null;
    supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    return supabaseClient;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function ensurePositions() {
    if (savedPositions) return;
    savedPositions = placeholderMemories.map((_, i) => ({
      x: i % 2 === 0 ? 3 + (i % 4) * 1.2 : 52 - (i % 3) * 1.1,
      y: Math.floor(i / 2) * 166 + (i % 3) * 13,
      rotation: [-4, 3, -2, 4, -3, 2][i % 6]
    }));
  }

  function renderLogin(root, sb) {
    root.innerHTML = `
      <div class="memory-heading">
        <p class="page-kicker">A wall of little moments</p>
        <h1 class="page-title">Our Memories</h1>
        <p class="page-intro">Some moments are just for us. Sign in to open them. 💜</p>
      </div>
      <div class="glass-panel memory-login-panel">
        <div class="memory-lock-icon">♡</div>
        <h2>Just between us</h2>
        <p class="placeholder-note">Sign in with your personal account to enter our scrapbook.</p>
        <label for="memory-email">Email address</label>
        <input class="form-field" id="memory-email" type="email" autocomplete="username" placeholder="Your email">
        <label for="memory-password">Password</label>
        <input class="form-field" id="memory-password" type="password" autocomplete="current-password" placeholder="Your password">
        <button class="primary-button" id="memory-login" style="width:100%;margin-top:12px">Unlock our memories ✦</button>
        <p class="placeholder-note" id="memory-error" aria-live="polite"></p>
      </div>`;

    root.querySelector("#memory-login").addEventListener("click", async () => {
      const email = root.querySelector("#memory-email").value.trim();
      const password = root.querySelector("#memory-password").value;
      const button = root.querySelector("#memory-login");
      const errorLine = root.querySelector("#memory-error");
      if (!email || !password) { errorLine.textContent = "Add your email and password first 💜"; return; }
      button.disabled = true; button.textContent = "Opening our memories...";
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) {
        errorLine.textContent = "That didn't work. Check your email and password, then try again.";
        button.disabled = false; button.textContent = "Unlock our memories ✦";
        return;
      }
      renderMemories();
    });
  }

  async function loadMemories(sb) {
    if (memoriesCache) return memoriesCache;
    const items = placeholderMemories.map(item => ({ ...item }));
    const { data: files, error } = await sb.storage.from("private-memories").list("", {
      limit: 100, sortBy: { column: "name", order: "asc" }
    });
    if (!error && files?.length) {
      const mediaFiles = files.filter(file => file.name && !file.name.startsWith("."));
      const signedMedia = await Promise.all(mediaFiles.map(async file => {
        const { data } = await sb.storage.from("private-memories").createSignedUrl(file.name, 3600);
        if (!data?.signedUrl) return null;
        const isVideo = /\.(mp4|webm|mov)$/i.test(file.name);
        return {
          id: `file-${file.name}`,
          kind: isVideo ? "video" : "photo",
          title: "A little moment",
          date: "A date we'll add later",
          caption: "A memory of us 💜",
          url: data.signedUrl
        };
      }));
      signedMedia.filter(Boolean).forEach((item, i) => { if (i < items.length) items[i] = item; else items.push(item); });
    }
    memoriesCache = items;
    return items;
  }

  function renderWall(root, memories) {
    ensurePositions();
    root.innerHTML = `
      <div class="memory-heading">
        <p class="page-kicker">A wall of little moments</p>
        <h1 class="page-title">Our Memories</h1>
        <p class="page-intro">Little pieces of us, floating together. Move them around. Open one and stay awhile. 💜</p>
        <div class="memory-hint"><span>✧</span> Touch and drag the little memories <span>✧</span></div>
      </div>
      <div class="memory-wall-wrap">
        <div class="memory-wall" id="memory-wall" aria-label="Interactive memory scrapbook"></div>
      </div>
      <div class="memory-bottom-note">More little moments will find their way here. <span>♡</span></div>
      <button class="text-button memory-logout" id="memory-logout">Sign out</button>
      <div class="memory-viewer" id="memory-viewer" aria-hidden="true">
        <button class="viewer-close" id="viewer-close" aria-label="Close memory">×</button>
        <button class="viewer-arrow viewer-prev" id="viewer-prev" aria-label="Previous memory">‹</button>
        <div class="viewer-content" id="viewer-content"></div>
        <button class="viewer-arrow viewer-next" id="viewer-next" aria-label="Next memory">›</button>
        <p class="viewer-counter" id="viewer-counter"></p>
      </div>`;

    const wall = root.querySelector("#memory-wall");
    wall.style.height = `${Math.max(760, Math.ceil(memories.length / 2) * 166 + 170)}px`;

    memories.forEach((memory, index) => {
      const pos = savedPositions[index] || { x: index % 2 ? 52 : 3, y: Math.floor(index / 2) * 166, rotation: 2 };
      const card = document.createElement("button");
      card.type = "button";
      card.className = `memory-card ${memory.kind === "video" ? "is-video" : ""} ${memory.url ? "has-media" : "is-placeholder"}`;
      card.dataset.index = index;
      card.style.left = `${pos.x}%`;
      card.style.top = `${pos.y}px`;
      card.style.setProperty("--tilt", `${pos.rotation}deg`);
      card.setAttribute("aria-label", `Open ${memory.kind === "video" ? "video" : "photo"} memory ${index + 1}`);
      let visual;
      if (memory.url && memory.kind === "video") {
        visual = `<div class="memory-art video-art"><span class="video-play">▶</span><small>VIDEO MEMORY</small></div>`;
      } else if (memory.url) {
        visual = `<div class="memory-art real-photo"><img src="${escapeHtml(memory.url)}" alt="A memory of us" loading="lazy"></div>`;
      } else if (memory.kind === "video") {
        visual = `<div class="memory-art video-art"><span class="video-play">▶</span><small>A LITTLE VIDEO</small></div>`;
      } else {
        visual = `<div class="memory-art placeholder-art"><span class="placeholder-sparkle">✧</span><span class="placeholder-heart">♡</span><small>MEMORY TO COME</small></div>`;
      }
      card.innerHTML = `<span class="polaroid-inner">${visual}<span class="polaroid-caption">${escapeHtml(memory.title)}</span></span><span class="memory-pin">${memory.kind === "video" ? "▶" : "✦"}</span>`;
      wall.appendChild(card);
      card.addEventListener("pointerdown", startDrag);
      card.addEventListener("pointermove", moveDrag);
      card.addEventListener("pointerup", endDrag);
      card.addEventListener("pointercancel", endDrag);
      card.addEventListener("click", () => {
        if (card.dataset.wasDragged === "yes") { card.dataset.wasDragged = "no"; return; }
        openViewer(root, memories, index);
      });
    });

    root.querySelector("#memory-logout").addEventListener("click", async () => {
      await client()?.auth.signOut();
      memoriesCache = null;
      renderMemories();
    });
    root.querySelector("#viewer-close").addEventListener("click", () => closeViewer(root));
    root.querySelector("#viewer-prev").addEventListener("click", () => openViewer(root, memories, (activeIndex - 1 + memories.length) % memories.length));
    root.querySelector("#viewer-next").addEventListener("click", () => openViewer(root, memories, (activeIndex + 1) % memories.length));
    root.querySelector("#memory-viewer").addEventListener("click", e => { if (e.target.id === "memory-viewer") closeViewer(root); });
    addViewerSwipe(root, memories);
  }

  function startDrag(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const card = event.currentTarget;
    const wall = card.parentElement;
    const rect = card.getBoundingClientRect();
    dragState = {
      card, wall, index: Number(card.dataset.index), pointerId: event.pointerId,
      startX: event.clientX, startY: event.clientY,
      offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top,
      moved: false
    };
    card.setPointerCapture?.(event.pointerId);
    card.classList.add("is-dragging");
  }

  function moveDrag(event) {
    if (!dragState || dragState.card !== event.currentTarget || dragState.pointerId !== event.pointerId) return;
    const dx = event.clientX - dragState.startX;
    const dy = event.clientY - dragState.startY;
    if (Math.abs(dx) + Math.abs(dy) > 7) dragState.moved = true;
    if (!dragState.moved) return;
    event.preventDefault();
    const wallRect = dragState.wall.getBoundingClientRect();
    const card = dragState.card;
    const maxX = Math.max(0, wallRect.width - card.offsetWidth);
    const x = Math.max(0, Math.min(maxX, event.clientX - wallRect.left - dragState.offsetX));
    const y = Math.max(0, event.clientY - wallRect.top - dragState.offsetY + dragState.wall.scrollTop);
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.style.transform = "rotate(0deg) scale(1.04)";
  }

  function endDrag(event) {
    if (!dragState || dragState.card !== event.currentTarget) return;
    const { card, wall, index, moved } = dragState;
    card.classList.remove("is-dragging");
    if (moved) {
      const wallRect = wall.getBoundingClientRect();
      const x = parseFloat(card.style.left) || 0;
      const y = parseFloat(card.style.top) || 0;
      savedPositions[index] = { x: Math.max(0, Math.min(85, (x / Math.max(1, wallRect.width)) * 100)), y, rotation: 0 };
      card.dataset.wasDragged = "yes";
      card.style.left = `${savedPositions[index].x}%`;
      card.style.transform = "rotate(0deg)";
      window.setTimeout(() => { if (card.isConnected) card.dataset.wasDragged = "no"; }, 250);
    } else {
      const pos = savedPositions[index];
      card.style.transform = `rotate(${pos?.rotation || 0}deg)`;
    }
    dragState = null;
  }

  function openViewer(root, memories, index) {
    activeIndex = index;
    const memory = memories[index];
    const viewer = root.querySelector("#memory-viewer");
    const visual = memory.url
      ? (memory.kind === "video"
        ? `<video class="viewer-media" src="${escapeHtml(memory.url)}" controls playsinline preload="metadata"></video>`
        : `<img class="viewer-media" src="${escapeHtml(memory.url)}" alt="A memory of us">`)
      : `<div class="viewer-placeholder ${memory.kind === "video" ? "is-video" : ""}"><span>${memory.kind === "video" ? "▶" : "♡"}</span><small>${memory.kind === "video" ? "VIDEO MEMORY" : "A LITTLE MEMORY"}</small><p>A memory is waiting to be placed here...</p></div>`;
    root.querySelector("#viewer-content").innerHTML = `
      <div class="opened-polaroid">
        <div class="opened-photo">${visual}</div>
        <div class="opened-caption"><p class="opened-date">${escapeHtml(memory.date)}</p><h2>${escapeHtml(memory.title)}</h2><p>${escapeHtml(memory.caption)}</p><span>♡</span></div>
      </div>`;
    root.querySelector("#viewer-counter").textContent = `${index + 1}  ·  ${memories.length}`;
    viewer.classList.add("is-open");
    viewer.setAttribute("aria-hidden", "false");
    document.body.classList.add("viewer-active");
  }

  function closeViewer(root) {
    const viewer = root.querySelector("#memory-viewer");
    const video = viewer?.querySelector("video");
    if (video) video.pause();
    viewer?.classList.remove("is-open");
    viewer?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("viewer-active");
  }

  function addViewerSwipe(root, memories) {
    const viewer = root.querySelector("#memory-viewer");
    let startX = 0;
    viewer.addEventListener("touchstart", e => { startX = e.changedTouches[0].clientX; }, { passive: true });
    viewer.addEventListener("touchend", e => {
      const delta = e.changedTouches[0].clientX - startX;
      if (Math.abs(delta) < 65) return;
      openViewer(root, memories, (activeIndex + (delta < 0 ? 1 : -1) + memories.length) % memories.length);
    }, { passive: true });
  }

  async function renderMemories() {
    const root = content();
    if (!root) return;
    const sb = client();
    if (!sb) {
      root.innerHTML = `<p class="page-kicker">A wall of little moments</p><h1 class="page-title">Our Memories</h1><div class="glass-panel">Supabase connection is not configured yet.</div>`;
      return;
    }
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { renderLogin(root, sb); return; }
    root.innerHTML = `<div class="memory-loading"><span>✧</span><p>Gathering our little memories...</p></div>`;
    const memories = await loadMemories(sb);
    if (!root.isConnected || !document.querySelector("#experience-screen")?.classList.contains("active")) return;
    renderWall(root, memories);
  }

  window.renderMemories = renderMemories;
})();
