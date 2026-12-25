import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const canvas = document.querySelector("#scene");

let renderer;

try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
  });
} catch (e) {
  document.querySelector("#error").hidden = false;
  throw e;
}

renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setClearColor(0x020916);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

camera.position.set(0, 2.1, 13.8);
camera.lookAt(0, 2.1, 0);

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  const aspect = w / h;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));

  renderer.setSize(w, h);

  camera.aspect = aspect;

  // Kích thước khu vườn Noel
  const sceneWidth = 8.2;
  const sceneHeight = 5.6;

  const fov = THREE.MathUtils.degToRad(camera.fov);

  // Khoảng cách để vừa chiều ngang
  const distanceWidth = sceneWidth / (2 * Math.tan(fov / 2) * aspect);

  // Khoảng cách để vừa chiều cao
  const distanceHeight = sceneHeight / (2 * Math.tan(fov / 2));

  camera.position.set(0, 2.1, Math.max(13.8, distanceWidth, distanceHeight));

  camera.lookAt(0, 2.1, 0);
  camera.updateProjectionMatrix();
}

window.addEventListener("resize", resize);

resize();

addEventListener("resize", resize);
resize();

// ========================================
// 1. TẠO CÂY THÔNG
// ========================================

const tree = new THREE.Group();
scene.add(tree);

// Texture ánh sáng cho các hạt
const texCanvas = document.createElement("canvas");
texCanvas.width = texCanvas.height = 64;

const ctx = texCanvas.getContext("2d");
const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);

gradient.addColorStop(0, "rgba(255,255,255,1)");
gradient.addColorStop(0.18, "rgba(255,255,255,1)");
gradient.addColorStop(0.45, "rgba(255,255,255,0.35)");
gradient.addColorStop(1, "rgba(255,255,255,0)");

ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 64, 64);

const glow = new THREE.CanvasTexture(texCanvas);

const N = 4500;
const pos = new Float32Array(N * 3);
const target = new Float32Array(N * 3);
const start = new Float32Array(N * 3);
const colors = new Float32Array(N * 3);
const phase = [];

const palette = [0x16c98c, 0x4bf5b2, 0x8affcf, 0x16a89a, 0xf5cf65].map(
  (c) => new THREE.Color(c),
);

for (let i = 0; i < N; i++) {
  const u = Math.random();
  const y = 0.25 + u * 3.85;
  const tier = (y - 0.25) / 3.85;
  const a = Math.random() * Math.PI * 2;

  const r =
    (1 - tier) *
    1.75 *
    (0.6 + 0.4 * Math.random()) *
    (0.88 + 0.12 * Math.cos(tier * 30));

  target.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);

  start.set(
    [
      (Math.random() - 0.5) * 9,
      Math.random() * 6 - 1,
      (Math.random() - 0.5) * 5,
    ],
    i * 3,
  );

  const c = palette[Math.floor(Math.random() * palette.length)];

  colors.set([c.r, c.g, c.b], i * 3);
  phase.push(Math.random() * 6.28);
}

const geo = new THREE.BufferGeometry();

geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));

geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

