(() => {

"use strict";

/* =========================================================
   NEURAL HOLOGRAPHIC CORE
   ========================================================= */

const canvas =
  document.getElementById("scene");

const video =
  document.getElementById("camera");

const handCanvas =
  document.getElementById("handCanvas");

const handCtx =
  handCanvas.getContext("2d");

const systemStatus =
  document.getElementById("systemStatus");

const gestureName =
  document.getElementById("gestureName");

const handCount =
  document.getElementById("handCount");

const confidence =
  document.getElementById("confidence");

const cameraBtn =
  document.getElementById("cameraBtn");

const message =
  document.getElementById("message");


/* =========================================================
   THREE
   ========================================================= */

let renderer;
let scene;
let camera;
let hologram;
let projector;

let currentShape = "heart";

let targetScale = 1;
let currentScale = 1;

let targetRX = 0;
let targetRY = 0;

let currentRX = 0;
let currentRY = 0;

let lastAction = 0;
let swipeTimer = 0;

let previousWrist = null;
let previousTwoHandDistance = null;

let processing = false;
let cameraRunning = false;

const ACTION_DELAY = 180;


/* =========================================================
   SHAPES
   ========================================================= */

const shapes = [
  "heart",
  "galaxy",
  "dna",
  "sphere",
  "torus",
  "cube",
  "wave",
  "flower",
  "star",
  "helix",
  "atom",
  "pyramid"
];

const buttons =
  document.querySelectorAll("[data-shape]");


/* =========================================================
   MATERIAL
   ========================================================= */

function lineMaterial(
  opacity = 1
){

  return new THREE.LineBasicMaterial({

    color:0x62f8ff,

    transparent:true,

    opacity,

    blending:
      THREE.AdditiveBlending

  });

}


/* =========================================================
   ADD CONNECTED LINE
   ========================================================= */

function line(points, opacity=1){

  const geometry =
    new THREE.BufferGeometry()
      .setFromPoints(points);

  const object =
    new THREE.Line(
      geometry,
      lineMaterial(opacity)
    );

  hologram.add(object);

  return object;
}


/* =========================================================
   CIRCLE
   ========================================================= */

function circle(
  radius,
  segments=120,
  y=0,
  rotationX=0,
  rotationZ=0,
  opacity=.55
){

  const pts=[];

  for(let i=0;i<=segments;i++){

    const a =
      i / segments *
      Math.PI * 2;

    pts.push(
      new THREE.Vector3(
        Math.cos(a)*radius,
        y,
        Math.sin(a)*radius
      )
    );

  }

  const l =
    line(pts,opacity);

  l.rotation.x = rotationX;
  l.rotation.z = rotationZ;

}


/* =========================================================
   HEART
   ========================================================= */

function makeHeart(){

  const base=[];

  for(let i=0;i<=320;i++){

    const t =
      i / 320 *
      Math.PI * 2;

    const x =
      16 * Math.pow(
        Math.sin(t),3
      );

    const y =
      13*Math.cos(t)
      -5*Math.cos(2*t)
      -2*Math.cos(3*t)
      -Math.cos(4*t);

    base.push(
      new THREE.Vector3(
        x*.14,
        y*.14,
        0
      )
    );

  }

  line(base,1);

  /* connected depth layers */

  for(let z=-.8;z<=.8;z+=.25){

    line(
      base.map(
        p =>
          new THREE.Vector3(
            p.x,
            p.y,
            z
          )
      ),
      .18
    );

  }

  circle(1.15,100,0,0,0,.25);

}


/* =========================================================
   SPHERE
   ========================================================= */

function makeSphere(){

  const r=2;

  /* latitude */

  for(let lat=0;lat<=12;lat++){

    const phi =
      -Math.PI/2 +
      lat*Math.PI/12;

    const pts=[];

    for(let i=0;i<=120;i++){

      const t =
        i/120*Math.PI*2;

      pts.push(
        new THREE.Vector3(
          r*Math.cos(phi)*Math.cos(t),
          r*Math.sin(phi),
          r*Math.cos(phi)*Math.sin(t)
        )
      );

    }

    line(pts,.5);

  }

  /* longitude */

  for(let lon=0;lon<18;lon++){

    const theta =
      lon/18*Math.PI*2;

    const pts=[];

    for(let i=0;i<=100;i++){

      const phi =
        -Math.PI/2 +
        i/100*Math.PI;

      pts.push(
        new THREE.Vector3(
          r*Math.cos(phi)*Math.cos(theta),
          r*Math.sin(phi),
          r*Math.cos(phi)*Math.sin(theta)
        )
      );

    }

    line(pts,.65);

  }

}


/* =========================================================
   TORUS
   ========================================================= */

function makeTorus(){

  const R=1.45;
  const r=.48;

  for(let a=0;a<18;a++){

    const A =
      a/18*Math.PI*2;

    const pts=[];

    for(let i=0;i<=120;i++){

      const B =
        i/120*Math.PI*2;

      pts.push(
        new THREE.Vector3(
          (R+r*Math.cos(B))*Math.cos(A),
          r*Math.sin(B),
          (R+r*Math.cos(B))*Math.sin(A)
        )
      );

    }

    line(pts,.7);

  }

  for(let b=0;b<12;b++){

    const B =
      b/12*Math.PI*2;

    const pts=[];

    for(let i=0;i<=120;i++){

      const A =
        i/120*Math.PI*2;

      pts.push(
        new THREE.Vector3(
          (R+r*Math.cos(B))*Math.cos(A),
          r*Math.sin(B),
          (R+r*Math.cos(B))*Math.sin(A)
        )
      );

    }

    line(pts,.35);

  }

}


/* =========================================================
   CUBE
   ========================================================= */

function makeCube(){

  const s=1.7;

  const p=[
    [-s,-s,-s],
    [s,-s,-s],
    [s,s,-s],
    [-s,s,-s],

    [-s,-s,s],
    [s,-s,s],
    [s,s,s],
    [-s,s,s]
  ].map(
    a=>new THREE.Vector3(...a)
  );

  const edges=[
    [0,1],[1,2],[2,3],[3,0],
    [4,5],[5,6],[6,7],[7,4],
    [0,4],[1,5],[2,6],[3,7]
  ];

  edges.forEach(
    e=>line(
      [p[e[0]],p[e[1]]],
      1
    )
  );

  /* internal connected diagonals */

  line([p[0],p[6]],.22);
  line([p[1],p[7]],.22);
  line([p[2],p[4]],.22);
  line([p[3],p[5]],.22);

}


/* =========================================================
   STAR
   ========================================================= */

function makeStar(){

  const pts=[];

  for(let i=0;i<=10;i++){

    const a =
      i/10*Math.PI*2 -
      Math.PI/2;

    const r =
      i%2===0 ? 2.25 : .95;

    pts.push(
      new THREE.Vector3(
        Math.cos(a)*r,
        Math.sin(a)*r,
        0
      )
    );

  }

  line(pts,1);

  for(let z=-.7;z<=.7;z+=.35){

    line(
      pts.map(
        p=>new THREE.Vector3(
          p.x,
          p.y,
          z
        )
      ),
      .18
    );

  }

}


/* =========================================================
   FLOWER
   ========================================================= */

function makeFlower(){

  const pts=[];

  for(let i=0;i<=600;i++){

    const t =
      i/600*Math.PI*10;

    const r =
      1.9*Math.cos(5*t);

    pts.push(
      new THREE.Vector3(
        r*Math.cos(t),
        r*Math.sin(t),
        .15*Math.sin(t*4)
      )
    );

  }

  line(pts,1);

}


/* =========================================================
   WAVE
   ========================================================= */

function makeWave(){

  for(let z=-1.8;z<=1.8;z+=.3){

    const pts=[];

    for(let i=0;i<=180;i++){

      const x =
        -2.6 +
        i/180*5.2;

      const y =
        Math.sin(
          x*3+
          z*1.7
        )*.45;

      pts.push(
        new THREE.Vector3(
          x,
          y,
          z
        )
      );

    }

    line(pts,.55);

  }

}


/* =========================================================
   DNA
   ========================================================= */

function makeDNA(){

  const A=[];
  const B=[];

  for(let i=0;i<=320;i++){

    const t =
      i/320*Math.PI*6;

    const y =
      -2.5+
      i/320*5;

    A.push(
      new THREE.Vector3(
        Math.cos(t)*1.15,
        y,
        Math.sin(t)*1.15
      )
    );

    B.push(
      new THREE.Vector3(
        Math.cos(t+Math.PI)*1.15,
        y,
        Math.sin(t+Math.PI)*1.15
      )
    );

  }

  line(A,1);
  line(B,1);

  for(let i=0;i<A.length;i+=14){

    line(
      [A[i],B[i]],
      .45
    );

  }

}


/* =========================================================
   HELIX
   ========================================================= */

function makeHelix(){

  for(let side=0;side<2;side++){

    const pts=[];

    for(let i=0;i<=350;i++){

      const t =
        i/350*Math.PI*8;

      const y =
        -2.6+
        i/350*5.2;

      pts.push(
        new THREE.Vector3(
          Math.cos(
            t+side*Math.PI
          )*1.3,
          y,
          Math.sin(
            t+side*Math.PI
          )*1.3
        )
      );

    }

    line(pts,1);

  }

}


/* =========================================================
   ATOM
   ========================================================= */

function makeAtom(){

  circle(1.9,180,0,0,0,.7);
  circle(1.9,180,0,Math.PI/2,0,.7);
  circle(1.9,180,0,0,Math.PI/2,.7);

  const core =
    new THREE.Mesh(
      new THREE.SphereGeometry(
        .22,16,16
      ),
      new THREE.MeshBasicMaterial({
        color:0x9fffff
      })
    );

  hologram.add(core);

}


/* =========================================================
   PYRAMID
   ========================================================= */

function makePyramid(){

  const a =
    new THREE.Vector3(-1.8,-1.6,-1.8);

  const b =
    new THREE.Vector3(1.8,-1.6,-1.8);

  const c =
    new THREE.Vector3(1.8,-1.6,1.8);

  const d =
    new THREE.Vector3(-1.8,-1.6,1.8);

  const top =
    new THREE.Vector3(0,2,0);

  line([a,b,c,d,a],1);

  line([a,top],1);
  line([b,top],1);
  line([c,top],1);
  line([d,top],1);

}


/* =========================================================
   GALAXY
   ========================================================= */

function makeGalaxy(){

  for(let arm=0;arm<4;arm++){

    const pts=[];

    for(let i=0;i<=350;i++){

      const t =
        i/350*Math.PI*5;

      const r =
        .1+i/350*2.7;

      const a =
        t+
        arm*Math.PI/2;

      pts.push(
        new THREE.Vector3(
          Math.cos(a)*r,
          Math.sin(t*2)*.15,
          Math.sin(a)*r
        )
      );

    }

    line(pts,.85);

  }

  for(let i=1;i<=6;i++){

    circle(
      i*.38,
      100,
      0,
      0,
      0,
      .2
    );

  }

}


/* =========================================================
   SELECT SHAPE
   ========================================================= */

function selectShape(name){

  currentShape=name;

  while(hologram.children.length){

    const child =
      hologram.children.pop();

    if(child.geometry)
      child.geometry.dispose();

    if(child.material)
      child.material.dispose();

  }

  switch(name){

    case "heart":
      makeHeart();
      break;

    case "galaxy":
      makeGalaxy();
      break;

    case "dna":
      makeDNA();
      break;

    case "sphere":
      makeSphere();
      break;

    case "torus":
      makeTorus();
      break;

    case "cube":
      makeCube();
      break;

    case "wave":
      makeWave();
      break;

    case "flower":
      makeFlower();
      break;

    case "star":
      makeStar();
      break;

    case "helix":
      makeHelix();
      break;

    case "atom":
      makeAtom();
      break;

    case "pyramid":
      makePyramid();
      break;

  }

  buttons.forEach(
    b =>
      b.classList.toggle(
        "active",
        b.dataset.shape===name
      )
  );

  message.textContent =
    name.toUpperCase()+
    " // HOLOGRAM";

}


/* =========================================================
   NEXT / PREVIOUS
   ========================================================= */

function nextShape(){

  let i =
    shapes.indexOf(currentShape);

  i=(i+1)%shapes.length;

  selectShape(shapes[i]);

}

function previousShape(){

  let i =
    shapes.indexOf(currentShape);

  i--;

  if(i<0)
    i=shapes.length-1;

  selectShape(shapes[i]);

}


/* =========================================================
   THREE INIT
   ========================================================= */

function initThree(){

  scene =
    new THREE.Scene();

  camera =
    new THREE.PerspectiveCamera(
      55,
      innerWidth/innerHeight,
      .1,
      100
    );

  camera.position.z=8;

  renderer =
    new THREE.WebGLRenderer({
      canvas,
      antialias:true,
      alpha:false,
      powerPreference:
        "high-performance"
    });

  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.5
    )
  );

  renderer.setSize(
    innerWidth,
    innerHeight
  );

  renderer.setClearColor(
    0x01060a,
    1
  );

  hologram =
    new THREE.Group();

  scene.add(hologram);

  createProjector();

  selectShape("heart");

  window.addEventListener(
    "resize",
    resize
  );

}


