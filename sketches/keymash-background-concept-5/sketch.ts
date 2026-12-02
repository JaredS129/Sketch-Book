// @ts-nocheck

import type p5 from "p5";
import ts from "typescript";
import Particle from "./particle";

/**
 * p5.js sketch — instance mode (contracts/sketch-module.md).
 *
 * The default export receives a p5 instance `p`. Attach lifecycle hooks
 * (setup, draw, and optionally preload, windowResized, …) to `p`.
 * Do NOT use p5 global mode — multiple sketches share one app.
 */

// Configuration for particle system
const particleAmt = 20; // The number of particles to create per path
const particleMultiplier = 1; // How many particles can occupy the same individual path trace
const particleOffset = 20; // The X offset between particles
const minSpeed = 1,
  maxSpeed = 5; // The minimum and maximum speed for particles
const spawnWindow = 2000; // The window in which particles can spawn randomly
let path1; // The first path for particles to follow
let path2; // The second path for particles to follow
let trailLength = 50; // The length of the particle trail

const particles: Particle[] = [];
const colours: { r: number; g: number; b: number }[] = [
  { r: 255, g: 90, b: 90 },
  { r: 35, g: 194, b: 115 },
  { r: 95, g: 90, b: 255 },
];
const showFPS = true;

export default function sketch(p: p5): void {
  p.setup = () => {
    p.createCanvas(1200, 800);
    path1 = generatePath(20, 100);
    path2 = generatePath(20, 100);

    createParticles(300, path1, particleOffset);
    createParticles(900, path2, particleOffset);
  };

  p.draw = () => {
    p.background(18);
    for (const particle of particles) {
      particle.update();
    }
    if (showFPS) drawFps();
  };

  // p.frameRate() is noisy frame-to-frame, so smooth it and refresh the label ~twice a second
  let displayedFps = 0;
  let lastFpsUpdate = 0;
  function drawFps() {
    const now = p.millis();
    if (now - lastFpsUpdate > 500) {
      displayedFps = p.frameRate();
      lastFpsUpdate = now;
    }
    p.push();
    p.noStroke();
    p.fill(255);
    p.textSize(14);
    p.textAlign(p.LEFT, p.TOP);
    p.text(`${displayedFps.toFixed(0)} FPS`, 10, 10);
    p.pop();
  }

  function generatePath(minSegLength: number, maxSegLength: number) {
    let rotations: number[] = [];
    let segmentLengths: number[] = [];

    let currentLength = 0;
    let currentRotation = 0;

    while (currentLength < p.height) {
      const segmentLength = getRandomInt(minSegLength, maxSegLength);
      segmentLengths.push(segmentLength);
      const rotation = getRandomRotation(currentRotation);
      rotations.push(rotation);
      currentRotation = rotation;
      currentLength += segmentLength;
    }
    return { rotations, segmentLengths };
  }

  function getRandomRotation(currentRotation: number) {
    let rotationFactor;

    if (currentRotation === -90) {
      rotationFactor = getRandomInt(-2, 0);
    } else if (currentRotation === -45) {
      rotationFactor = getRandomInt(-2, 1);
    } else if (currentRotation === 0) {
      rotationFactor = getRandomInt(-1, 2);
    } else if (currentRotation === 45) {
      rotationFactor = getRandomInt(0, 3);
    } else if (currentRotation === 90) {
      rotationFactor = getRandomInt(1, 3);
    } else {
      rotationFactor = 0;
    }
    return 45 * rotationFactor;
  }

  function getRandomInt(min, max) {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled) + minCeiled); // The maximum is exclusive and the minimum is inclusive
  }

  function getRandomColour() {
    return p.color(Math.random() * 255, Math.random() * 255, Math.random() * 255);
  }

  function createParticles(
    initX: number,
    path: { rotations: number[]; segmentLengths: number[] },
    offset: number,
  ) {
    for (let j = 0; j < particleMultiplier; j++) {
      let colour = getRandomColour();
      for (let i = 0; i < particleAmt; i++) {
        let speed = Math.random() * (maxSpeed - minSpeed) + minSpeed; // Random speed between minSpeed and maxSpeed
        let offset = i * particleOffset;
        particles.push(
          new Particle(
            p,
            initX + offset,
            speed,
            path,
            spawnWindow,
            colour,
            trailLength,
          ),
        );
      }
    }
  }
  function getRandomColour() {
    const colour = colours[Math.floor(Math.random() * colours.length)];
    return { r: colour.r, g: colour.g, b: colour.b };
  }
}