const points = new THREE.Points(
  geo,
  new THREE.PointsMaterial({
    size: 0.085,
    map: glow,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);

points.frustumCulled = false;
tree.add(points);

// ========================================
// 2. ĐÈN TRANG TRÍ
// ========================================

function sprite(color, size, parent, x, y, z) {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glow,
      color,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );

  s.position.set(x, y, z);
  s.scale.set(size, size, 1);
  parent.add(s);

  return s;
}

const ornaments = [];

for (let i = 0; i < 55; i++) {
  const u = 0.07 + Math.random() * 0.83;
  const a = Math.random() * Math.PI * 2;
  const r = (1 - u) * 1.78;

  const x = Math.cos(a) * r;
  const y = 0.25 + u * 3.85;
  const z = Math.sin(a) * r;

  const col = [0xff335c, 0xffcf55, 0x6be9ff][i % 3];

  const s = sprite(col, 0.2, tree, x, y, z);
  ornaments.push(s);
}

// Dây đèn xoắn quanh cây
const spiral = [];

for (let i = 0; i < 270; i++) {
  const u = i / 269;
  const a = u * Math.PI * 10;
  const r = (1 - u) * 1.77;

  spiral.push(Math.cos(a) * r, 0.3 + u * 3.7, Math.sin(a) * r);
}

const sg = new THREE.BufferGeometry();

sg.setAttribute("position", new THREE.Float32BufferAttribute(spiral, 3));

const garland = new THREE.Points(
  sg,
  new THREE.PointsMaterial({
    color: 0xffca62,
    size: 0.11,
    map: glow,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);

tree.add(garland);

// ========================================
// 3. NGÔI SAO TRÊN ĐỈNH
// ========================================

const shape = new THREE.Shape();

for (let i = 0; i < 10; i++) {
  const a = Math.PI / 2 + (i * Math.PI) / 5;
  const r = i % 2 ? 0.14 : 0.33;
  const x = Math.cos(a) * r;
  const y = Math.sin(a) * r;

  if (i === 0) {
    shape.moveTo(x, y);
  } else {
    shape.lineTo(x, y);
  }
}

shape.closePath();

const star = new THREE.Mesh(
  new THREE.ShapeGeometry(shape),
  new THREE.MeshBasicMaterial({
    color: 0xffdc69,
    side: THREE.DoubleSide,
  }),
);

star.position.set(0, 4.3, 0);
scene.add(star);

const halo = sprite(0xffbc45, 1.1, scene, 0, 4.3, -0.1);

// ========================================
// 4. HỘP QUÀ NOEL TƯƠNG TÁC
// ========================================

// TÊN VÀ LỜI CHÚC CỦA 6 NGƯỜI
const giftData = [
  {
    name: "san caclo",
    color: 0xe53935,
    message:
      "noel vui vẻ nhe cu, mặc dù đạo phật nhưng vẫn thích chúc chơi cho vui vậy đó....",
  },
  {
    name: "huyhin thienxa",
    color: 0x2e9b65,
    message:
      "t ko bt chúc mẹ dì thôi thì chúc m giáng sinh vui vẻ, mặc dù đạo phật thì liên quan dì...",
  },
  {
    name: "minchai",
    color: 0x3284db,
    message:
      "chúc bà giáng sinh vui vẻ nha, tui có ghi lời chúc trong kia ròi ă nên h cũng hông bt chúc dì thêm hihi",
  },
  {
    name: "ivy",
    color: 0xec407a,
    message:
      "Giáng sinh vui vẻ nha bà, chúc bà lun lun hạnh phúc, thành công và lun lun xinh đẹp (t cũng hông bt chúc dì nên v đi nha hihi)",
  },
  {
    name: "ktin",
    color: 0xe9a323,
    message:
      "chúc bà noel vui vẻ nha, chúc bà luôn hạnh phúc và thành công trong cuộc sống (hông bt chúc dì hết nên thông cảm nhe ní))",
  },
  {
    name: "txuan",
    color: 0x9254cc,
    message:
      "Giáng sinh vui vẻ nha, chúc m lun lun vui tươi, có thật nhiều năng lượng tích và gặp được thật nhiều may mắn (tết về nhậu nhe thèm lắm ròi nè)",
  },
];

const gifts = new THREE.Group();
scene.add(gifts);

const giftBoxes = [];
const giftTargets = [];

const giftRaycaster = new THREE.Raycaster();
const giftPointer = new THREE.Vector2();

let activeGift = null;
let hoveredGift = null;
let giftPopupTimer = null;

const openedGifts = new Set();

function saveOpenedGifts() {
  try {
    localStorage.setItem(
      "christmas_opened_gifts",
      JSON.stringify([...openedGifts]),
    );
  } catch (error) {
    console.warn("Không lưu được trạng thái quà:", error);
  }
}

// Chất liệu ruy băng vàng
const giftRibbonMat = new THREE.MeshStandardMaterial({
  color: 0xffd879,
  metalness: 0.35,
  roughness: 0.28,
});

// Hàm tạo khối hộp
function giftCube(parent, w, h, d, x, y, z, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

  mesh.position.set(x, y, z);
  parent.add(mesh);

  return mesh;
}

// Tạo nhãn tên phía trên hộp quà
function createGiftLabel(name, parent, height) {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 256;
  labelCanvas.height = 96;

  const c = labelCanvas.getContext("2d");

  c.fillStyle = "rgba(12, 24, 45, 0.85)";
  c.beginPath();
  c.roundRect(8, 8, 240, 80, 35);
  c.fill();

  c.strokeStyle = "#ffdc91";
  c.lineWidth = 3;
  c.stroke();

  c.font = "bold 38px Arial";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#fff1cf";
  c.fillText(name, 128, 48, 220);

  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const label = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    }),
  );

  label.position.set(0, height, 0);
  label.scale.set(0.58, 0.22, 1);

  parent.add(label);

  return label;
}

// Tạo hiệu ứng hạt sáng khi mở quà
function createGiftSparkles(parent) {
  const count = 45;
  const positions = new Float32Array(count * 3);
  const velocities = [];

  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 0.3 + Math.random() * 0.7;

    velocities.push({
      x: Math.cos(a) * speed,
      y: 0.7 + Math.random() * 1.2,
      z: Math.sin(a) * speed,
    });
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xffdc83,
    size: 0.12,
    map: glow,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const particles = new THREE.Points(geometry, material);

  particles.visible = false;
  particles.frustumCulled = false;
  parent.add(particles);

  return { particles, positions, velocities };
}