/* =========================================================
   PROJECTOR
   ========================================================= */

function createProjector(){

  projector =
    new THREE.Group();

  scene.add(projector);

  /* base rings */

  for(let i=0;i<4;i++){

    const geometry =
      new THREE.RingGeometry(
        1.1+i*.32,
        1.12+i*.32,
        96
      );

    const material =
      new THREE.MeshBasicMaterial({
        color:0x3cefff,
        transparent:true,
        opacity:.15,
        side:THREE.DoubleSide,
        blending:THREE.AdditiveBlending
      });

    const ring =
      new THREE.Mesh(
        geometry,
        material
      );

    ring.rotation.x =
      -Math.PI/2;

    ring.position.y=-2.7;

    projector.add(ring);

  }

  /* emitter beam */

  const beamGeometry =
    new THREE.CylinderGeometry(
      .08,
      1.15,
      3.2,
      48,
      1,
      true
    );

  const beamMaterial =
    new THREE.MeshBasicMaterial({
      color:0x16dff5,
      transparent:true,
      opacity:.035,
      side:THREE.DoubleSide,
      blending:THREE.AdditiveBlending
    });

  const beam =
    new THREE.Mesh(
      beamGeometry,
      beamMaterial
    );

  beam.position.y=-1.1;

  projector.add(beam);

}


