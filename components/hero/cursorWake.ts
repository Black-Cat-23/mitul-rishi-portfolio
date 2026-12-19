// A damped wave grid. Only draw the light along the slopes of the wake.
export function cursorWake() {
  const media = matchMedia(
    "(any-pointer: fine) and (prefers-reduced-motion: no-preference)",
  );
  const canvas = document.createElement("canvas");
  canvas.className = "cursorWake";
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  let w = 0,
    step = 3,
    frame = 0,
    last = 0,
    moved = 0;
  let x = 0,
    y = 0,
    fromX = 0,
    fromY = 0;
  let field: Float32Array, previous: Float32Array, image: ImageData;

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    field?.fill(0);
    previous?.fill(0);
    ctx.clearRect(0, 0, w, canvas.height);
  }
  function resize() {
    clear();
    step = Math.max(3, Math.sqrt((innerWidth * innerHeight) / 180000));
    w = canvas.width = Math.ceil(innerWidth / step);
    canvas.height = Math.ceil(innerHeight / step);
    field = new Float32Array(w * canvas.height);
    previous = new Float32Array(field.length);
    image = ctx.createImageData(w, canvas.height);
  }
  function draw(now: number) {
    if (now - moved > 650) return clear();
    frame = requestAnimationFrame(draw);
    if (now - last < 14) return;
    last = now;
    // Interpolate small movements, skipping jumps when re-entering the window.
    const distance = Math.hypot(x - fromX, y - fromY);
    const count = distance < 60 ? Math.ceil(distance / 3) : 0;
    for (let n = 1; n <= count; n++) {
      const cx = Math.round(fromX + ((x - fromX) * n) / count);
      const cy = Math.round(fromY + ((y - fromY) * n) / count);
      if (cx < 4 || cx >= w - 4 || cy < 4 || cy >= canvas.height - 4) continue;
      for (let j = -3; j <= 3; j++) {
        for (let i = -3; i <= 3; i++) {
          field[(cy + j) * w + cx + i] +=
            Math.min(1, distance / 3) * Math.exp(-(i * i + j * j) / 4);
        }
      }
    }
    fromX = x;
    fromY = y;
    const pixels = image.data;
    for (let k = w; k < field.length - w; k++) {
      if (k % w === 0 || k % w === w - 1) continue;
      const sum = field[k - 1] + field[k + 1] + field[k - w] + field[k + w];
      previous[k] = (sum * 0.5 - previous[k]) * 0.92;
      const slope = field[k - 1] - field[k + 1] + field[k - w] - field[k + w];
      pixels[4 * k] = slope > 0 ? 255 : 42;
      pixels[4 * k + 1] = slope > 0 ? 234 : 51;
      pixels[4 * k + 2] = slope > 0 ? 212 : 68;
      pixels[4 * k + 3] = Math.min(44, Math.abs(slope) * 22);
    }
    [field, previous] = [previous, field];
    ctx.putImageData(image, 0, 0);
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    x = e.clientX / step;
    y = e.clientY / step;
    moved = performance.now();
    if (!frame) {
      fromX = x;
      fromY = y;
      frame = requestAnimationFrame(draw);
    }
  }
  function stop() {
    clear();
    canvas.remove();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("blur", clear);
  }
  function sync() {
    if (!media.matches) return stop();
    resize();
    document.body.append(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", clear);
  }
  sync();
  media.addEventListener("change", sync);
  return () => {
    media.removeEventListener("change", sync);
    stop();
  };
}
