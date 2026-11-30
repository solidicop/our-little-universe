(() => {
  const originalRender = window.renderExperience;
  if (typeof originalRender !== 'function') return;

  const tracks = [
    ['A Little Place in the Stars', 'A song waiting for its moment'],
    ['The Way Home', 'A song waiting for its moment'],
    ['Moonlight on the Window', 'A song waiting for its moment'],
    ['Somewhere, Just Us', 'A song waiting for its moment'],
    ['Softest Kind of Magic', 'A song waiting for its moment'],
    ['Dancing Through the Night', 'A song waiting for its moment'],
    ['The Color of Us', 'A song waiting for its moment'],
    ['When the World Gets Quiet', 'A song waiting for its moment'],
    ['Our Little Forever', 'A song waiting for its moment'],
    ['One More Song', 'A song waiting for its moment']
  ];
  let selected = 0;
  let playing = false;
  let elapsed = 0;
  let ticker = null;
  const duration = 213;

  function addStyles() {
    if (document.getElementById('soundtrack-styles')) return;
    const style = document.createElement('style');
    style.id = 'soundtrack-styles';
    style.textContent = `
      .soundtrack-wrap{padding-bottom:34px;text-align:center}
      .soundtrack-subtitle{color:#d2c4e4;font-size:13px;line-height:1.65;margin:0 auto 22px;max-width:310px}
      .record-stage{position:relative;width:min(76vw,290px);aspect-ratio:1;margin:8px auto 22px;display:grid;place-items:center}
      .record-halo{position:absolute;inset:3%;border-radius:50%;background:radial-gradient(circle,#c9a8ff22 0 42%,transparent 70%);filter:blur(8px);animation:record-breathe 4s ease-in-out infinite}
      .record-disc{position:relative;width:88%;height:88%;border-radius:50%;background:repeating-radial-gradient(circle at center,#171020 0 3px,#282038 4px 5px,#100b19 6px 8px);border:1px solid #cbb6ef66;box-shadow:0 18px 42px #08031199,0 0 34px #b99aff25;display:grid;place-items:center}
      .record-disc:before,.record-disc:after{content:"";position:absolute;border-radius:50%;border:1px solid #d9c6f333;inset:12%;pointer-events:none}
      .record-disc:after{inset:20%;border-color:#d9c6f322}
      .record-label{width:35%;height:35%;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#f0dfff,#b99be5 48%,#74569e);color:#513b72;box-shadow:0 0 22px #d8baff55;font-size:25px;z-index:1}
      .record-hole{position:absolute;width:7px;height:7px;background:#241832;border:1px solid #f4eaff99;border-radius:50%;z-index:2}
      .record-disc.is-playing{animation:record-spin 4s linear infinite}
      .record-arm{position:absolute;width:25%;height:42%;right:0;top:-2%;border-right:5px solid #d9c6ef;border-top:5px solid #d9c6ef;border-radius:0 15px 0 0;transform:rotate(8deg);transform-origin:top right;filter:drop-shadow(0 0 5px #d8baff66);opacity:.8}
      .record-arm:after{content:"";position:absolute;width:12px;height:12px;border-radius:50%;background:#e9d9ff;right:-9px;bottom:-3px;box-shadow:0 0 10px #fff}
      .now-playing{font:500 23px 'Playfair Display',serif;color:#fff5ff;margin:0 0 5px}
      .track-caption{font-size:11px;color:#bfaed8;margin:0 0 18px}
      .track-progress{width:100%;height:4px;border-radius:9px;background:#ffffff20;overflow:hidden;margin:0 0 8px}
      .track-progress-fill{height:100%;width:0;background:linear-gradient(90deg,#c9a8ff,#f1c9ee);border-radius:9px;transition:width .25s linear}
      .track-times{display:flex;justify-content:space-between;color:#bdaed1;font-size:10px;font-variant-numeric:tabular-nums}
      .player-controls{display:flex;align-items:center;justify-content:center;gap:24px;margin:20px 0 25px}
      .player-control{border:0;background:transparent;color:#f3eaff;font-size:25px;width:42px;height:42px;border-radius:50%;display:grid;place-items:center}
      .player-control:active{background:#ffffff18;transform:scale(.94)}
      .player-control.main{width:60px;height:60px;font-size:22px;background:linear-gradient(145deg,#d7c0ff55,#f0bde633);border:1px solid #eadcff66;box-shadow:0 8px 26px #08031166}
      .playlist-heading{display:flex;align-items:center;justify-content:space-between;text-align:left;margin:8px 2px 10px}
      .playlist-heading strong{font:500 19px 'Playfair Display',serif}
      .playlist-heading span{font-size:10px;color:#bdaed1}
      .track-list{display:flex;flex-direction:column;gap:7px;text-align:left}
      .track-row{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;padding:9px 11px;border-radius:15px;border:1px solid transparent;background:#ffffff08;color:#f6edff;text-align:left}
      .track-row.active{border-color:#d7c0ff55;background:linear-gradient(100deg,#c9a8ff22,#f0bde610)}
      .track-thumb{width:42px;height:42px;flex:0 0 42px;border-radius:10px;background:radial-gradient(circle at 35% 30%,#f0dfff,#b99be5 48%,#725395);display:grid;place-items:center;color:#59416f;font-size:19px;box-shadow:0 4px 14px #08031155}
      .track-meta{min-width:0;flex:1}.track-meta b{display:block;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.track-meta small{display:block;color:#bcaed0;font-size:10px;margin-top:4px}
      .track-state{color:#e3cfff;font-size:12px;padding:0 5px}
      .soundtrack-note{font-size:10px;color:#a99abb;line-height:1.6;margin:17px 8px 0}
      @keyframes record-spin{to{transform:rotate(360deg)}}
      @keyframes record-breathe{0%,100%{transform:scale(.96);opacity:.6}50%{transform:scale(1.06);opacity:1}}
      @media(prefers-reduced-motion:reduce){.record-disc.is-playing,.record-halo{animation:none}}
    `;
    document.head.appendChild(style);
  }
  const time = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
  function stopTicker(){ if(ticker){clearInterval(ticker);ticker=null;} }
  function updatePlayer(){
    const root=document.querySelector('#experience-content'); if(!root)return;
    const fill=root.querySelector('#track-progress-fill');
    const current=root.querySelector('#track-current');
    const total=root.querySelector('#track-total');
    const disc=root.querySelector('.record-disc');
    const play=root.querySelector('#soundtrack-play');
    if(fill)fill.style.width=`${Math.min(100,elapsed/duration*100)}%`;
    if(current)current.textContent=time(elapsed);
    if(total)total.textContent=time(duration);
    if(disc)disc.classList.toggle('is-playing',playing);
    if(play){play.textContent=playing?'Ⅱ':'▶';play.setAttribute('aria-label',playing?'Pause':'Play');}
    root.querySelectorAll('.track-row').forEach((row,i)=>{
      row.classList.toggle('active',i===selected);
      const state=row.querySelector('.track-state'); if(state)state.textContent=i===selected?(playing?'♫':'♪'):'';
    });
  }
  function choose(index){selected=(index+tracks.length)%tracks.length;elapsed=0;playing=false;stopTicker();render();}
  function toggle(){
    if(playing){playing=false;stopTicker();updatePlayer();return;}
    playing=true;updatePlayer();
    ticker=setInterval(()=>{elapsed++;if(elapsed>=duration){choose(selected+1);return;}updatePlayer();},1000);
  }
  function render(){
    const root=document.querySelector('#experience-content'); if(!root)return;
    addStyles();
    const [name,caption]=tracks[selected];
    root.innerHTML=`<div class="soundtrack-wrap">
      <p class="page-kicker">A little music, a little us</p><h1 class="page-title">Our Soundtrack</h1>
      <p class="soundtrack-subtitle">A collection of songs for the moments, the memories, and everything in between.</p>
      <div class="record-stage" aria-label="Decorative vinyl record"><div class="record-halo"></div><div class="record-disc ${playing?'is-playing':''}"><div class="record-label">♡</div><div class="record-hole"></div></div><div class="record-arm"></div></div>
      <h2 class="now-playing" id="soundtrack-title">${name}</h2><p class="track-caption">${caption}</p>
      <div class="track-progress"><div class="track-progress-fill" id="track-progress-fill"></div></div><div class="track-times"><span id="track-current">${time(elapsed)}</span><span id="track-total">${time(duration)}</span></div>
      <div class="player-controls"><button class="player-control" id="soundtrack-prev" aria-label="Previous song">|◀</button><button class="player-control main" id="soundtrack-play" aria-label="${playing?'Pause':'Play'}">${playing?'Ⅱ':'▶'}</button><button class="player-control" id="soundtrack-next" aria-label="Next song">▶|</button></div>
      <div class="playlist-heading"><strong>Our playlist</strong><span>10 little songs</span></div><div class="track-list">${tracks.map((t,i)=>`<button class="track-row ${i===selected?'active':''}" data-track="${i}"><span class="track-thumb">♡</span><span class="track-meta"><b>${t[0]}</b><small>Song ${String(i+1).padStart(2,'0')} · audio to be added</small></span><span class="track-state">${i===selected?(playing?'♫':'♪'):''}</span></button>`).join('')}</div>
      <p class="soundtrack-note">Preview layout only — no sound plays yet. We'll add your real songs and audio files later. 💜</p>
      </div>`;
    root.querySelector('#soundtrack-play').addEventListener('click',toggle);
    root.querySelector('#soundtrack-prev').addEventListener('click',()=>choose(selected-1));
    root.querySelector('#soundtrack-next').addEventListener('click',()=>choose(selected+1));
    root.querySelectorAll('[data-track]').forEach(button=>button.addEventListener('click',()=>choose(Number(button.dataset.track))));
    updatePlayer();
  }
  window.renderExperience = page => {
    if(page==='soundtrack'){render();return;}
    stopTicker();playing=false;originalRender(page);
  };
  document.addEventListener('click',event=>{
    if(event.target.closest('#back-to-galaxy')){stopTicker();playing=false;}
  });
})();
