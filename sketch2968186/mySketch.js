/*
=========================================
SOBEL PORTRAIT PARTICLES PRO
OpenProcessing / p5.js
=========================================
*/

let portrait;
let particles = [];
let targets = [];

const FLOW_TIME = 6000;
const BUILD_TIME = 2000;
const HOLD_TIME = 10000;

const TOTAL_TIME =
  FLOW_TIME +
  BUILD_TIME +
  HOLD_TIME;

const IMAGE_HEIGHT = 700;

const MAX_PARTICLES = 12000;
const SOBEL_THRESHOLD = 90;

function preload() {
  portrait = loadImage("retrato.jpg");
}

function setup() {

  createCanvas(
    windowWidth,
    windowHeight
  );

  portrait.resize(
    0,
    IMAGE_HEIGHT
  );

  portrait.loadPixels();

  createTargets();

  background(0);

}

function draw() {

  background(0, 25);

  let cycle =
    millis() % TOTAL_TIME;

  let phase;

  if (cycle < FLOW_TIME) {

    phase = 0;

  } else if (

    cycle <
    FLOW_TIME + BUILD_TIME

  ) {

    phase = 1;

  } else {

    phase = 2;

  }

  for (let p of particles) {

    if (phase === 0) {

      p.flow();

    } else if (phase === 1) {

      p.arrive();

    } else {

      p.hold();

    }

    p.update();
    p.display(phase);

  }

}

// =================================

function createTargets() {

  let w = portrait.width;
  let h = portrait.height;

  let offsetX =
    width * 0.5 -
    w * 0.5;

  let offsetY =
    height * 0.5 -
    h * 0.5;

  let gray = [];

  for (let y = 0; y < h; y++) {

    gray[y] = [];

    for (let x = 0; x < w; x++) {

      let idx =
        (x + y * w) * 4;

      let r =
        portrait.pixels[idx];

      let g =
        portrait.pixels[idx + 1];

      let b =
        portrait.pixels[idx + 2];

      gray[y][x] =
        0.299 * r +
        0.587 * g +
        0.114 * b;

    }

  }

  for (
    let y = 1;
    y < h - 1;
    y++
  ) {

    for (
      let x = 1;
      x < w - 1;
      x++
    ) {

      let gx =

        -gray[y - 1][x - 1] +
        gray[y - 1][x + 1] -

        2 * gray[y][x - 1] +
        2 * gray[y][x + 1] -

        gray[y + 1][x - 1] +
        gray[y + 1][x + 1];

      let gy =

        -gray[y - 1][x - 1] -
        2 * gray[y - 1][x] -
        gray[y - 1][x + 1] +

        gray[y + 1][x - 1] +
        2 * gray[y + 1][x] +
        gray[y + 1][x + 1];

      let magnitude =
        sqrt(
          gx * gx +
          gy * gy
        );

      let idx =
        (x + y * w) * 4;

      let r =
        portrait.pixels[idx];

      let g =
        portrait.pixels[idx + 1];

      let b =
        portrait.pixels[idx + 2];

      let bright =
        (r + g + b) / 3;

// CONTORNOS SOBEL

if (
  magnitude > SOBEL_THRESHOLD
) {

  targets.push({

    pos: createVector(
      x + offsetX,
      y + offsetY
    ),

    r: r,
    g: g,
    b: b,

    brightness: bright,

    strength: magnitude

  });

}

// PREENCHIMENTO DO RETRATO

if (
  bright < 30 &&
  random() < 0.50 
	
) {

  targets.push({

    pos: createVector(
      x + offsetX,
      y + offsetY
    ),

    r: r,
    g: g,
    b: b,

    brightness: bright,

    strength: 50

  });

}

// REGIÕES MUITO ESCURAS
// (cabelo afro, barba, sombras)

if (
  bright < 60 &&
  random() < 0.18
) {

  targets.push({

    pos: createVector(
      x + offsetX,
      y + offsetY
    ),

    r: r,
    g: g,
    b: b,

    brightness: bright,

    strength: 80

  });

}

    }

  }

  shuffle(
    targets,
    true
  );

  if (
    targets.length >
    MAX_PARTICLES
  ) {

    targets =
      targets.slice(
        0,
        MAX_PARTICLES
      );

  }

  for (let t of targets) {

    particles.push(
      new Particle(t)
    );

  }

}

// =================================

class Particle {

  constructor(data) {

    this.target =
      data.pos.copy();

    this.r =
      data.r;

    this.g =
      data.g;

    this.b =
      data.b;

    this.brightness =
      data.brightness;

    this.pos =
      createVector(
        random(width),
        random(height)
      );

    this.vel =
      p5.Vector.random2D();

    this.acc =
      createVector();

    this.maxSpeed = 7;

  }

  flow() {

    let n =
      noise(

        this.pos.x *
          0.002,

        this.pos.y *
          0.002,

        frameCount *
          0.003

      );

    let angle =
      map(
        n,
        0,
        1,
        -TWO_PI,
        TWO_PI
      );

    let force =
      p5.Vector.fromAngle(
        angle
      );

    force.mult(
      0.3
    );

    this.acc.add(
      force
    );

  }

  arrive() {

    let desired =
      p5.Vector.sub(
        this.target,
        this.pos
      );

    let d =
      desired.mag();

    let speed = 10;

    if (d < 200) {

      speed =
        map(
          d,
          0,
          200,
          0,
          10
        );

    }

    desired.setMag(
      speed
    );

    let steer =
      p5.Vector.sub(
        desired,
        this.vel
      );

    steer.limit(
      0.7
    );

    this.acc.add(
      steer
    );

  }

  hold() {

    let desired =
      p5.Vector.sub(
        this.target,
        this.pos
      );

    desired.mult(
      0.35
    );

    this.acc.add(
      desired
    );

    this.vel.mult(
      0.12
    );

  }

  update() {

    this.vel.add(
      this.acc
    );

    this.vel.limit(
      this.maxSpeed
    );

    this.pos.add(
      this.vel
    );

    this.acc.mult(
      0
    );

  }

  display(phase) {

    let sw =
    map(
  this.brightness,
  0,
  255,
  2.0,
  0.3
);

    strokeWeight(sw);

    if (phase === 2) {

      stroke(
        this.r,
        this.g,
        this.b,
        255
      );

      point(
        this.pos.x,
        this.pos.y
      );

    } else {

      stroke(
        this.r,
        this.g,
        this.b,
        180
      );

      let tail =
        p5.Vector.mult(
          this.vel,
          3
        );

      line(

        this.pos.x,
        this.pos.y,

        this.pos.x -
          tail.x,

        this.pos.y -
          tail.y

      );

    }

  }

}

// =================================

function windowResized() {

  resizeCanvas(
    windowWidth,
    windowHeight
  );

}