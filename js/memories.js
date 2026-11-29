(() => {
  const content = () => document.querySelector("#experience-content");
  let supabaseClient = null;
  function client() {
    if (supabaseClient) return supabaseClient;
    if (!window.supabase || !window.SUPABASE_URL || !window.SUPABASE_PUBLISHABLE_KEY) return null;
    supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    return supabaseClient;
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  async function renderMemories() {
    const root=content();
    const sb=client();
    if(!sb){
      root.innerHTML='<p class="page-kicker">A wall of little moments</p><h1 class="page-title">Our Memories</h1><div class="glass-panel">Supabase connection is not configured yet.</div>';
      return;
    }
    const {data:{session}}=await sb.auth.getSession();
    if(!session){
      root.innerHTML=`<p class="page-kicker">A wall of little moments</p><h1 class="page-title">Our Memories</h1><p class="page-intro">Some moments are just for us. Sign in to open them. 💜</p><div class="glass-panel"><label for="memory-email">Email address</label><input class="form-field" id="memory-email" type="email" autocomplete="username" placeholder="Your email"><label for="memory-password">Password</label><input class="form-field" id="memory-password" type="password" autocomplete="current-password" placeholder="Your password"><button class="primary-button" id="memory-login" style="width:100%;margin-top:12px">Unlock our memories</button><p class="placeholder-note" id="memory-error" aria-live="polite"></p></div>`;
      document.querySelector("#memory-login").addEventListener("click",async()=>{
        const email=document.querySelector("#memory-email").value.trim();
        const password=document.querySelector("#memory-password").value;
        const button=document.querySelector("#memory-login");
        button.disabled=true;button.textContent="Opening...";
        const {error}=await sb.auth.signInWithPassword({email,password});
        if(error){document.querySelector("#memory-error").textContent="That didn't work. Check your email and password, then try again.";button.disabled=false;button.textContent="Unlock our memories";return;}
        renderMemories();
      });
      return;
    }
    root.innerHTML=`<p class="page-kicker">A wall of little moments</p><h1 class="page-title">Our Memories</h1><p class="page-intro">Little pieces of us, floating together. 💜</p><div class="glass-panel"><div class="memory-grid" id="memory-grid"><p class="placeholder-note">Finding our memories...</p></div><button class="text-button" id="memory-logout">Log out</button></div>`;
    const grid=document.querySelector("#memory-grid");
    const {data:files,error}=await sb.storage.from("private-memories").list("",{limit:100,sortBy:{column:"name",order:"asc"}});
    if(error){grid.innerHTML='<p class="placeholder-note">We couldn’t load the memories just now. Please try again later.</p>';return;}
    const media=(files||[]).filter(f=>f.name && !f.name.startsWith("."));
    if(!media.length){grid.innerHTML='<p class="placeholder-note">Our photo wall is waiting for its memories. We’ll add them soon. 💜</p>'; }
    else{
      grid.innerHTML="";
      for(const file of media){
        const {data,error:signedError}=await sb.storage.from("private-memories").createSignedUrl(file.name,3600);
        if(signedError||!data?.signedUrl)continue;
        const tile=document.createElement("div");tile.className="memory-tile";
        const url=data.signedUrl;
        if(/\.(mp4|webm|mov)$/i.test(file.name)){tile.innerHTML=`<video controls playsinline preload="none" src="${escapeHtml(url)}"></video>`;}
        else{tile.innerHTML=`<img loading="lazy" alt="A memory of us" src="${escapeHtml(url)}">`;}
        grid.appendChild(tile);
      }
    }
    document.querySelector("#memory-logout").addEventListener("click",async()=>{await sb.auth.signOut();renderMemories();});
  }
  window.renderMemories=renderMemories;
})();