// Tạo một hộp quà hoàn chỉnh
function createGift(x, z, size, index) {
  const data = giftData[index];
  const h = size * 0.82;

  const group = new THREE.Group();
  group.position.set(x, -0.14, z);
  gifts.add(group);

  const body = new THREE.Group();
  group.add(body);

  const material = new THREE.MeshStandardMaterial({
    color: data.color,
    roughness: 0.35,
    emissive: data.color,
    emissiveIntensity: 0.08,
  });

  // Thân hộp
  giftCube(body, size, h, size, 0, h / 2, 0, material);

  // Ruy băng dọc
  giftCube(
    body,
    size * 0.18,
    h + 0.01,
    size + 0.01,
    0,
    h / 2,
    0,
    giftRibbonMat,
  );

  // Ruy băng ngang
  giftCube(
    body,
    size + 0.01,
    h + 0.01,
    size * 0.18,
    0,
    h / 2,
    0,
    giftRibbonMat,
  );

  // Nắp hộp tách riêng
  const lid = new THREE.Group();
  lid.position.y = h;
  group.add(lid);

  giftCube(lid, size * 1.12, size * 0.16, size * 1.12, 0, 0, 0, material);

  giftCube(lid, size * 0.18, size * 0.17, size * 1.13, 0, 0, 0, giftRibbonMat);

  giftCube(lid, size * 1.13, size * 0.17, size * 0.18, 0, 0, 0, giftRibbonMat);

  // Hai vòng nơ trên nắp
  for (const side of [-1, 1]) {
    const bow = new THREE.Mesh(
      new THREE.TorusGeometry(size * 0.18, size * 0.045, 8, 24),
      giftRibbonMat,
    );

    bow.position.set(side * size * 0.15, size * 0.2, 0);

    bow.rotation.z = side * 0.35;
    lid.add(bow);
  }

  // Nút thắt nơ
  const knot = new THREE.Mesh(
    new THREE.SphereGeometry(size * 0.09, 12, 10),
    giftRibbonMat,
  );

  knot.position.set(0, size * 0.14, 0);
  lid.add(knot);

  // Nhãn tên người nhận
  const label = createGiftLabel(data.name, group, h + size * 0.65);

  // Ánh sáng phía trên hộp
  const light = sprite(0xffd779, size * 1.4, group, 0, h, 0);

  light.material.opacity = 0;

  const sparkle = createGiftSparkles(group);

  // Đăng ký các khối có thể bấm
  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.giftIndex = index;
      giftTargets.push(obj);
    }
  });

  giftBoxes.push({
    group,
    body,
    lid,
    label,
    light,
    sparkle,
    material,
    size,
    h,
    index,
    opened: false,
    openTime: 0,
  });
}

// ========================================
// VỊ TRÍ 6 HỘP QUÀ
// ========================================

// Bên trái cây thông
createGift(-1.08, 1.0, 0.48, 0); // An
createGift(-0.55, 1.35, 0.43, 1); // Minh
createGift(-0.15, 0.85, 0.48, 2); // Linh

// Bên phải cây thông
createGift(0.35, 1.35, 0.45, 3); // Huy
createGift(0.85, 0.9, 0.5, 4); // Vy
createGift(1.25, 1.3, 0.4, 5); // Trang

// ========================================
// BẢNG LỜI CHÚC
// ========================================

const giftPopup = document.createElement("div");
giftPopup.id = "gift-popup";

giftPopup.innerHTML = `
    <div class="gift-card" role="dialog"
         aria-modal="true" aria-labelledby="gift-name">

        <div class="gift-icon">🎁</div>

        <div class="gift-subtitle">
            ✦ CHRISTMAS GIFT ✦
        </div>

        <h2 id="gift-name"></h2>

        <div class="gift-divider"></div>

        <p id="gift-message"></p>

        <div class="gift-footer">
            Merry Christmas 🎄
        </div>

        <button id="close-gift" type="button">
            Đóng lời chúc ✨
        </button>
    </div>
`;

document.body.appendChild(giftPopup);

// CSS riêng cho bảng lời chúc
const giftStyle = document.createElement("style");

