const input = document.getElementById('name');
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

// Turn text into a repeatable number (FNV-1a hash)
function hash(text) {
  let h = 2166136261;
  for (const ch of text.trim().toLowerCase()) {
    h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  }
  return h >>> 0;
}

// Seeded random generator, so a name always gives the same plant
function random(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function flower(x, y, size, petals, hue) {
  ctx.fillStyle = `hsl(${hue} 80% 72%)`;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * size, y + Math.sin(a) * size, size, size / 2, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd45c';
  ctx.beginPath();
  ctx.arc(x, y, size / 2, 0, Math.PI * 2);
  ctx.fill();
}

function branch(x, y, angle, length, depth, plant) {
  const x2 = x + Math.cos(angle) * length;
  const y2 = y + Math.sin(angle) * length;
  ctx.strokeStyle = '#9fd8b5';
  ctx.lineWidth = depth * 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  if (depth === 1) return flower(x2, y2, plant.size, plant.petals, plant.hue);
  for (const side of [-1, 1]) {
    const turn = side * plant.spread + (plant.rand() - 0.5) * 0.4;
    branch(x2, y2, angle + turn, length * (0.68 + plant.rand() * 0.15), depth - 1, plant);
  }
}

function grow() {
  const rand = random(hash(input.value));
  const plant = {
    rand,
    hue: Math.floor(rand() * 360),
    petals: 4 + Math.floor(rand() * 5),
    size: 8 + rand() * 8,
    spread: 0.3 + rand() * 0.4,
  };
  ctx.fillStyle = '#14233c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (input.value.trim()) branch(480, 960, -Math.PI / 2, 250, 6, plant);
}

document.getElementById('save').onclick = () => {
  const link = document.createElement('a');
  link.download = 'my-plant.png';
  link.href = canvas.toDataURL();
  link.click();
};
input.addEventListener('input', grow);
grow();