/* =========================================================
   RESIZE
   ========================================================= */

function resize(){

  camera.aspect =
    innerWidth/innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    innerWidth,
    innerHeight
  );

}


/* =========================================================
   GESTURE MATH
   ========================================================= */

function dist(a,b){

  return Math.hypot(
    a.x-b.x,
    a.y-b.y,
    a.z-b.z
  );

}


function fingerOpen(
  lm,
  tip,
  pip
){

  return dist(
    lm[tip],
    lm[0]
  ) >
  dist(
    lm[pip],
    lm[0]
  )*1.10;

}


/* =========================================================
   CLASSIFIER
   ========================================================= */

function classify(lm){

  const index =
    fingerOpen(lm,8,6);

  const middle =
    fingerOpen(lm,12,10);

  const ring =
    fingerOpen(lm,16,14);

  const pinky =
    fingerOpen(lm,20,18);

  const thumb =
    dist(lm[4],lm[5]) >
    dist(lm[3],lm[5])*1.05;

  const pinchDistance =
    dist(lm[4],lm[8]);

  const middlePinch =
    dist(lm[4],lm[12]);

  const pinch =
    pinchDistance < .075;

  const ok =
    pinch &&
    middlePinch < .11;

  const count =
    [
      index,
      middle,
      ring,
      pinky
    ].filter(Boolean).length;


  /* OK */

  if(ok){

    return {
      name:"OK",
      strength:.96
    };

  }


  /* PINCH */

  if(pinch){

    return {
      name:"PINCH",
      strength:
        Math.max(
          0,
          1-pinchDistance/.14
        )
    };

  }


  /* THUMBS UP */

  const thumbUp =
    lm[4].y <
    lm[3].y &&
    lm[4].y <
    lm[6].y;

  if(
    thumbUp &&
    !index &&
    !middle &&
    !ring &&
    !pinky
  ){

    return {
      name:"THUMBS UP",
      strength:.95
    };

  }


  /* OPEN PALM */

  if(
    count===4 &&
    thumb
  ){

    return {
      name:"OPEN PALM",
      strength:.98
    };

  }


  /* FIST */

  if(
    count===0 &&
    !thumb
  ){

    return {
      name:"FIST",
      strength:.95
    };

  }


  /* POINT */

  if(
    index &&
    !middle &&
    !ring &&
    !pinky
  ){

    return {
      name:"POINT",
      strength:.95
    };

  }


  /* PEACE */

  if(
    index &&
    middle &&
    !ring &&
    !pinky
  ){

    return {
      name:"PEACE",
      strength:.95
    };

  }


  /* THREE */

  if(
    index &&
    middle &&
    ring &&
    !pinky
  ){

    return {
      name:"THREE",
      strength:.9
    };

  }


  /* FOUR */

  if(
    index &&
    middle &&
    ring &&
    pinky &&
    !thumb
  ){

    return {
      name:"FOUR",
      strength:.88
    };

  }


  /* ROCK */

  if(
    index &&
    !middle &&
    !ring &&
    pinky
  ){

    return {
      name:"ROCK",
      strength:.9
    };

  }


  /* CALL */

  if(
    !index &&
    !middle &&
    !ring &&
    pinky &&
    thumb
  ){

    return {
      name:"CALL",
      strength:.9
    };

  }


  return {
    name:"TRACKING",
    strength:.55
  };

}


