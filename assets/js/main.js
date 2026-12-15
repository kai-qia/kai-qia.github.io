// Rotate the spirals as the page scrolls.
// data-spin on an element = degrees turned per pixel scrolled (negative = other way).
const spirals = document.querySelectorAll("[data-spin]");
let queued = false;

function update() {
  const y = window.scrollY;
  spirals.forEach((el) => {
    el.style.setProperty("--spin", y * parseFloat(el.dataset.spin) + "deg");
  });
  queued = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  },
  { passive: true }
);

update();

// Line up the picture inside the bottom spiral so it shows exactly the same
// area, at the same size, as the top section (as if the whole picture sits
// under the paper and the spiral is a hole cut in it).
function lineUpWindows() {
  document.querySelectorAll(".spiral--window").forEach((win) => {
    const panel = win.parentElement;
    const photo = win.querySelector(".spiral-photo");
    const half = win.offsetWidth / 2;
    const x = win.offsetLeft; // spiral centre, measured inside its section
    const y = win.offsetTop;
    photo.style.width = panel.clientWidth + "px";
    photo.style.height = panel.clientHeight + "px";
    photo.style.left = half - x + "px";
    photo.style.top = half - y + "px";
    photo.style.transformOrigin = x + "px " + y + "px"; // spin around the spiral's centre
  });
}

window.addEventListener("resize", lineUpWindows);
lineUpWindows();