giftStyle.textContent = `
    #gift-popup {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 18px;
        box-sizing: border-box;
        background: rgba(0, 5, 18, 0.65);
        backdrop-filter: blur(5px);
        font-family: Arial, sans-serif;
    }

    #gift-popup.visible {
        display: flex;
    }

    .gift-card {
        width: min(100%, 390px);
        box-sizing: border-box;
        padding: 32px 24px;
        text-align: center;
        color: white;
        border: 1px solid #e9bd70;
        border-radius: 25px;
        background: linear-gradient(145deg, #182947, #0b1429);
        box-shadow:
            0 0 25px rgba(255, 211, 120, 0.25),
            0 15px 55px rgba(0, 0, 0, 0.5);
        animation: giftAppear 0.45s ease-out;
    }

    .gift-icon {
        font-size: 58px;
        animation: giftFloat 1.8s ease-in-out infinite;
    }

    .gift-subtitle {
        color: #ffd88e;
        letter-spacing: 3px;
        font-size: 12px;
        margin-top: 14px;
    }

    #gift-name {
        color: #ffdc96;
        font-size: 28px;
        margin: 18px 0 12px;
    }

    .gift-divider {
        width: 65%;
        height: 1px;
        margin: 0 auto;
        background: linear-gradient(
            to right, transparent, #e9bd70, transparent
        );
    }

    #gift-message {
        font-size: 17px;
        line-height: 1.7;
        color: #fff7e8;
        margin: 20px 0;
    }

    .gift-footer {
        color: #ffcf78;
        font-size: 14px;
        font-style: italic;
    }

    #close-gift {
        margin-top: 20px;
        padding: 12px 22px;
        border: 1px solid #ffdc96;
        border-radius: 30px;
        background: rgba(255, 220, 150, 0.1);
        color: #ffdc96;
        font-size: 15px;
        cursor: pointer;
    }

    #close-gift:hover {
        background: #ffdc96;
        color: #182947;
    }

    @keyframes giftAppear {
        from {
            opacity: 0;
            transform: scale(0.8) translateY(20px);
        }
        to {
            opacity: 1;
            transform: scale(1) translateY(0);
        }
    }

    @keyframes giftFloat {
        50% {
            transform: translateY(-8px);
        }
    }
`;

document.head.appendChild(giftStyle);

// Hiển thị lời chúc tương ứng
function showGiftMessage(index) {
  const data = giftData[index];

  document.querySelector("#gift-name").textContent = `Gửi ${data.name} ❤️`;

  document.querySelector("#gift-message").textContent = data.message;

  giftPopup.classList.add("visible");
}

function closeGiftPopup() {
  giftPopup.classList.remove("visible");
}

document.querySelector("#close-gift").onclick = closeGiftPopup;

giftPopup.addEventListener("click", (event) => {
  if (event.target === giftPopup) {
    closeGiftPopup();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeGiftPopup();
  }
});

// ========================================
// XỬ LÝ CHUỘT VÀ CHẠM ĐIỆN THOẠI
// ========================================

function findGiftAt(event) {
  if (!gifts.visible) return null;

  const rect = canvas.getBoundingClientRect();

  giftPointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;

  giftPointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  giftRaycaster.setFromCamera(giftPointer, camera);

  const hits = giftRaycaster.intersectObjects(giftTargets, false);

  if (!hits.length) return null;

  const gift = giftBoxes[hits[0].object.userData.giftIndex];

  return gift && !gift.opened ? gift : null;
}

canvas.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;

  const gift = findGiftAt(event);

  hoveredGift = gift;
  canvas.style.cursor = gift ? "pointer" : "default";
});

canvas.addEventListener("pointerleave", () => {
  hoveredGift = null;
  canvas.style.cursor = "default";
});

canvas.addEventListener("click", (event) => {
  if (giftPopup.classList.contains("visible")) return;
  if (activeGift !== null) return;

  const gift = findGiftAt(event);

  // Không bấm được hộp đã mở
  if (!gift || gift.opened || openedGifts.has(gift.index)) {
    return;
  }

  activeGift = gift.index;

  gift.opened = true;
  gift.openTime = performance.now();

  gift.label.visible = false;

  // Ghi nhớ ngay khi mở hộp
  openedGifts.add(gift.index);

  hoveredGift = null;
  canvas.style.cursor = "default";

  giftPopupTimer = setTimeout(() => {
    showGiftMessage(gift.index);

    activeGift = null;
    giftPopupTimer = null;
  }, 950);
});

// ========================================
// HIỆU ỨNG MỞ HỘP QUÀ
// ========================================