/* =========================================================
   GESTURE ACTION
   ========================================================= */

function action(g){

  const now =
    performance.now();

  if(
    now-lastAction <
    ACTION_DELAY
  )
    return;

  lastAction=now;


  switch(g.name){

    case "OPEN PALM":

      targetScale=1.45;
      break;


    case "FIST":

      targetScale=.62;
      break;


    case "PINCH":

      targetScale=.9;
      break;


    case "POINT":

      nextShape();
      break;


    case "PEACE":

      selectShape("heart");
      break;


    case "THUMBS UP":

      selectShape("galaxy");
      break;


    case "OK":

      selectShape("sphere");
      break;


    case "ROCK":

      selectShape("torus");
      break;


    case "CALL":

      selectShape("dna");
      break;


    case "THREE":

      selectShape("flower");
      break;


    case "FOUR":

      selectShape("star");
      break;

  }

}


/* =========================================================
   TELEMETRY
   ========================================================= */

function meter(
  name,
  value
){

  const percent =
    Math.round(
      Math.max(
        0,
        Math.min(1,value)
      )*100
    );

  const bar =
    document.getElementById(
      name+"Meter"
    );

  const text =
    document.getElementById(
      name+"Value"
    );

  if(bar)
    bar.style.width=
      percent+"%";

  if(text)
    text.textContent=
      percent+"%";

}


