// ============================================================
// Little extras shared by every page: custom cursors + a click sound.
// Add to a page with: <script src="assets/js/fx.js" defer></script>
// ============================================================

// ---------- cursors ----------
// Pick a look by changing CURSOR below:
//   "block" = solid terminal block (blue, pink over links)
//   "arrow" = pixel arrow + pixel hand
//   "swash" = curly calligraphy arrow, like the name font
// The numbers after each file are the "hotspot": the pixel that does the clicking.
const CURSOR = "arrow";
const CURSORS = {
  block: { normal: 'url("assets/img/cursor-block.svg") 6 10', link: 'url("assets/img/cursor-block-link.svg") 6 10' },
  swash: { normal: 'url("assets/img/cursor-swash.svg") 2 2', link: 'url("assets/img/cursor-swash-link.svg") 2 2' },
  arrow: { normal: 'url("assets/img/cursor-arrow.svg") 0 0', link: 'url("assets/img/cursor-paw.svg") 7 1' },
};
const cursorCSS = document.createElement("style");
cursorCSS.textContent = `
  html { cursor: ${CURSORS[CURSOR].normal}, auto; }
  a, button, label, summary, select, [role="button"], [onclick] {
    cursor: ${CURSORS[CURSOR].link}, pointer !important;
  }
  input, textarea { cursor: text; }
`;
document.head.append(cursorCSS);

// ---------- click sound: Game Boy style ----------
// A thin square-wave "blip", like an old handheld's menu sounds. Made on the fly, no sound file.
const SOUND = {
  volume: 0.12,            // 0 = silent. Square waves are loud, so keep this small
  duty: 0.25,              // shape of the wave: 0.125 = thin and buzzy, 0.25 = classic, 0.5 = hollow
  click: [1047],           // notes (in Hz) for a plain click: one short blip (C6)
  link: [1047, 1568],      // notes for links and buttons: a quick two-note "select" (C6 then G6)
  noteLength: 0.045,       // seconds per note
};

let audio, pulse;
function blip(notes) {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === "suspended") audio.resume();
  // build the pulse wave once (sum of harmonics, like the real chip's square channel)
  if (!pulse) {
    const n = 64, real = new Float32Array(n), imag = new Float32Array(n);
    for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * SOUND.duty);
    pulse = audio.createPeriodicWave(real, imag);
  }

  const t = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.setPeriodicWave(pulse);

  notes.forEach((freq, i) => {
    const at = t + i * SOUND.noteLength;
    osc.frequency.setValueAtTime(freq, at);   // jump straight to the note, no sliding
    // volume drops in steps, the way the old hardware does it
    [1, 0.7, 0.45, 0.25].forEach((v, j) => gain.gain.setValueAtTime(SOUND.volume * v, at + j * SOUND.noteLength / 4));
  });
  const end = t + notes.length * SOUND.noteLength;
  gain.gain.setValueAtTime(0, end);

  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(end + 0.01);
}

// on press (not release), so it feels instant
document.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;   // left click / tap only
  const clickable = e.target.closest('a, button, label, summary, select, [role="button"], [onclick]');
  blip(clickable ? SOUND.link : SOUND.click);
}, { passive: true });