function updateGiftAnimation(t) {
  const now = performance.now();

  giftBoxes.forEach((gift, i) => {
    // Hộp chưa mở: nhấp nhô nhẹ
    if (!gift.opened) {
      const float = Math.sin(t * 1.8 + i) * 0.025;

      gift.group.position.y = -0.14 + float;

      gift.group.rotation.z = Math.sin(t * 1.4 + i) * 0.025;

      const isHover = hoveredGift === gift;

      gift.material.emissiveIntensity = isHover ? 0.45 : 0.08;

      gift.light.material.opacity = isHover ? 0.35 : 0;

      gift.label.position.y =
        gift.h + gift.size * 0.65 + Math.sin(t * 2 + i) * 0.025;

      return;
    }

    const elapsedGift = (now - gift.openTime) / 1000;

    // 0 - 0.35 giây: rung hộp
    if (elapsedGift < 0.35) {
      gift.group.rotation.z = Math.sin(elapsedGift * 65) * 0.11;
    } else {
      gift.group.rotation.z = 0;
    }

    // 0.35 - 0.85 giây: bật nắp
    const p = smooth((elapsedGift - 0.35) / 0.5);

    gift.lid.position.y = gift.h + p * gift.size * 1.15;

    gift.lid.position.x = p * gift.size * 0.65;

    gift.lid.rotation.z = -p * 0.7;
    gift.lid.rotation.x = p * 0.25;

    // Ánh sáng phát ra từ trong hộp
    gift.light.material.opacity = p * (0.65 + 0.15 * Math.sin(t * 5));

    gift.material.emissiveIntensity = 0.2;

    // Hạt sáng bay lên
    const burstTime = elapsedGift - 0.35;
    const sparkle = gift.sparkle;

    if (burstTime >= 0 && burstTime < 2.2) {
      sparkle.particles.visible = true;

      for (let j = 0; j < sparkle.velocities.length; j++) {
        const v = sparkle.velocities[j];
        const k = j * 3;

        sparkle.positions[k] = v.x * burstTime * 0.7;

        sparkle.positions[k + 1] =
          gift.h + v.y * burstTime - 0.22 * burstTime * burstTime;

        sparkle.positions[k + 2] = v.z * burstTime * 0.7;
      }

      sparkle.particles.geometry.attributes.position.needsUpdate = true;

      sparkle.particles.material.opacity = 1 - burstTime / 2.2;
    } else {
      sparkle.particles.visible = false;
    }
  });
}

// ========================================
// ĐẶT LẠI QUÀ KHI REPLAY
// ========================================

function resetGifts() {
  clearTimeout(giftPopupTimer);

  giftPopupTimer = null;
  activeGift = null;
  hoveredGift = null;

  closeGiftPopup();
  canvas.style.cursor = "default";

  // Xóa trạng thái đã mở của cả 6 hộp
  openedGifts.clear();

  giftBoxes.forEach((gift) => {
    gift.opened = false;
    gift.openTime = 0;

    gift.group.position.y = -0.14;
    gift.group.rotation.set(0, 0, 0);

    // Khôi phục nắp hộp và nơ
    gift.lid.position.set(0, gift.h, 0);
    gift.lid.rotation.set(0, 0, 0);
    gift.lid.scale.setScalar(1);
    gift.lid.visible = true;

    // Hiện lại tên người nhận
    gift.label.visible = true;

    // Đặt lại ánh sáng và hạt sáng
    gift.light.material.opacity = 0;
    gift.material.emissiveIntensity = 0.08;
    gift.sparkle.particles.visible = false;
  });
}

resetGifts();

// ========================================
// 5. TUYẾT RƠI
// ========================================

const snowN = 320;
const snowPos = new Float32Array(snowN * 3);
const snowSpeed = [];

for (let i = 0; i < snowN; i++) {
  snowPos.set(
    [(Math.random() - 0.5) * 12, Math.random() * 8 - 2, Math.random() * 4 - 2],
    i * 3,
  );

  snowSpeed.push(0.25 + Math.random() * 0.65);
}

const snowGeo = new THREE.BufferGeometry();

snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));

const snow = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    color: 0xd3edff,
    size: 0.055,
    map: glow,
    transparent: true,
    depthWrite: false,
  }),
);

snow.frustumCulled = false;
scene.add(snow);

// ========================================
// 6. VẬT LIỆU VÀ ÁNH SÁNG
// ========================================

const friends = new THREE.Group();
scene.add(friends);

const mat = (color) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.78,
  });

const white = mat(0xfff4e8);
const pink = mat(0xf3a5b4);
const red = mat(0xd82b46);
const dark = mat(0x211b2a);
const gold = mat(0xffc85e);
const orange = mat(0xf58a39);
const teal = mat(0x258e88);

scene.add(new THREE.AmbientLight(0xd3e9ff, 1.8));

const key = new THREE.DirectionalLight(0xffe0ae, 2.3);
key.position.set(-3, 6, 5);
scene.add(key);

const rim = new THREE.DirectionalLight(0x76caff, 1.4);
rim.position.set(3, 3, -3);
scene.add(rim);

const sphere = new THREE.SphereGeometry(1, 20, 16);

function ball(parent, material, x, y, z, sx, sy = sx, sz = sx) {
  const o = new THREE.Mesh(sphere, material);

  o.position.set(x, y, z);
  o.scale.set(sx, sy, sz);
  parent.add(o);

  return o;
}