function telemetry(lm){

  const index =
    fingerOpen(lm,8,6);

  const middle =
    fingerOpen(lm,12,10);

  const ring =
    fingerOpen(lm,16,14);

  const pinky =
    fingerOpen(lm,20,18);

  const open =
    [
      index,
      middle,
      ring,
      pinky
    ].filter(Boolean).length/4;

  const pinch =
    Math.max(
      0,
      Math.min(
        1,
        1-dist(lm[4],lm[8])/.16
      )
    );

  const fist =
    1-open;

  const point =
    index &&
    !middle &&
    !ring &&
    !pinky
      ?1:0;

  const ok =
    dist(lm[4],lm[8])<.08
      ?1:0;

  meter("open",open);
  meter("pinch",pinch);
  meter("fist",fist);
  meter("point",point);
  meter("ok",ok);

}


/* =========================================================
   SWIPE
   ========================================================= */

function swipe(lm){

  const wrist=lm[0];

  if(!previousWrist){

    previousWrist={
      x:wrist.x,
      y:wrist.y
    };

    return;

  }

  const dx =
    wrist.x-
    previousWrist.x;

  if(
    Math.abs(dx)>.045 &&
    performance.now()>swipeTimer
  ){

    if(dx<0)
      nextShape();
    else
      previousShape();

    swipeTimer=
      performance.now()+500;

  }

  previousWrist={
    x:wrist.x,
    y:wrist.y
  };

}


