// İçindekiler tuşu ve sayfa çevirme sesi.
let audio;
function pageSound() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audio ||= new Ctx();
    if (audio.state !== 'running') audio.resume();
    const len = Math.floor(audio.sampleRate * 0.45);
    const buf = audio.createBuffer(1, len, audio.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      // Yumuşak hışırtı, sonda sayfanın yerine oturuşu.
      const env = Math.sin(Math.PI * t) ** 2 * 0.6 + (t > 0.78 ? Math.exp(-(t - 0.78) * 30) : 0);
      data[i] = (Math.random() * 2 - 1) * env * (0.7 + 0.3 * Math.random());
    }
    const src = audio.createBufferSource(), band = audio.createBiquadFilter(), gain = audio.createGain();
    src.buffer = buf;
    band.type = 'bandpass'; band.Q.value = 0.7;
    band.frequency.setValueAtTime(1500, audio.currentTime);
    band.frequency.exponentialRampToValueAtTime(3800, audio.currentTime + 0.4);
    gain.gain.value = 0.25;
    src.connect(band).connect(gain).connect(audio.destination);
    src.start();
  } catch { /* ses çalmazsa sayfa yine çevrilir */ }
}
(() => {
  const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'secondary', textContent: '☰ İçindekiler' });
  btn.style.cssText = 'display:block;margin:12px auto';
  document.querySelector('.book-nav').after(btn);
  btn.onclick = () => {
    if (!owner || flipping || stage === 'contents') return;
    stage = 'contents';
    pageSound();
    render();
    turn(-1);
  };
})();