function cone(parent, material, x, y, z, top, bottom, h) {
  const o = new THREE.Mesh(
    new THREE.CylinderGeometry(top, bottom, h, 20),
    material,
  );

  o.position.set(x, y, z);
  parent.add(o);

  return o;
}

// ========================================
// 7. HAI CHÚ THỎ NOEL
// ========================================

function bunny(x, z, flip) {
  const b = new THREE.Group();

  friends.add(b);
  b.position.set(x, -0.14, z);
  b.scale.setScalar(0.83);

  // Thân, chân, đầu và đuôi
  ball(b, white, 0, 0.29, 0, 0.31, 0.36, 0.25);
  ball(b, white, -0.19, 0.08, 0.15, 0.16, 0.1, 0.2);
  ball(b, white, 0.19, 0.08, 0.15, 0.16, 0.1, 0.2);
  ball(b, white, 0, 0.64, 0.05, 0.33, 0.29, 0.27);
  ball(b, white, 0.28, 0.25, -0.16, 0.15);

  const ears = [];

  // Tai thỏ
  for (const side of [-1, 1]) {
    const e = new THREE.Group();

    b.add(e);
    e.position.set(side * 0.15, 0.83, 0);
    e.rotation.z = -side * 0.16;

    ball(e, white, 0, 0.23, 0, 0.105, 0.31, 0.095);
    ball(e, pink, 0, 0.24, 0.077, 0.056, 0.21, 0.027);

    ears.push(e);
  }

  // Mắt và má hồng
  const eyes = [];

  for (const side of [-1, 1]) {
    eyes.push(ball(b, dark, side * 0.13, 0.67, 0.287, 0.043, 0.055, 0.027));

    ball(b, pink, side * 0.22, 0.57, 0.25, 0.075, 0.035, 0.023);
  }

  ball(b, pink, 0, 0.59, 0.32, 0.047, 0.035, 0.035);

  // Khăn quàng đỏ
  cone(b, red, 0, 0.43, 0.02, 0.28, 0.28, 0.12);

  const scarfTail = ball(b, red, 0.2, 0.31, 0.22, 0.09, 0.2, 0.045);

  scarfTail.rotation.z = 0.25;

  // Mũ Noel
  cone(b, white, 0, 0.85, 0.03, 0.26, 0.26, 0.09);

  const hat = cone(b, red, 0.025, 1.02, 0.02, 0.025, 0.23, 0.32);

  hat.rotation.z = -0.22;

  ball(b, white, 0.07, 1.19, 0.02, 0.085);

  b.rotation.y = flip * 0.12;

  return { b, ears, eyes, x };
}

const bunnies = [bunny(-2.25, 0.65, -1), bunny(2.25, 0.65, 1)];

// ========================================
// 8. NGƯỜI TUYẾT
// ========================================

const snowman = new THREE.Group();

friends.add(snowman);
snowman.position.set(1.48, -0.14, 0.15);
snowman.scale.setScalar(0.72);

ball(snowman, white, 0, 0.3, 0, 0.35, 0.36, 0.32);
ball(snowman, white, 0, 0.78, 0, 0.26, 0.26, 0.24);

for (const x of [-0.1, 0.1]) {
  ball(snowman, dark, x, 0.83, 0.215, 0.036);
}

// Mũi cà rốt
const nose = cone(snowman, orange, 0, 0.76, 0.29, 0, 0.065, 0.23);

nose.rotation.x = Math.PI / 2;

for (const y of [0.28, 0.43]) {
  ball(snowman, dark, 0, y, 0.31, 0.035);
}

// Khăn và mũ
cone(snowman, teal, 0, 0.58, 0, 0.25, 0.25, 0.11);
ball(snowman, teal, 0.17, 0.46, 0.21, 0.08, 0.17, 0.045);

cone(snowman, dark, 0, 1.0, 0, 0.3, 0.3, 0.06);
cone(snowman, dark, 0, 1.15, 0, 0.2, 0.2, 0.27);
cone(snowman, red, 0, 1.05, 0, 0.21, 0.21, 0.07);

// ========================================
// 9. NỀN TUYẾT VÀ ĐÈN DƯỚI GỐC
// ========================================

const snowGround = mat(0xb9dce6);

ball(friends, snowGround, 0, -0.27, 0.15, 3.25, 0.13, 0.9);

for (let i = 0; i < 14; i++) {
  const x = -3.0 + (i * 6) / 13;
  const z = 0.75 + 0.14 * Math.cos(i * 1.7);

  ball(friends, gold, x, -0.1, z, 0.045);
  sprite(0xffc65d, 0.22, friends, x, -0.08, z);
}

// ========================================
// 10. CHUYỂN ĐỘNG NHÂN VẬT
// ========================================

function smooth(x) {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
}