/* =========================================================
   TWO HANDS
   ========================================================= */

function twoHands(results){

  if(
    !results.multiHandLandmarks ||
    results.multiHandLandmarks.length<2
  ){

    previousTwoHandDistance=null;
    return;

  }

  const a =
    results.multiHandLandmarks[0][9];

  const b =
    results.multiHandLandmarks[1][9];

  const d=dist(a,b);

  if(
    previousTwoHandDistance===null
  ){

    previousTwoHandDistance=d;
    return;

  }

  const ratio =
    d/previousTwoHandDistance;

  targetScale=
    THREE.MathUtils.clamp(
      targetScale*ratio,
      .45,
      1.9
    );

  previousTwoHandDistance=d;


  const cx=
    (a.x+b.x)/2;

  const cy=
    (a.y+b.y)/2;

  targetRY=
    (cx-.5)*4;

  targetRX=
    (cy-.5)*3;

}


/* =========================================================
   HAND DRAWING
   ========================================================= */

const connections=[

  [0,1],[1,2],[2,3],[3,4],

  [0,5],[5,6],[6,7],[7,8],

  [5,9],[9,10],[10,11],[11,12],

  [9,13],[13,14],[14,15],[15,16],

  [13,17],[17,18],[18,19],[19,20],

  [0,17]

];


function drawHands(results){

  const rect =
    handCanvas.getBoundingClientRect();

  const w=rect.width;
  const h=rect.height;

  const dpr=
    Math.min(
      devicePixelRatio,
      2
    );

  handCanvas.width=
    w*dpr;

  handCanvas.height=
    h*dpr;

  handCtx.setTransform(
    dpr,
    0,
    0,
    dpr,
    0,
    0
  );

  handCtx.clearRect(
    0,0,w,h
  );

  if(
    !results.multiHandLandmarks
  )
    return;


  results.multiHandLandmarks
    .forEach(lm=>{

      handCtx.lineWidth=1.4;

      handCtx.strokeStyle=
        "rgba(90,250,255,.9)";

      connections.forEach(c=>{

        const a=lm[c[0]];
        const b=lm[c[1]];

        handCtx.beginPath();

        handCtx.moveTo(
          (1-a.x)*w,
          a.y*h
        );

        handCtx.lineTo(
          (1-b.x)*w,
          b.y*h
        );

        handCtx.stroke();

      });


      lm.forEach(p=>{

        handCtx.beginPath();

        handCtx.arc(
          (1-p.x)*w,
          p.y*h,
          2.2,
          0,
          Math.PI*2
        );

        handCtx.fillStyle=
          "#8fffff";

        handCtx.shadowBlur=8;

        handCtx.shadowColor=
          "#5ff7ff";

        handCtx.fill();

        handCtx.shadowBlur=0;

      });

    });

}


/* =========================================================
   MEDIAPIPE
   ========================================================= */

