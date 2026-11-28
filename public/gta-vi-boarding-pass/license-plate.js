(() => {
  const style = document.createElement('style');
  style.textContent = `
    .vc-plate { margin-top:48px; padding-top:32px; border-top:1px solid #ffb3cf80; }
    .vc-plate header { margin-bottom:22px; }
    .vc-plate .vc-plate-kicker { color:#ffd0a0; font:800 12px/1.5 system-ui; letter-spacing:.2em; text-transform:uppercase; }
    .vc-plate h2 { margin:10px 0; font:900 clamp(30px,5vw,54px)/1.05 Impact,'Arial Black',sans-serif; text-transform:uppercase; color:#fff3e5; }
    .vc-plate header p { max-width:620px; }
    .vc-plate .vc-plate-help { margin:6px 0 0; font:12px/1.5 system-ui; color:#f2d9e6; }
    .vc-plate .vc-plate-random { background:linear-gradient(120deg,#ffbb89,#ff73b8); }
    .vc-plate .vc-plate-share { background:linear-gradient(120deg,#ffd0a0,#bca2ff); }
    .vc-plate .vc-plate-download { background:linear-gradient(120deg,#6ce6df,#a4dcf9); }
    .vc-plate .vc-plate-preview { margin-top:20px; padding:12px; border:1px solid #ffc3d480; border-radius:17px; background:#241530b8; box-shadow:0 15px 38px #160a2766; }
    .vc-plate canvas { width:100%; height:auto; aspect-ratio:1600/760; border-radius:0; }
    .vc-plate .vc-plate-status { min-height:1.5em; font:13px/1.5 system-ui; color:#fff4ea; }
    .vc-plate .vc-plate-note { font:12px/1.6 system-ui; color:#f7dce8; }
    .vc-plate-dialog { box-sizing:border-box; width:min(960px,calc(100% - 32px)); max-height:90dvh; overflow:auto; padding:16px; border:1px solid #ffb3cf; border-radius:16px; background:#24172f; color:#fff6ed; }
    .vc-plate-dialog img { display:block; width:100%; height:auto; margin:12px 0; }
    @media(max-width:640px) { .vc-plate { margin-top:32px; padding-top:24px; } .vc-plate .vc-plate-preview { padding:5px; } }
  `;
  document.head.append(style);
  const section = document.createElement('section');
  section.className = 'vc-plate';
  section.setAttribute('aria-labelledby', 'vc-plate-title');
  section.innerHTML = `
    <header><div class="vc-plate-kicker">Your flight. Your ride.</div><h2 id="vc-plate-title">Vice City License Plate</h2><p>Give your ride a little Leonida attitude. Add your name, gamer tag, or custom plate text, then save your collectible.</p></header>
    <div class="controls" aria-label="License plate customization">
      <div class="field"><label for="vc-plate-text">Custom plate text</label><input id="vc-plate-text" maxlength="10" value="" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="e.g. VICE CITY" aria-describedby="vc-plate-help"><p id="vc-plate-help" class="vc-plate-help">Up to 10 letters, numbers, spaces, or hyphens. Printed in uppercase.</p></div>
      <button type="button" class="vc-plate-random">Random Plate</button>
      <button type="button" class="vc-plate-share" disabled>Save / Share Plate</button>
      <button type="button" class="vc-plate-download" disabled>Download Plate PNG</button>
    </div>
    <div class="vc-plate-preview"><canvas width="1600" height="760" aria-label="Sample Vice City license plate"></canvas></div>
    <p class="vc-plate-status" role="status" aria-live="polite">Enter your plate text or choose Random Plate.</p>
    <p class="vc-plate-note">Unofficial fan collectible. Fictional plate, not valid for vehicle registration. NOV 2026 artwork details retained from the reference.</p>
  `;
  document.querySelector('main > footer').before(section);
  const input = section.querySelector('input');
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const random = section.querySelector('.vc-plate-random');
  const share = section.querySelector('.vc-plate-share');
  const download = section.querySelector('.vc-plate-download');
  const status = section.querySelector('.vc-plate-status');
  let file = null;
  let revision = 0;
  let sharing = false;
  const text = () => input.value.toUpperCase().trim();

  function rounded(x, y, w, h, r, fill, stroke, width = 2) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function palm(x, y, scale, mirror = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale * mirror, scale);
    ctx.fillStyle = '#121019';
    ctx.beginPath(); ctx.moveTo(-11, 330); ctx.bezierCurveTo(-35, 210, -18, 100, 0, 0); ctx.bezierCurveTo(-1, 115, -12, 225, 12, 330); ctx.closePath(); ctx.fill();
    // Jagged leaf edges echo the printed silhouettes in the supplied plate.
    ctx.scale(.72, .72);
    const leaf = new Path2D('M0 0 C-42 -70 -83 -72 -112 -63 L-91 -54 -94 -47 -74 -44 -78 -36 -58 -34 -62 -25 -41 -23 -43 -15 -20 -10 Z');
    for (const angle of [-.8, -.12, .6, 1.3, 2.05, 2.75]) { ctx.save(); ctx.rotate(angle); ctx.fill(leaf); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function lettering(value, x, y, maxWidth, size, color = '#fff0d6') {
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${size}px 'Times New Roman', Georgia, serif`;
    const scale = Math.min(1, maxWidth / ctx.measureText(value).width);
    ctx.translate(x, y); ctx.scale(scale, 1);
    ctx.shadowColor = '#631a4777'; ctx.shadowBlur = 3; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 5;
    ctx.strokeStyle = '#e2c9bd'; ctx.lineWidth = 2; ctx.strokeText(value, 0, 0);
    ctx.fillStyle = color; ctx.fillText(value, 0, 0); ctx.restore();
  }
  function render() {
    ctx.clearRect(0, 0, 1600, 760);
    rounded(8, 8, 1584, 744, 65, '#131019', '#ef4a98', 5);
    rounded(25, 24, 1550, 710, 50, '#b47bc8', '#efb0cf', 3);
    rounded(43, 43, 1514, 674, 34, '#141118');
    const pink = ctx.createLinearGradient(0, 52, 0, 640);
    pink.addColorStop(0, '#ff408d'); pink.addColorStop(.5, '#ef3482'); pink.addColorStop(1, '#db246c');
    rounded(46, 46, 1508, 590, 30, pink);
    ctx.save(); ctx.beginPath(); ctx.roundRect(46, 46, 1508, 590, 30); ctx.clip();
    ctx.fillStyle = '#fff5e808';
    for (let y = 48; y < 635; y += 7) for (let x = 48 + (y % 3); x < 1550; x += 7) ctx.fillRect(x, y, 1, 1);
    palm(151, 169, 1.4); palm(1442, 164, 1.42, -1); palm(149, 360, .67, -1);
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      rounded(280 + i * 7, 115 + i * 14, 245 - i * 7, 6, 3, '#16121b');
      rounded(1075, 115 + i * 14, 245 - i * 7, 6, 3, '#16121b');
    }
    lettering('LEONIDA', 800, 126, 500, 82);
    lettering(text() || 'VICE CITY', 800, 365, 1190, 270);
    ctx.fillStyle = '#111017';
    const buildings = [[440,55,40],[500,28,22],[534,82,45],[588,32,26],[622,65,38],[668,122,43],[724,48,28],[758,135,42],[810,73,32],[851,50,23],[885,67,34],[928,100,35],[973,128,48],[1030,60,25],[1064,89,30],[1104,58,33]];
    for (const [x, h, w] of buildings) { ctx.fillRect(x, 615 - h, w, h); ctx.fillRect(x + 5, 610 - h, Math.max(5, w - 14), 6); }
    for (let i = 0; i < 3; i++) rounded(262, 625 + i * 13, 1075, 5, 2, i === 1 ? '#9e5c9d' : '#151019');
    rounded(76, 530, 215, 166, 25, '#151019', '#b47bc8', 5);
    rounded(1309, 530, 215, 166, 25, '#151019', '#b47bc8', 5);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ff4f9a';
    ctx.font = "900 86px Impact, 'Arial Narrow', sans-serif";
    ctx.fillText('NOV', 183, 596, 175); ctx.fillText('2026', 1416, 605, 180);
    for (let i = 0; i < 3; i++) rounded(98, 653 + i * 9, 169, 3, 1, '#b47bc8');
    for (const [x, y] of [[375, 78], [1225, 78], [375, 696], [1225, 696]]) {
      ctx.beginPath(); ctx.ellipse(x, y, 23, 20, 0, 0, Math.PI * 2); ctx.fillStyle = '#0e0d13'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y - 1, 15, 13, 0, 0, Math.PI * 2); ctx.fillStyle = '#f8d2c1'; ctx.fill();
      ctx.strokeStyle = '#b67cad'; ctx.lineWidth = 2; ctx.stroke();
    }
    canvas.setAttribute('aria-label', text() ? `Leonida license plate reading ${text()}` : 'Sample Leonida plate reading VICE CITY');
    prepare();
  }
  function prepare() {
    const current = ++revision;
    file = null; share.disabled = true; download.disabled = true;
    if (!text()) { status.textContent = 'Enter your plate text or choose Random Plate.'; return; }
    status.textContent = 'Preparing your plate…';
    canvas.toBlob(blob => {
      if (current !== revision) return;
      if (!blob) { status.textContent = 'Could not prepare the image. Edit your text to try again.'; return; }
      file = new File([blob], `Vice-City-Plate-${text().replace(/[^A-Z0-9-]/g, '_')}.png`, { type: 'image/png' });
      share.disabled = sharing; download.disabled = false;
      status.textContent = 'Ready • 1600 × 760 PNG • Save to your phone or share your plate.';
    }, 'image/png');
  }
  input.addEventListener('input', () => {
    const start = input.selectionStart;
    const raw = input.value;
    const normalized = raw.toUpperCase().replace(/[^A-Z0-9 -]/g, '').slice(0, 10);
    input.value = normalized;
    const cursor = raw.slice(0, start).toUpperCase().replace(/[^A-Z0-9 -]/g, '').length;
    input.setSelectionRange(cursor, cursor);
    render();
  });
  random.addEventListener('click', () => {
    const bytes = crypto.getRandomValues(new Uint32Array(1));
    input.value = `VC ${String(bytes[0] % 100000).padStart(5, '0')}`;
    render();
  });
  download.addEventListener('click', () => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement('a'); a.href = url; a.download = file.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  const dialog = document.createElement('dialog');
  dialog.className = 'vc-plate-dialog'; dialog.setAttribute('aria-label', 'Save license plate image');
  const instructions = document.createElement('p');
  instructions.textContent = 'Touch and hold the image for save options. If Save Image or Save to Photos is unavailable, use Download Plate PNG and open it from Files or Downloads.';
  const image = document.createElement('img'); image.alt = 'Your personalized Leonida license plate';
  const close = document.createElement('button'); close.textContent = 'Close plate image';
  dialog.append(instructions, image, close); document.body.append(dialog);
  let previewUrl;
  function preview(imageFile) { previewUrl = URL.createObjectURL(imageFile); image.src = previewUrl; dialog.showModal(); }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { image.removeAttribute('src'); URL.revokeObjectURL(previewUrl); previewUrl = null; share.focus(); });
  share.addEventListener('click', async () => {
    if (!file || sharing) return;
    const imageFile = file;
    sharing = true; share.disabled = true;
    try {
      if (navigator.share && navigator.canShare?.({ files: [imageFile] })) {
        await navigator.share({ files: [imageFile] });
        status.textContent = 'Plate sent to your device’s share sheet. Choose Save Image or your preferred app if offered.';
      } else preview(imageFile);
    } catch (error) {
      if (error.name === 'AbortError') status.textContent = 'Sharing closed. Your plate is still ready.';
      else { status.textContent = 'Sharing is unavailable. Use this image preview or Download Plate PNG.'; preview(imageFile); }
    } finally { sharing = false; share.disabled = !file; }
  });
  render();
})();
