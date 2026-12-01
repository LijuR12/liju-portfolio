import * as THREE from "https://esm.sh/three@0.169.0";

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const canvas = document.getElementById("bg-3d");
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

function getResponsiveLayout() {
  const w = window.innerWidth;
  if (w < 720) {
    return { camZ: 7.5, baseX: 0, baseY: 0.2, scale: 0.78, scrollShiftX: 0 };
  }
  if (w < 1024) {
    return { camZ: 6.4, baseX: 1.15, baseY: 0, scale: 0.92, scrollShiftX: 2.0 };
  }
  return { camZ: 5.8, baseX: 1.55, baseY: 0, scale: 1.15, scrollShiftX: 3.1 };
}

let layout = getResponsiveLayout();
camera.position.z = layout.camZ;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const group = new THREE.Group();
group.position.set(layout.baseX, layout.baseY, 0);
group.scale.setScalar(layout.scale);
scene.add(group);

const coreGeo = new THREE.DodecahedronGeometry(1.35, 0);
const coreMat = new THREE.MeshStandardMaterial({
  color: 0xf0c441,
  metalness: 0.65,
  roughness: 0.25,
  flatShading: true,
});
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
group.add(coreMesh);

const wireGeo = new THREE.IcosahedronGeometry(1.85, 1);
const wireMat = new THREE.MeshBasicMaterial({
  color: 0xe2e8f0,
  wireframe: true,
  transparent: true,
  opacity: 0.32,
});
const wireMesh = new THREE.Mesh(wireGeo, wireMat);
group.add(wireMesh);

const ring1 = new THREE.Mesh(
  new THREE.TorusGeometry(2.15, 0.025, 16, 100),
  new THREE.MeshStandardMaterial({ color: 0xf0c441, metalness: 0.8, roughness: 0.2 })
);
ring1.rotation.set(1.1, 0.3, 0);
group.add(ring1);

const ring2 = new THREE.Mesh(
  new THREE.TorusGeometry(2.42, 0.018, 16, 100),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6, roughness: 0.25 })
);
ring2.rotation.set(0.4, 1.2, 0.5);
group.add(ring2);

const particleCount = 160;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount * 3; i++) {
  positions[i] = (Math.random() - 0.5) * 14;
}
const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
const particleMat = new THREE.PointsMaterial({
  color: 0xf0c441,
  size: 0.04,
  transparent: true,
  opacity: 0.65,
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

scene.add(new THREE.AmbientLight(0xffffff, 0.75));

const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.8);
keyLight.position.set(4, 5, 6);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x7dd3fc, 1.5);
fillLight.position.set(-5, -2, 4);
scene.add(fillLight);

let mouseX = 0;
let mouseY = 0;
let scrollY = 0;

window.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  }
});

window.addEventListener("scroll", () => {
  scrollY = window.scrollY;
}, { passive: true });

window.addEventListener("resize", () => {
  layout = getResponsiveLayout();
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.position.z = layout.camZ;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  const scrollProgress = Math.min(scrollY / 2000, 1);

  coreMesh.rotation.y = t * 0.35 + mouseX * 0.7;
  coreMesh.rotation.x = t * 0.22 - mouseY * 0.55;

  wireMesh.rotation.y = -t * 0.18;
  wireMesh.rotation.z = t * 0.14;

  ring1.rotation.z = t * 0.4;
  ring2.rotation.x = -t * 0.32;
  particles.rotation.y = t * 0.035;

  const targetX = layout.baseX - scrollProgress * layout.scrollShiftX;
  const targetY = layout.baseY - scrollProgress * 0.5;
  const targetScale = layout.scale * (1 - scrollProgress * 0.1);

  group.position.x += (targetX - group.position.x) * 0.08;
  group.position.y += (targetY - group.position.y) * 0.08;
  group.scale.setScalar(group.scale.x + (targetScale - group.scale.x) * 0.08);
  group.rotation.z = scrollProgress * 0.6;

  renderer.render(scene, camera);
}

animate();

const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)");

document.querySelectorAll(".spotlight-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
});

document.querySelectorAll(".tilt-wrap").forEach((wrap) => {
  wrap.addEventListener("mousemove", (e) => {
    if (!supportsHover.matches) return;
    const rect = wrap.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((y - rect.height / 2) / rect.height) * -10;
    const ry = ((x - rect.width / 2) / rect.width) * 10;
    wrap.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02, 1.02, 1.02)`;
  });

  wrap.addEventListener("mouseleave", () => {
    wrap.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
  });
});