function onResults(results){

  drawHands(results);

  const count =
    results.multiHandLandmarks
      ? results.multiHandLandmarks.length
      : 0;

  handCount.textContent=count;


  if(count===0){

    gestureName.textContent=
      "NO HAND";

    confidence.textContent=
      "0%";

    previousWrist=null;

    return;

  }


  const lm =
    results.multiHandLandmarks[0];

  const g=
    classify(lm);

  gestureName.textContent=
    g.name;

  confidence.textContent=
    Math.round(
      g.strength*100
    )+"%";

  telemetry(lm);

  action(g);

  swipe(lm);

  twoHands(results);

}


/* =========================================================
   HAND ENGINE
   ========================================================= */

function initHands(){

  if(
    typeof Hands==="undefined"
  ){

    systemStatus.textContent=
      "HAND ENGINE ERROR";

    message.textContent=
      "MEDIAPIPE LOAD FAILED";

    return;

  }


  const hands=
    new Hands({

      locateFile:file=>
        "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/"+file

    });


  hands.setOptions({

    maxNumHands:2,

    modelComplexity:0,

    minDetectionConfidence:.40,

    minTrackingConfidence:.40,

    selfieMode:false

  });


  hands.onResults(
    onResults
  );


  window.neuralHands=hands;


  systemStatus.textContent=
    "HAND ENGINE READY";

}


/* =========================================================
   CAMERA
   ========================================================= */

async function startCamera(){

  if(
    !window.neuralHands
  ){

    message.textContent=
      "HAND ENGINE LOADING";

    return;

  }


  try{

    const stream=
      await navigator
        .mediaDevices
        .getUserMedia({

          audio:false,

          video:{

            facingMode:"user",

            width:{
              ideal:640
            },

            height:{
              ideal:480
            },

            frameRate:{
              ideal:30,
              max:30
            }

          }

        });


    video.srcObject=stream;

    await video.play();


    cameraRunning=true;

    cameraBtn.textContent=
      "CAMERA ONLINE";

    systemStatus.textContent=
      "REALTIME TRACKING";

    message.textContent=
      "SHOW YOUR HAND";


    processVideo();


  }catch(error){

    console.error(error);

    systemStatus.textContent=
      "CAMERA ERROR";

    message.textContent=
      "ALLOW CAMERA ACCESS";

  }

}


/* =========================================================
   FAST PROCESS LOOP
   ========================================================= */

async function processVideo(){

  if(!cameraRunning)
    return;


  if(
    !processing &&
    video.readyState>=2
  ){

    processing=true;

    try{

      await neuralHands.send({
        image:video
      });

    }catch(error){

      console.error(
        "TRACKING ERROR",
        error
      );

    }

    processing=false;

  }


  requestAnimationFrame(
    processVideo
  );

}


/* =========================================================
   BUTTONS
   ========================================================= */

buttons.forEach(button=>{

  button.addEventListener(
    "click",
    ()=>{

      selectShape(
        button.dataset.shape
      );

    }
  );

});


cameraBtn.addEventListener(
  "click",
  startCamera
);


/* =========================================================
   ANIMATION
   ========================================================= */

function animate(){

  requestAnimationFrame(
    animate
  );

  const t=
    performance.now()*.001;


  currentScale +=
    (
      targetScale-
      currentScale
    )*.09;


  currentRX +=
    (
      targetRX-
      currentRX
    )*.08;


  currentRY +=
    (
      targetRY-
      currentRY
    )*.08;


  if(hologram){

    hologram.scale.set(
      currentScale,
      currentScale,
      currentScale
    );

    hologram.position.y=
      Math.sin(t*1.2)*.08;

    hologram.rotation.x=
      currentRX+
      Math.sin(t*.7)*.04;

    hologram.rotation.y=
      currentRY+
      t*.16;

    hologram.rotation.z=
      Math.sin(t*.5)*.025;

  }


  if(projector){

    projector.rotation.y=
      t*.08;

  }


  renderer.render(
    scene,
    camera
  );

}


/* =========================================================
   BOOT
   ========================================================= */

initThree();

initHands();

animate();

systemStatus.textContent=
  "ONLINE";

message.textContent=
  "NEURAL CORE ONLINE";

console.log(
  "NEURAL // HOLOGRAPHIC CORE ONLINE"
);

})();