function updateFriends(t) {
  const p = smooth((t - 3.4) / 1.1);

  friends.visible = p > 0;
  friends.scale.setScalar(Math.max(0.001, p));

  bunnies.forEach(({ b, ears, eyes }, i) => {
    const wave = t * 2.3 + i * 1.8;

    // Nhún nhảy nhẹ
    b.position.y = -0.14 + 0.055 * Math.max(0, Math.sin(wave));

    b.rotation.z = 0.035 * Math.sin(wave);

    // Lắc tai
    ears.forEach((e, j) => {
      e.rotation.z = (j ? -0.16 : 0.16) + 0.1 * Math.sin(wave + j);
    });

    // Chớp mắt
    const blink = Math.pow(Math.max(0, Math.cos(t * 1.7 + i * 2)), 80);

    eyes.forEach((e) => {
      e.scale.y = 0.055 * (1 - 0.9 * blink);
    });
  });

  snowman.rotation.y = 0.1 * Math.sin(t * 0.8);
}

// ========================================
// 11. VÒNG LẶP ANIMATION
// ========================================

// ========================================
// KHU VƯỜN NOEL
// ========================================

const garden = new THREE.Group();
scene.add(garden);

const fireflies = [];
const snowCrystals = [];

const pineMat = mat(0x175c50);
const pineLight = mat(0x248878);
const snowMat = mat(0xe1f2ff);

// Cây thông nhỏ phủ tuyết
function miniPine(x, z, scale) {
  const g = new THREE.Group();
  garden.add(g);

  g.position.set(x, -0.18, z);
  g.scale.setScalar(scale);

  cone(g, mat(0x78503a), 0, 0.12, 0, 0.1, 0.12, 0.3);

  for (let i = 0; i < 4; i++) {
    const y = 0.38 + i * 0.32;
    const r = 0.63 - i * 0.12;

    cone(g, i % 2 ? pineLight : pineMat, 0, y, 0, 0.015, r, 0.65);

    // Lớp tuyết trên từng tầng lá
    cone(g, snowMat, 0, y + 0.18, 0, 0.008, r * 0.56, 0.31);
  }

  // Những đèn nhỏ trên cây
  for (let i = 0; i < 12; i++) {
    const u = i / 12;
    const a = i * 2.4;
    const r = 0.53 * (1 - u);

    sprite(0xffce68, 0.17, g, Math.cos(a) * r, 0.35 + u * 1.1, Math.sin(a) * r);
  }
}

miniPine(-3.15, -0.65, 0.85);
miniPine(3.15, -0.65, 0.85);

// Các ụ tuyết quanh gốc
for (let i = 0; i < 12; i++) {
  const x = -3.1 + (i * 6.2) / 11;

  ball(
    garden,
    snowMat,
    x,
    -0.22,
    -0.12,
    0.42,
    0.13 + Math.random() * 0.09,
    0.42,
  );
}

// Đèn lồng Noel
function lantern(x, z) {
  const g = new THREE.Group();
  garden.add(g);
  g.position.set(x, -0.1, z);

  const metal = mat(0x6f442a);

  cone(g, metal, 0, 0.04, 0, 0.2, 0.2, 0.08);
  cone(g, gold, 0, 0.47, 0, 0.06, 0.23, 0.15);

  const flame = ball(
    g,
    new THREE.MeshBasicMaterial({ color: 0xffda82 }),
    0,
    0.25,
    0,
    0.1,
    0.17,
    0.1,
  );

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;

    cone(
      g,
      metal,
      Math.cos(a) * 0.15,
      0.25,
      Math.sin(a) * 0.15,
      0.018,
      0.018,
      0.4,
    );
  }

  const light = sprite(0xffb94d, 0.85, g, 0, 0.27, 0);
  return light;
}

const lanterns = [lantern(-1.55, 1.05), lantern(1.55, 1.05)];

// Đom đóm vàng bay quanh cây
for (let i = 0; i < 45; i++) {
  const a = Math.random() * Math.PI * 2;
  const r = 1.8 + Math.random() * 1.8;

  const x = Math.cos(a) * r;
  const y = 0.2 + Math.random() * 2.7;
  const z = Math.sin(a) * r * 0.4;

  const s = sprite(0xffda83, 0.08, garden, x, y, z);

  fireflies.push({
    s,
    x,
    y,
    z,
    phase: Math.random() * 6.28,
  });
}

