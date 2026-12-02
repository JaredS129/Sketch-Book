import type p5 from "p5";

const TRAIL_BANDS = 32; // Higher = smoother fade, more stroke() calls

class Particle {
  p: p5;
  initX: number;
  x: number;
  y: number;
  #spawnWindow: number;
  #fillStyle: string;
  speed: number;
  path: { rotations: number[]; segmentLengths: number[] };
  segmentIndex: number;
  segmentProgress: number;
  rotationIndex: number;
  colour: { r: number; g: number; b: number };
  trailLength: number;
  trailCoords: { x: number; y: number; wrapped?: boolean }[];

  constructor(
    p: p5,
    initX: number,
    speed: number,
    path: { rotations: number[]; segmentLengths: number[] },
    spawnWindow: number,
    colour: { r: number; g: number; b: number },
    trailLength: number,
  ) {
    this.p = p;
    this.initX = initX;
    this.x = initX;
    this.y = p.height;
    this.speed = speed;
    this.path = path;
    this.segmentIndex = 0;
    this.segmentProgress = 0;
    this.rotationIndex = 0;
    // Random spawn delay, applied once at construction. 0 means no delay (and no millis() calls).
    this.#spawnWindow = spawnWindow > 0 ? p.millis() + Math.random() * spawnWindow : 0;
    this.colour = colour;
    this.#fillStyle = `rgb(${colour.r},${colour.g},${colour.b})`;
    this.trailLength = trailLength;
    this.trailCoords = [];
  }

  update() {
    if (this.#spawnWindow > 0 && this.p.millis() < this.#spawnWindow) return;

    const direction: number = this.path.rotations[this.rotationIndex] ?? 0;
    const segmentLength: number = this.path.segmentLengths[this.segmentIndex] ?? 0;

    let wrapped = false;
    if (this.y > 0) {
      const ctx = this.p.drawingContext as CanvasRenderingContext2D;
      ctx.fillStyle = this.#fillStyle;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      if (direction === -90) {
        this.x -= this.speed;
      } else if (direction === -45) {
        this.x -= this.speed;
        this.y -= this.speed;
      } else if (direction === 0) {
        this.y -= this.speed;
      } else if (direction === 45) {
        this.x += this.speed;
        this.y -= this.speed;
      } else if (direction === 90) {
        this.x += this.speed;
      }
      this.segmentProgress += this.speed;

      if (this.segmentProgress >= segmentLength) {
        this.segmentProgress = 0;
        this.segmentIndex++;
        this.rotationIndex++;
      }
    } else {
      this.y = this.p.height;
      this.x = this.initX;
      wrapped = true;
      this.segmentIndex = 0;
      this.rotationIndex = 0;
      this.segmentProgress = 0;
    }
    // Update trail coordinates
    this.trailCoords.push({ x: this.x, y: this.y, wrapped });
    if (this.trailCoords.length > this.trailLength) {
      this.trailCoords.shift();
    }
    this.#drawTrail();
  }

  // The fade is quantised into bands; each band is one path and one stroke(),
  // instead of one p5 stroke()/strokeWeight()/line() per segment.
  #drawTrail() {
    const ctx = this.p.drawingContext as CanvasRenderingContext2D;
    const coords = this.trailCoords;
    const { r, g, b } = this.colour;
    ctx.save();
    ctx.lineCap = "butt"; // Projected cap overlaps neighbouring bands to soften width steps
    for (let band = 0; band < TRAIL_BANDS; band++) {
      const start = Math.max(1, Math.ceil((band * this.trailLength) / TRAIL_BANDS));
      const end = Math.min(
        coords.length,
        Math.ceil(((band + 1) * this.trailLength) / TRAIL_BANDS),
      );
      if (start >= end) continue;
      const t = (band + 0.5) / TRAIL_BANDS;
      ctx.strokeStyle = `rgba(${r},${g},${b},${t})`;
      ctx.lineWidth = 5 * t;
      ctx.beginPath();
      for (let i = start; i < end; i++) {
        const curr:
          | {
              x: number;
              y: number;
              wrapped?: boolean | undefined;
            }
          | undefined = coords[i];
        if (!curr || curr.wrapped) continue;
        const prev = coords[i - 1];
        if (!prev) continue;
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

export default Particle;
