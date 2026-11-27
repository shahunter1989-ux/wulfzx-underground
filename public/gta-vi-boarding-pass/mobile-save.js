// Add photo sharing without changing V3's rendering or original PNG download.
(() => {
  const canvas = document.getElementById('ticket');
  const name = document.getElementById('name');
  const download = document.getElementById('download');
  const status = document.getElementById('status');
  const save = document.createElement('button');
  save.textContent = 'Save / Share Image';
  save.disabled = true;
  save.style.background = 'linear-gradient(120deg,#ffd0a0,#bca2ff)';
  download.before(save);

  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Save boarding pass image');
  dialog.style.cssText = 'width:min(960px,calc(100% - 32px));max-height:90dvh;overflow:auto;box-sizing:border-box;padding:16px;border:1px solid #ffb3cf;border-radius:16px;background:#24172f;color:#fff6ed';
  const instructions = document.createElement('p');
  instructions.textContent = 'Touch and hold the image for your browser’s save options. If Save Image or Save to Photos is unavailable, use Download PNG and open the image from Files or Downloads.';
  const picture = document.createElement('img');
  picture.alt = 'Your personalized Vice City boarding pass';
  picture.style.cssText = 'display:block;width:100%;height:auto;margin:12px 0';
  const close = document.createElement('button');
  close.textContent = 'Close image';
  close.addEventListener('click', () => dialog.close());
  dialog.append(instructions, picture, close);
  document.body.append(dialog);
  let file = null;
  let version = 0;
  let sharing = false;
  let previewUrl = null;

  function prepareImage() {
    const current = ++version;
    file = null;
    save.disabled = true;
    if (download.disabled || !name.value.trim()) return;
    // Encode before the tap so native sharing retains user activation on iOS.
    canvas.toBlob(blob => {
      if (current !== version || !blob) return;
      const filename = 'Vice-City-Boarding-Pass-' + name.value.trim().replace(/[^a-z0-9_-]/gi, '_') + '.png';
      file = new File([blob], filename, { type: 'image/png' });
      save.disabled = sharing;
    }, 'image/png');
  }

  function showImage(imageFile) {
    previewUrl = URL.createObjectURL(imageFile);
    picture.src = previewUrl;
    dialog.showModal();
  }

  dialog.addEventListener('close', () => {
    picture.removeAttribute('src');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    save.focus();
  });

  save.addEventListener('click', async () => {
    if (!file || sharing) return;
    const imageFile = file;
    sharing = true;
    save.disabled = true;
    try {
      if (navigator.share && navigator.canShare?.({ files: [imageFile] })) {
        await navigator.share({ files: [imageFile] });
        status.textContent = 'Image handed to your device’s share sheet. Choose Save Image, a photo app, or another destination if offered.';
      } else {
        showImage(imageFile);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        status.textContent = 'Sharing closed. Your ticket is still ready to save or download.';
      } else {
        status.textContent = 'Sharing is unavailable in this browser. Use the image preview or Download PNG.';
        showImage(imageFile);
      }
    } finally {
      sharing = false;
      save.disabled = !file;
    }
  });

  // V3 updates this label after every render, including ticket regeneration.
  new MutationObserver(prepareImage).observe(canvas, { attributes: true, attributeFilter: ['aria-label'] });
  prepareImage();
})();
