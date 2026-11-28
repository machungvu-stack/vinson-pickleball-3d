import { CAMERA_PRESETS, WEATHER_MODES } from './config.js';

export function createUI(callbacks = {}) {
  const host = document.querySelector('#ui-root');
  if (!host) throw new Error('createUI requires #ui-root');
  host.innerHTML = `
    <div class="loading-screen" id="loading-screen"><div class="loading-mark">VINSON</div><div class="loading-track"><i id="loading-bar"></i></div><span id="loading-copy">Đang tải khuôn viên…</span></div>
    <div class="vignette-overlay" aria-hidden="true"></div>
    <header class="top-nav"><a class="brand" href="#" aria-label="Vinson Sports Club"><b>V</b><span><strong>VINSON</strong><small>SPORTS CLUB</small></span></a><button type="button" id="btn-presets" class="glass-button" popovertarget="view-presets-popover">🌐 <span id="preset-label">Toàn cảnh Club</span> <span class="caret">⌄</span></button></header>
    <div id="view-presets-popover" popover="auto" class="glass-popover"><div class="popover-heading">GÓC NHÌN KHUÔN VIÊN</div>${CAMERA_PRESETS.map(p=>`<button type="button" class="preset-option" data-preset="${p.id}"><span>${p.icon}</span>${p.label}</button>`).join('')}</div>
    <aside class="control-dock glass-panel" aria-label="Điều khiển khuôn viên">
      <div class="dock-label">BẦU KHÔNG KHÍ</div><div class="weather-buttons">${Object.values(WEATHER_MODES).map((m,i)=>`<button type="button" class="weather-button ${i===0?'active':''}" data-weather="${m.id}" title="${m.label}">${['Ngày','Hoàng hôn','Đêm','Mưa'][i]}</button>`).join('')}</div>
      <div class="dock-label awning-label">MÁI CHE</div><div class="segmented awning-buttons"><button type="button" data-canopy="0">Mái mở</button><button type="button" data-canopy="0.5">50%</button><button type="button" data-canopy="1" class="active">Đóng</button></div>
      <div class="dock-actions"><button type="button" id="audio-toggle" class="dock-action" aria-pressed="false">♫ Âm thanh</button><button type="button" id="tour-toggle" class="dock-action" aria-pressed="false">↗ Auto-Tour</button><button type="button" id="zen-toggle" class="dock-action">◉ Zen</button></div>
      <label class="volume-control">Âm lượng <input id="volume-range" type="range" min="0" max="1" step="0.01" value="0.24"></label>
    </aside>
    <button type="button" id="zen-exit" class="glass-button zen-exit">Thoát Zen</button>
    <footer class="bottom-hud"><div class="scale-block"><span>10 m</span><i></i></div><div class="club-stats"><strong>VINSON SPORTS CLUB</strong><span>10 SÂN PICKLEBALL</span><span>CAFÉ · RESTAURANT</span></div><div class="hud-right"><div class="compass" aria-label="La bàn"><i id="compass-needle"></i><span>N</span></div><span class="fps-badge"><i></i><b id="fps-value">60</b> FPS</span></div></footer>
    <dialog id="detail-dialog" popover="manual" aria-labelledby="card-title"><button class="detail-close" type="button" aria-label="Đóng">×</button><div class="detail-tag" id="detail-tag"></div><h2 id="card-title"></h2><p id="detail-desc"></p><dl class="detail-specs"><div><dt>Khu vực</dt><dd data-spec="zone"></dd></div><div><dt>Kích thước</dt><dd data-spec="dim"></dd></div><div><dt>Chiều cao</dt><dd data-spec="height"></dd></div><div><dt>Quy mô</dt><dd data-spec="area"></dd></div><div><dt>Vật liệu</dt><dd data-spec="materials"></dd></div></dl><button type="button" class="focus-button">Tập trung camera <span>↗</span></button></dialog>`;
  const q = s => host.querySelector(s);
  q('#view-presets-popover').addEventListener('click',e=>{const b=e.target.closest('[data-preset]');if(!b)return;callbacks.onSelectPreset?.(b.dataset.preset);q('#view-presets-popover').hidePopover?.();});
  host.querySelectorAll('[data-weather]').forEach(b=>b.addEventListener('click',()=>{host.querySelectorAll('[data-weather]').forEach(x=>x.classList.toggle('active',x===b));callbacks.onWeatherChange?.(b.dataset.weather);}));
  host.querySelectorAll('[data-canopy]').forEach(b=>b.addEventListener('click',()=>{host.querySelectorAll('[data-canopy]').forEach(x=>x.classList.toggle('active',x===b));callbacks.onCanopyChange?.(Number(b.dataset.canopy));}));
  q('#audio-toggle').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.classList.toggle('active',on);callbacks.onAudioToggle?.(on);});
  q('#tour-toggle').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.classList.toggle('active',on);callbacks.onAutoTourToggle?.(on);});
  q('#zen-toggle').addEventListener('click',()=>api.setZen(true));q('#zen-exit').addEventListener('click',()=>api.setZen(false));
  q('#volume-range').addEventListener('input',e=>callbacks.onVolumeChange?.(Number(e.target.value)));
  const dialog=q('#detail-dialog');q('.detail-close').addEventListener('click',()=>api.closeDetail());q('.focus-button').addEventListener('click',()=>callbacks.onFocusZone?.(dialog.dataset.zone));
  const api={setLoadingProgress(pct,text){q('#loading-bar').style.width=`${Math.max(0,Math.min(100,pct))}%`;if(text)q('#loading-copy').textContent=text;},hideLoading(){q('#loading-screen').classList.add('is-hidden');},updatePresetLabel(label){q('#preset-label').textContent=label;},updateWeather(mode){host.querySelectorAll('[data-weather]').forEach(b=>b.classList.toggle('active',b.dataset.weather===mode));},updateCanopy(ratio){host.querySelectorAll('[data-canopy]').forEach(b=>b.classList.toggle('active',Number(b.dataset.canopy)===ratio));},openDetail(data){dialog.dataset.zone=data.id||'';q('#detail-tag').textContent=data.tag||'';q('#card-title').textContent=data.title||'';q('#detail-desc').textContent=data.desc||'';for(const key of ['zone','dim','height','area','materials'])q(`[data-spec="${key}"]`).textContent=data[key]||'';dialog.showPopover?.();},closeDetail(){dialog.hidePopover?.();dialog.close?.();},updateCompass(rad){q('#compass-needle').style.transform=`rotate(${rad}rad)`;},updateFPS(fps){q('#fps-value').textContent=Math.round(fps);},setZen(on){host.classList.toggle('zen-mode',on);}};
  return api;
}
