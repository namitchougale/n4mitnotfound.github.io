(() => {
  "use strict";

  const host = document.getElementById("avatar");
  if (!host) return;
  const skinURL = new URL("./skin.png", document.currentScript.src).href;
  const style = document.createElement("style");
  style.textContent = `
    #avatar { position: relative; }
    #avatar .player-origin, #avatar .player-turn, #avatar .player-part, #avatar .player-box {
      position: absolute; width: 0; height: 0; transform-style: preserve-3d;
    }
    #avatar .player-origin { left: 50%; top: 50%; transform: scale(var(--skin-scale, 1)) rotateX(-7deg); }
    #avatar .player-turn { animation: namit-turn 24s linear infinite; transform: rotateY(-19deg); }
    #avatar .player-face { position: absolute; backface-visibility: hidden; image-rendering: pixelated;
      background-image: var(--player-skin); background-repeat: no-repeat; }
    @keyframes namit-turn { from { transform: rotateY(-19deg); } to { transform: rotateY(341deg); } }
    body.paused #avatar .player-turn { animation-play-state: paused; }
    .player-swing { position:absolute; width:0; height:0; transform-style:preserve-3d; transform-origin:0 -48px; animation:stride 1.7s ease-in-out infinite alternate; }
    .player-swing.reverse { animation-direction:alternate-reverse; }
    @keyframes stride { from {transform:rotateX(-23deg)} to {transform:rotateX(23deg)} }
    body.paused .player-swing { animation-play-state:paused; }
    @media (prefers-reduced-motion:reduce){ .player-swing {animation:none} }
    @media (prefers-reduced-motion: reduce) { #avatar .player-turn { animation: none; } }
  `;
  document.head.append(style);
  host.style.setProperty("--player-skin", 'url("' + skinURL + '")');
  host.setAttribute("role", "img");
  host.setAttribute("aria-label", "Namit’s Minecraft player wearing his purple and red skin");

  const unit = 8;
  const px = value => (value * unit) + "px";
  const node = (parent, name) => {
    const item = document.createElement("div");
    item.className = "player-" + name;
    parent.append(item);
    return item;
  };
  const origin = node(host, "origin");
  const turn = node(origin, "turn");

  function cuboid(part, width, height, depth, u, v, inflation) {
    const box = node(part, "box");
    box.style.transform = 'scale3d(' + [
      (width + inflation * 2) / width,
      (height + inflation * 2) / height,
      (depth + inflation * 2) / depth
    ].join(",") + ')';
    // Vanilla 64 x 64 texture layout. Origins below are in skin pixels.
    const faces = [
      [width, height, u + depth, v + depth, 'rotateY(0deg)', depth / 2, 1],
      [width, height, u + depth * 2 + width, v + depth, 'rotateY(180deg)', depth / 2, .83],
      [depth, height, u, v + depth, 'rotateY(-90deg)', width / 2, .88],
      [depth, height, u + depth + width, v + depth, 'rotateY(90deg)', width / 2, .77],
      [width, depth, u + depth, v, 'rotateX(90deg)', height / 2, 1.05],
      [width, depth, u + depth + width, v, 'rotateX(-90deg)', height / 2, .72]
    ];
    for (const [w, h, x, y, rotate, distance, brightness] of faces) {
      const face = node(box, "face");
      Object.assign(face.style, {
        width: px(w), height: px(h), left: px(-w / 2), top: px(-h / 2),
        backgroundSize: px(64) + " " + px(64),
        backgroundPosition: px(-x) + " " + px(-y),
        transform: rotate + ' translateZ(' + px(distance) + ')',
        filter: 'brightness(' + brightness + ')'
      });
    }
  }
  function part(x, y, z, dimensions, base, overlay, pose = "", inflation = .25) {
    const limb = node(turn, "part");
    limb.style.transform = 'translate3d(' + [x, y, z].map(px).join(",") + ') ' + pose;
    const joint = y === 10 || Math.abs(x)>5 ? node(limb, "swing") : limb;
    if ((y === 10 && x < 0) || (y === -2 && x > 5)) joint.classList.add("reverse");
    cuboid(joint, ...dimensions, ...base, 0);
    cuboid(joint, ...dimensions, ...overlay, inflation);
  }
  // The transparent arm margins in the uploaded texture identify the slim rig.
  part(0, -12, 0, [8, 8, 8], [0, 0], [32, 0], "rotateY(5deg)", .5);
  part(0, -2, 0, [8, 12, 4], [16, 16], [16, 32]);
  part(-5.85, -2, .18, [3, 12, 4], [40, 16], [40, 32], "rotateZ(4deg) rotateX(-4deg)");
  part(5.85, -2, -.18, [3, 12, 4], [32, 48], [48, 48], "rotateZ(-4deg) rotateX(4deg)");
  part(-2.1, 10, -.2, [4, 12, 4], [0, 16], [0, 32], "rotateX(3deg)");
  part(2.1, 10, .2, [4, 12, 4], [16, 48], [0, 48], "rotateX(-3deg)");

  function resize() {
    origin.style.setProperty("--skin-scale", String(Math.min(
      host.clientWidth / (unit * 17.5), host.clientHeight / (unit * 34)
    )));
  }
  new ResizeObserver(resize).observe(host);
  resize();
})();