// Bông tuyết lớn ở hai bên
for (let i = 0; i < 14; i++) {
  const g = new THREE.Group();
  garden.add(g);

  const side = i % 2 ? -1 : 1;
  g.position.set(
    side * (1.5 + Math.random() * 3.5),
    -0.25 + Math.random() * 5.65,
    -2 + Math.random() * 3,
  );

  const lineMat = new THREE.LineBasicMaterial({
    color: 0x9edfff,
    transparent: true,
    opacity: 0.65,
  });

  const verts = [];

  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const r = 0.15;

    verts.push(0, 0, 0, dx * r, dy * r, 0);

    for (const side of [-1, 1]) {
      const b = a + (side * Math.PI) / 4;
      verts.push(
        dx * r * 0.6,
        dy * r * 0.6,
        0,
        dx * r * 0.6 + Math.cos(b) * 0.055,
        dy * r * 0.6 + Math.sin(b) * 0.055,
        0,
      );
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));

  g.add(new THREE.LineSegments(geometry, lineMat.clone()));

  snowCrystals.push({
    g,
    x: g.position.x,
    y: g.position.y,
    phase: Math.random() * Math.PI * 2,
    speed: 0.2 + Math.random() * 0.35,
    drift: 0.12 + Math.random() * 0.2,
    depth: 0.7 + Math.random() * 0.6,
  });
}

function updateGarden(t) {
  garden.visible = t > 2.5;
  garden.scale.setScalar(Math.max(0.001, smooth((t - 2.5) / 1.5)));

  fireflies.forEach(({ s, x, y, z, phase }) => {
    s.position.set(
      x + Math.sin(t * 0.7 + phase) * 0.18,
      y + Math.sin(t * 1.1 + phase) * 0.22,
      z,
    );

    const p = 0.5 + 0.5 * Math.sin(t * 2 + phase);
    s.scale.setScalar(0.035 + p * 0.075);
    s.material.opacity = 0.3 + p * 0.7;
  });

  snowCrystals.forEach(({ g, x, y, phase, speed, drift, depth }) => {
    const top = 5.4;
    const bottom = -0.25;
    const height = top - bottom;

    // Rơi liên tục, quay lại phía trên khi chạm đất
    const distance = (((top - y + t * speed) % height) + height) % height;

    const fallY = top - distance;

    // Gió nhẹ, chuyển động uốn lượn
    const wind =
      Math.sin(t * 0.65 + phase) * drift + Math.sin(t * 0.25 + phase) * 0.12;

    g.position.set(x + wind, fallY, g.position.z);

    // Xoay tự nhiên khi rơi
    g.rotation.z = phase + t * (0.12 + speed * 0.3);
    g.rotation.y = Math.sin(t * 0.7 + phase) * 0.25;

    // Mờ dần khi xuất hiện và khi chạm đất
    const fadeIn = smooth((top - fallY) / 0.45);
    const fadeOut = smooth((fallY - bottom) / 0.55);
    const opacity = 0.65 * fadeIn * fadeOut;

    g.children.forEach((child) => {
      if (child.material) {
        child.material.opacity = opacity;
      }
    });

    g.scale.setScalar(depth);
  });

  lanterns.forEach((s, i) => {
    s.material.opacity = 0.65 + 0.2 * Math.sin(t * 2 + i);
  });
}

const clock = new THREE.Clock();
let elapsed = 0;

document.querySelector("#replay").onclick = () => {
  elapsed = 0;
  resetGifts();
};

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  const t = elapsed;

  // Hạt sáng bay về tạo thành cây thông
  for (let i = 0; i < N; i++) {
    const p = smooth((t - 0.25 - phase[i] * 0.08) / 3.8);

    const k = i * 3;

    pos[k] = start[k] + (target[k] - start[k]) * p;
    pos[k + 1] = start[k + 1] + (target[k + 1] - start[k + 1]) * p;
    pos[k + 2] = start[k + 2] + (target[k + 2] - start[k + 2]) * p;
  }

  geo.attributes.position.needsUpdate = true;
  points.material.opacity = smooth(t / 1.2);

  // Cây thông xoay nhẹ
  tree.rotation.y = Math.sin(t * 0.38) * 0.22;

  updateFriends(t);
  updateGarden(t);
  updateGiftAnimation(t);

  // Đèn nhấp nháy
  const show = smooth((t - 2.8) / 1.4);

  garland.material.opacity = show;

  ornaments.forEach((s, i) => {
    s.material.opacity = show * (0.7 + 0.3 * Math.sin(t * 2 + i));
  });

  star.visible = halo.visible = t > 3.5;
  halo.material.opacity = 0.7 + 0.2 * Math.sin(t * 2);
  gifts.visible = t > 3.2;

  // Tuyết rơi
  for (let i = 0; i < snowN; i++) {
    const k = i * 3;

    snowPos[k + 1] -= snowSpeed[i] * dt;
    snowPos[k] += Math.sin(t + i) * dt * 0.1;

    if (snowPos[k + 1] < -2) {
      snowPos[k + 1] = 6;
    }
  }

  snowGeo.attributes.position.needsUpdate = true;

  renderer.render(scene, camera);
}

animate();
