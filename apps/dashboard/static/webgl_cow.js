/* Simulador 3D WebGL2 da vaca Nelore articulada para os 7 comportamentos bovinos. */

export const BEHAVIOR_PROFILES = {
  'Andando': {
    desc: 'Deslocamento contínuo pelo piquete com marcha quadrúpede coordenada, leve balanço de cabeça e velocidade GPS elevada.',
    odba: [0.58, 0.82],
    pitch: [0.44, 0.54],
    gyro: [0.40, 0.65],
    speed: [0.68, 0.92],
    odbaLabel: 'Alto (650–980 mg)',
    pitchLabel: 'Neutro (+5° a +15°)',
    gyroLabel: 'Moderado (oscilação de passo)',
    speedLabel: '0,8 – 1,4 m/s'
  },
  'Comendo/Procurando': {
    desc: 'Pescoço inclinado para baixo próximo ao capim, varredura lateral de busca e movimentos contínuos de apreensão e mastigação.',
    odba: [0.42, 0.64],
    pitch: [0.12, 0.24],
    gyro: [0.55, 0.80],
    speed: [0.18, 0.34],
    odbaLabel: 'Médio (420–680 mg)',
    pitchLabel: 'Inclinado p/ baixo (-35° a -20°)',
    gyroLabel: 'Alto (bocado + busca)',
    speedLabel: '0,1 – 0,4 m/s'
  },
  'Bebendo água': {
    desc: 'Aproximação ao cocho com extensão do pescoço para baixo sobre a lâmina de água e movimentos rítmicos suaves de sucção.',
    odba: [0.22, 0.35],
    pitch: [0.18, 0.26],
    gyro: [0.25, 0.42],
    speed: [0.02, 0.08],
    odbaLabel: 'Baixo-Médio (210–340 mg)',
    pitchLabel: 'Baixo fixo (-30°)',
    gyroLabel: 'Suave (sucção)',
    speedLabel: '0,0 – 0,1 m/s'
  },
  'Deitado (parado)': {
    desc: 'Animal em decúbito esternal no pasto, membros dobrados sob o corpo, baixa energia dinâmica e respiração calma.',
    odba: [0.04, 0.10],
    pitch: [0.52, 0.58],
    gyro: [0.04, 0.12],
    speed: [0.00, 0.03],
    odbaLabel: 'Muito baixo (< 120 mg)',
    pitchLabel: 'Estável (+10°)',
    gyroLabel: 'Mínimo (repouso)',
    speedLabel: '0,0 m/s'
  },
  'Ruminando (Deitado)': {
    desc: 'Vaca deitada em repouso realizando ciclos regulares de mastigação lateral (~50–60 ciclos/min) com baixa aceleração corporal.',
    odba: [0.12, 0.22],
    pitch: [0.50, 0.58],
    gyro: [0.45, 0.72],
    speed: [0.00, 0.03],
    odbaLabel: 'Baixo (120–240 mg)',
    pitchLabel: 'Estável (+8° a +14°)',
    gyroLabel: 'Rítmico (mastigação)',
    speedLabel: '0,0 m/s'
  },
  'Em pé (parado)': {
    desc: 'Postura estática em estação de alerta, com mínima movimentação de membros e ocasionais abanos de orelha ou cauda.',
    odba: [0.08, 0.16],
    pitch: [0.58, 0.66],
    gyro: [0.08, 0.18],
    speed: [0.00, 0.04],
    odbaLabel: 'Baixo (90–180 mg)',
    pitchLabel: 'Elevado (+15° a +22°)',
    gyroLabel: 'Mínimo (estático)',
    speedLabel: '0,0 m/s'
  },
  'Ruminando (Em pé)': {
    desc: 'Animal em estação realizando ruminação contínua com abertura e deslocamento lateral cíclico da mandíbula.',
    odba: [0.16, 0.26],
    pitch: [0.56, 0.64],
    gyro: [0.48, 0.75],
    speed: [0.00, 0.04],
    odbaLabel: 'Baixo-Médio (160–270 mg)',
    pitchLabel: 'Elevado (+14° a +20°)',
    gyroLabel: 'Rítmico (mastigação)',
    speedLabel: '0,0 m/s'
  }
};

const VS_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;

uniform mat4 uProj;
uniform mat4 uView;
uniform mat4 uModel;
uniform mat3 uNormalMat;

out vec3 vNormal;
out vec3 vWorldPos;

void main() {
  vec4 worldPos = uModel * vec4(aPosition, 1.0);
  vWorldPos = worldPos.xyz;
  vNormal = normalize(uNormalMat * aNormal);
  gl_Position = uProj * uView * worldPos;
}
`;

const FS_SRC = `#version 300 es
precision highp float;

in vec3 vNormal;
in vec3 vWorldPos;

uniform vec3 uColor;
uniform vec3 uCamPos;
uniform float uShininess;
uniform int uMaterialMode; // 0: normal, 1: grass, 2: water
uniform float uTime;

out vec4 fragColor;

void main() {
  vec3 N = normalize(vNormal);
  vec3 L = normalize(vec3(0.55, 0.85, 0.45));
  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 H = normalize(L + V);

  vec3 baseColor = uColor;
  if (uMaterialMode == 1) {
    float checker = sin(vWorldPos.x * 2.4) * sin(vWorldPos.z * 2.4);
    float radial = smoothstep(2.2, 4.6, length(vWorldPos.xz));
    baseColor = mix(baseColor, baseColor * 0.86, 0.5 + 0.5 * checker);
    baseColor = mix(baseColor, vec3(0.14, 0.28, 0.14), radial * 0.55);
  } else if (uMaterialMode == 2) {
    float ripple = 0.5 + 0.5 * sin(vWorldPos.x * 18.0 + uTime * 3.5) * cos(vWorldPos.z * 18.0 - uTime * 2.8);
    baseColor = mix(vec3(0.05, 0.45, 0.72), vec3(0.22, 0.76, 0.94), ripple * 0.55);
  }

  float diff = max(dot(N, L), 0.0);
  float hemi = 0.5 + 0.5 * N.y;
  vec3 skyAmb = mix(vec3(0.16, 0.20, 0.16), vec3(0.36, 0.43, 0.50), hemi);
  float spec = pow(max(dot(N, H), 0.0), max(uShininess, 2.0)) * (uMaterialMode == 2 ? 0.65 : 0.14);

  vec3 color = baseColor * (skyAmb * 0.85 + diff * 0.82) + vec3(1.0, 0.98, 0.92) * spec;
  fragColor = vec4(color, 1.0);
}
`;

/* ---------- Operações mínimas de Matriz 4x4 (Column-Major) ---------- */
function mat4Identity() {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1
  ]);
}

function mat4Mul(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) {
    const b0 = b[c * 4];
    const b1 = b[c * 4 + 1];
    const b2 = b[c * 4 + 2];
    const b3 = b[c * 4 + 3];
    out[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4Translate(m, x, y, z) {
  const t = mat4Identity();
  t[12] = x;
  t[13] = y;
  t[14] = z;
  return mat4Mul(m, t);
}

function mat4Scale(m, x, y, z) {
  const s = mat4Identity();
  s[0] = x;
  s[5] = y;
  s[10] = z;
  return mat4Mul(m, s);
}

function mat4RotateX(m, rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const r = mat4Identity();
  r[5] = c;
  r[6] = s;
  r[9] = -s;
  r[10] = c;
  return mat4Mul(m, r);
}

function mat4RotateY(m, rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const r = mat4Identity();
  r[0] = c;
  r[2] = -s;
  r[8] = s;
  r[10] = c;
  return mat4Mul(m, r);
}

function mat4RotateZ(m, rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const r = mat4Identity();
  r[0] = c;
  r[1] = s;
  r[4] = -s;
  r[5] = c;
  return mat4Mul(m, r);
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0
  ]);
}

function mat4LookAt(eye, target, up) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len;
  zy /= len;
  zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len;
  xy /= len;
  xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1
  ]);
}

function normalMat3FromMat4(m) {
  const a00 = m[0], a01 = m[1], a02 = m[2];
  const a10 = m[4], a11 = m[5], a12 = m[6];
  const a20 = m[8], a21 = m[9], a22 = m[10];

  const b01 = a22 * a11 - a12 * a21;
  const b11 = -a22 * a10 + a12 * a20;
  const b21 = a21 * a10 - a11 * a20;
  let det = a00 * b01 + a01 * b11 + a02 * b21;
  if (Math.abs(det) < 1e-8) {
    return new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  }
  det = 1 / det;
  return new Float32Array([
    b01 * det,
    (-a22 * a01 + a02 * a21) * det,
    (a12 * a01 - a02 * a11) * det,
    b11 * det,
    (a22 * a00 - a02 * a20) * det,
    (-a12 * a00 + a02 * a10) * det,
    b21 * det,
    (-a21 * a00 + a01 * a20) * det,
    (a11 * a00 - a01 * a10) * det
  ]);
}

/* ---------- Malhas procedurais (Esfera suave + Cubo) ---------- */
function buildSphereData(latBands = 14, lonBands = 20) {
  const pos = [];
  const norm = [];
  const idx = [];
  for (let lat = 0; lat <= latBands; lat += 1) {
    const theta = (lat * Math.PI) / latBands;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    for (let lon = 0; lon <= lonBands; lon += 1) {
      const phi = (lon * 2 * Math.PI) / lonBands;
      const x = Math.cos(phi) * sinT;
      const y = cosT;
      const z = Math.sin(phi) * sinT;
      pos.push(x, y, z);
      norm.push(x, y, z);
    }
  }
  for (let lat = 0; lat < latBands; lat += 1) {
    for (let lon = 0; lon < lonBands; lon += 1) {
      const first = lat * (lonBands + 1) + lon;
      const second = first + lonBands + 1;
      idx.push(first, second, first + 1, second, second + 1, first + 1);
    }
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    indices: new Uint16Array(idx)
  };
}

function buildBoxData() {
  const faces = [
    { n: [0, 0, 1], v: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]] },
    { n: [0, 0, -1], v: [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]] },
    { n: [0, 1, 0], v: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] },
    { n: [0, -1, 0], v: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]] },
    { n: [1, 0, 0], v: [[0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]] },
    { n: [-1, 0, 0], v: [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]] }
  ];
  const pos = [];
  const norm = [];
  const idx = [];
  let offset = 0;
  for (const f of faces) {
    for (const p of f.v) {
      pos.push(p[0], p[1], p[2]);
      norm.push(f.n[0], f.n[1], f.n[2]);
    }
    idx.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3);
    offset += 4;
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(norm),
    indices: new Uint16Array(idx)
  };
}

function createVao(gl, meshData) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const vboPos = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vboPos);
  gl.bufferData(gl.ARRAY_BUFFER, meshData.positions, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

  const vboNorm = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vboNorm);
  gl.bufferData(gl.ARRAY_BUFFER, meshData.normals, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

  const ebo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, meshData.indices, gl.STATIC_DRAW);

  gl.bindVertexArray(null);
  return { vao, count: meshData.indices.length };
}

function compileShader(gl, type, src) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const err = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader error: ${err}`);
  }
  return shader;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/* ---------- Posição alvo e animação de cada comportamento ---------- */
function computeTargetPose(behavior, t) {
  const breath = Math.sin(t * 1.8) * 0.015;
  const tailBase = Math.sin(t * 2.1) * 0.22;

  const pose = {
    cowX: 0,
    cowZ: 0,
    bodyY: 1.02 + breath,
    bodyPitch: 0,
    bodyRoll: 0,
    bodyYaw: 0,
    neckPitch: 0.92,
    neckYaw: 0,
    headPitch: -0.62,
    headYaw: 0,
    jawOpen: 0.04,
    jawLateral: 0,
    earTwitch: Math.sin(t * 3.1) * 0.06,
    tailSway: tailBase,
    legRollOut: 0,
    flUpper: 0, flLower: 0,
    frUpper: 0, frLower: 0,
    blUpper: 0, blLower: 0,
    brUpper: 0, brLower: 0,
    ledPulse: 0.5 + 0.5 * Math.sin(t * 5.0),
    odbaNorm: 0.1,
    pitchNorm: 0.55,
    gyroNorm: 0.1,
    speedNorm: 0.0
  };

  if (behavior === 'Andando') {
    const walkPhase = t * 4.6;
    const orbitAngle = t * 0.42;
    const radius = 1.35;
    const cx = -0.55;
    const cz = -0.35;
    pose.cowX = cx + Math.cos(orbitAngle) * radius;
    pose.cowZ = cz + Math.sin(orbitAngle) * radius;
    pose.bodyYaw = Math.atan2(-Math.sin(orbitAngle), Math.cos(orbitAngle));
    pose.bodyY = 1.02 + Math.abs(Math.sin(walkPhase)) * 0.035;
    pose.bodyRoll = Math.sin(walkPhase) * 0.035;
    pose.neckPitch = 0.98 + Math.sin(walkPhase * 2) * 0.06;
    pose.headPitch = -0.68 - Math.sin(walkPhase * 2) * 0.04;
    pose.tailSway = Math.sin(walkPhase) * 0.35;

    const legSwing = (phase) => {
      const s = Math.sin(phase);
      const upper = s * 0.48;
      const lower = Math.max(0, -Math.cos(phase)) * 0.58;
      return [upper, lower];
    };
    [pose.flUpper, pose.flLower] = legSwing(walkPhase);
    [pose.brUpper, pose.brLower] = legSwing(walkPhase + 0.45);
    [pose.frUpper, pose.frLower] = legSwing(walkPhase + Math.PI);
    [pose.blUpper, pose.blLower] = legSwing(walkPhase + Math.PI + 0.45);

    pose.odbaNorm = 0.65 + 0.16 * Math.abs(Math.sin(walkPhase));
    pose.pitchNorm = 0.48 + 0.05 * Math.sin(walkPhase * 2);
    pose.gyroNorm = 0.46 + 0.18 * Math.abs(Math.cos(walkPhase));
    pose.speedNorm = 0.78 + 0.10 * Math.sin(t * 1.4);
  } else if (behavior === 'Comendo/Procurando') {
    const grazeSweep = Math.sin(t * 1.35);
    const bite = Math.max(0, Math.sin(t * 6.5));
    pose.cowZ = -0.15;
    pose.bodyPitch = 0.18;
    pose.neckPitch = 2.26 + Math.sin(t * 2.7) * 0.07;
    pose.neckYaw = grazeSweep * 0.28;
    pose.headPitch = -1.16 + Math.sin(t * 5.2) * 0.08;
    pose.headYaw = grazeSweep * 0.16;
    pose.jawOpen = 0.06 + bite * 0.22;
    pose.jawLateral = Math.sin(t * 6.5) * 0.04;
    pose.flUpper = -0.14;
    pose.frUpper = 0.12;
    pose.tailSway = Math.sin(t * 3.4) * 0.32;

    pose.odbaNorm = 0.48 + 0.14 * bite;
    pose.pitchNorm = 0.16 + 0.06 * Math.sin(t * 2.7);
    pose.gyroNorm = 0.60 + 0.20 * bite;
    pose.speedNorm = 0.22 + 0.08 * Math.abs(grazeSweep);
  } else if (behavior === 'Bebendo água') {
    const sip = 0.5 + 0.5 * Math.sin(t * 4.4);
    pose.cowX = 0.24;
    pose.cowZ = 0.24;
    pose.bodyYaw = 0.785; // aponta para o cocho em (1.12, 1.12)
    pose.bodyPitch = 0.14;
    pose.neckPitch = 2.12 + sip * 0.06;
    pose.headPitch = -1.04 + sip * 0.04;
    pose.jawOpen = 0.08 + sip * 0.14;
    pose.flUpper = -0.12;
    pose.frUpper = -0.06;

    pose.odbaNorm = 0.25 + 0.08 * sip;
    pose.pitchNorm = 0.20 + 0.04 * sip;
    pose.gyroNorm = 0.28 + 0.12 * sip;
    pose.speedNorm = 0.03;
  } else if (behavior === 'Deitado (parado)') {
    pose.bodyY = 0.35 + breath * 0.6;
    pose.bodyRoll = 0.06;
    pose.neckPitch = 0.85;
    pose.headPitch = -0.58;
    pose.headYaw = Math.sin(t * 0.7) * 0.12;
    pose.legRollOut = 0.18;
    pose.flUpper = -1.28; pose.flLower = 2.35;
    pose.frUpper = -1.28; pose.frLower = 2.35;
    pose.blUpper = -1.20; pose.blLower = 2.20;
    pose.brUpper = -1.20; pose.brLower = 2.20;
    pose.tailSway = Math.sin(t * 1.1) * 0.10;

    pose.odbaNorm = 0.06 + 0.02 * Math.abs(Math.sin(t * 1.8));
    pose.pitchNorm = 0.54;
    pose.gyroNorm = 0.06;
    pose.speedNorm = 0.01;
  } else if (behavior === 'Ruminando (Deitado)') {
    const chewCycle = (t * 1.05) % 1;
    const chewing = chewCycle < 0.82 ? Math.sin(t * 7.2) : 0;
    pose.bodyY = 0.35 + breath * 0.6;
    pose.bodyRoll = 0.05;
    pose.neckPitch = 0.88;
    pose.headPitch = -0.56 + Math.abs(chewing) * 0.04;
    pose.headYaw = 0.08;
    pose.jawOpen = 0.05 + Math.max(0, chewing) * 0.20;
    pose.jawLateral = chewing * 0.06;
    pose.legRollOut = 0.18;
    pose.flUpper = -1.28; pose.flLower = 2.35;
    pose.frUpper = -1.28; pose.frLower = 2.35;
    pose.blUpper = -1.20; pose.blLower = 2.20;
    pose.brUpper = -1.20; pose.brLower = 2.20;
    pose.tailSway = Math.sin(t * 1.3) * 0.12;

    pose.odbaNorm = 0.14 + 0.06 * Math.abs(chewing);
    pose.pitchNorm = 0.54 + 0.03 * Math.abs(chewing);
    pose.gyroNorm = 0.52 + 0.18 * Math.abs(chewing);
    pose.speedNorm = 0.01;
  } else if (behavior === 'Em pé (parado)') {
    pose.neckPitch = 0.88;
    pose.headPitch = -0.60;
    pose.headYaw = Math.sin(t * 0.65) * 0.18;
    pose.tailSway = Math.sin(t * 2.5) * 0.28;

    pose.odbaNorm = 0.10 + 0.03 * Math.abs(Math.sin(t * 1.8));
    pose.pitchNorm = 0.61;
    pose.gyroNorm = 0.11 + 0.04 * Math.abs(Math.cos(t * 0.65));
    pose.speedNorm = 0.01;
  } else if (behavior === 'Ruminando (Em pé)') {
    const chewCycle = (t * 1.05) % 1;
    const chewing = chewCycle < 0.84 ? Math.sin(t * 7.2) : 0;
    pose.neckPitch = 0.90;
    pose.headPitch = -0.58 + Math.abs(chewing) * 0.04;
    pose.jawOpen = 0.05 + Math.max(0, chewing) * 0.20;
    pose.jawLateral = chewing * 0.06;
    pose.tailSway = Math.sin(t * 2.3) * 0.25;

    pose.odbaNorm = 0.18 + 0.06 * Math.abs(chewing);
    pose.pitchNorm = 0.59 + 0.02 * Math.abs(chewing);
    pose.gyroNorm = 0.55 + 0.18 * Math.abs(chewing);
    pose.speedNorm = 0.01;
  }

  return pose;
}

export function createCowWebglSimulator(canvas, options = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SRC);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog));
  }

  const sphereMesh = createVao(gl, buildSphereData(14, 20));
  const boxMesh = createVao(gl, buildBoxData());

  const uProj = gl.getUniformLocation(prog, 'uProj');
  const uView = gl.getUniformLocation(prog, 'uView');
  const uModel = gl.getUniformLocation(prog, 'uModel');
  const uNormalMat = gl.getUniformLocation(prog, 'uNormalMat');
  const uColor = gl.getUniformLocation(prog, 'uColor');
  const uCamPos = gl.getUniformLocation(prog, 'uCamPos');
  const uShininess = gl.getUniformLocation(prog, 'uShininess');
  const uMaterialMode = gl.getUniformLocation(prog, 'uMaterialMode');
  const uTime = gl.getUniformLocation(prog, 'uTime');

  // Câmera orbital
  const cam = { yaw: 0.72, pitch: 0.36, dist: 4.3 };
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    cam.yaw -= dx * 0.008;
    cam.pitch = Math.min(1.25, Math.max(0.08, cam.pitch + dy * 0.007));
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    cam.dist = Math.min(8.0, Math.max(2.2, cam.dist + e.deltaY * 0.003));
  }, { passive: false });

  let currentBehavior = 'Andando';
  let paused = false;
  let active = false;
  let simTime = 0;
  let lastTs = performance.now();
  let rafId = null;
  let currentPose = computeTargetPose(currentBehavior, 0);

  function drawMesh(mesh, model, color, shininess = 18, mode = 0) {
    gl.bindVertexArray(mesh.vao);
    gl.uniformMatrix4fv(uModel, false, model);
    gl.uniformMatrix3fv(uNormalMat, false, normalMat3FromMat4(model));
    gl.uniform3fv(uColor, color);
    gl.uniform1f(uShininess, shininess);
    gl.uniform1i(uMaterialMode, mode);
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
  }

  function drawPastureEnvironment() {
    // Solo de pastagem
    const ground = mat4Scale(mat4Translate(mat4Identity(), 0, -0.05, 0), 8.0, 0.1, 8.0);
    drawMesh(boxMesh, ground, [0.22, 0.45, 0.20], 4, 1);

    // Tufos de capim decorativos
    const tufts = [
      [-1.8, 1.4], [-2.2, -1.6], [1.9, -1.5], [0.4, -2.1],
      [-0.7, 2.2], [2.4, 0.2], [-2.7, 0.4], [0.9, -0.9]
    ];
    for (const [gx, gz] of tufts) {
      let m = mat4Translate(mat4Identity(), gx, 0.05, gz);
      m = mat4Scale(m, 0.18, 0.10, 0.18);
      drawMesh(sphereMesh, m, [0.20, 0.52, 0.18], 6);
    }

    // Cerca de madeira ao fundo
    const wood = [0.42, 0.28, 0.16];
    const postPositions = [-3.4, -1.7, 0.0, 1.7, 3.4];
    for (const px of postPositions) {
      let post = mat4Translate(mat4Identity(), px, 0.45, -3.5);
      post = mat4Scale(post, 0.10, 0.90, 0.10);
      drawMesh(boxMesh, post, wood, 8);
    }
    for (const ry of [0.35, 0.72]) {
      let rail = mat4Translate(mat4Identity(), 0, ry, -3.5);
      rail = mat4Scale(rail, 7.0, 0.07, 0.06);
      drawMesh(boxMesh, rail, wood, 8);
    }

    // Cocho de água em (1.12, 0, 1.12)
    let troughBase = mat4Translate(mat4Identity(), 1.12, 0, 1.12);
    troughBase = mat4RotateY(troughBase, -0.785);

    const concrete = [0.52, 0.55, 0.58];
    // Fundo + 4 paredes do cocho
    drawMesh(boxMesh, mat4Scale(mat4Translate(troughBase, 0, 0.14, 0), 0.96, 0.28, 0.62), concrete, 10);
    drawMesh(boxMesh, mat4Scale(mat4Translate(troughBase, 0, 0.36, 0.27), 0.96, 0.22, 0.08), concrete, 10);
    drawMesh(boxMesh, mat4Scale(mat4Translate(troughBase, 0, 0.36, -0.27), 0.96, 0.22, 0.08), concrete, 10);
    drawMesh(boxMesh, mat4Scale(mat4Translate(troughBase, -0.44, 0.36, 0), 0.08, 0.22, 0.54), concrete, 10);
    drawMesh(boxMesh, mat4Scale(mat4Translate(troughBase, 0.44, 0.36, 0), 0.08, 0.22, 0.54), concrete, 10);

    // Lâmina de água
    drawMesh(boxMesh, mat4Scale(mat4Translate(troughBase, 0, 0.42, 0), 0.80, 0.03, 0.46), [0.10, 0.60, 0.85], 48, 2);
  }

  function drawLeg(hipMat, upperPitch, lowerPitch, rollOut) {
    const neloreCoat = [0.91, 0.92, 0.90];
    const darkHoof = [0.18, 0.18, 0.20];

    let upperJoint = mat4RotateZ(hipMat, rollOut);
    upperJoint = mat4RotateX(upperJoint, upperPitch);

    const upperGeom = mat4Scale(mat4Translate(upperJoint, 0, -0.22, 0), 0.10, 0.24, 0.11);
    drawMesh(sphereMesh, upperGeom, neloreCoat, 16);

    let kneeJoint = mat4Translate(upperJoint, 0, -0.44, 0);
    kneeJoint = mat4RotateX(kneeJoint, lowerPitch);

    const lowerGeom = mat4Scale(mat4Translate(kneeJoint, 0, -0.20, 0), 0.065, 0.22, 0.075);
    drawMesh(sphereMesh, lowerGeom, [0.82, 0.83, 0.82], 14);

    const hoofGeom = mat4Scale(mat4Translate(kneeJoint, 0, -0.42, 0.02), 0.075, 0.055, 0.095);
    drawMesh(sphereMesh, hoofGeom, darkHoof, 24);
  }

  function drawNeloreCow(p) {
    const white = [0.95, 0.95, 0.93];
    const offWhite = [0.87, 0.88, 0.87];
    const darkGray = [0.22, 0.23, 0.25];
    const hornColor = [0.76, 0.72, 0.65];
    const collarGreen = [0.10, 0.68, 0.34];
    const ledColor = [0.15, 0.45 + p.ledPulse * 0.55, 0.22];

    let root = mat4Translate(mat4Identity(), p.cowX, p.bodyY, p.cowZ);
    root = mat4RotateY(root, p.bodyYaw);
    root = mat4RotateX(root, p.bodyPitch);
    root = mat4RotateZ(root, p.bodyRoll);

    // Tronco principal
    drawMesh(sphereMesh, mat4Scale(root, 0.34, 0.36, 0.78), white, 16);

    // Cupim característico da raça Nelore (sobre os ombros)
    let cupim = mat4Translate(root, 0, 0.36, 0.34);
    cupim = mat4RotateX(cupim, 0.18);
    drawMesh(sphereMesh, mat4Scale(cupim, 0.17, 0.23, 0.22), offWhite, 16);

    // Barbela (pele pendente sob o peito/pescoço)
    drawMesh(sphereMesh, mat4Scale(mat4Translate(root, 0, -0.18, 0.56), 0.06, 0.22, 0.24), offWhite, 12);

    // 4 Membros articulados
    drawLeg(mat4Translate(root, 0.20, -0.14, 0.48), p.flUpper, p.flLower, p.legRollOut);
    drawLeg(mat4Translate(root, -0.20, -0.14, 0.48), p.frUpper, p.frLower, -p.legRollOut);
    drawLeg(mat4Translate(root, 0.21, -0.14, -0.46), p.blUpper, p.blLower, p.legRollOut);
    drawLeg(mat4Translate(root, -0.21, -0.14, -0.46), p.brUpper, p.brLower, -p.legRollOut);

    // Cauda articulada
    let tail = mat4Translate(root, 0, 0.18, -0.74);
    tail = mat4RotateX(tail, -0.15);
    tail = mat4RotateZ(tail, p.tailSway);
    drawMesh(sphereMesh, mat4Scale(mat4Translate(tail, 0, -0.28, -0.02), 0.035, 0.30, 0.035), offWhite, 12);
    drawMesh(sphereMesh, mat4Scale(mat4Translate(tail, 0, -0.56, -0.03), 0.055, 0.11, 0.055), darkGray, 10);

    // Pescoço
    let neck = mat4Translate(root, 0, 0.12, 0.62);
    neck = mat4RotateY(neck, p.neckYaw);
    neck = mat4RotateX(neck, p.neckPitch);
    drawMesh(sphereMesh, mat4Scale(mat4Translate(neck, 0, 0.26, 0.04), 0.17, 0.34, 0.19), white, 16);
    // Barbela do pescoço
    drawMesh(sphereMesh, mat4Scale(mat4Translate(neck, 0, 0.19, 0.16), 0.045, 0.24, 0.10), offWhite, 12);

    // Colar de monitoramento + caixa IMU + LED
    let collar = mat4Translate(neck, 0, 0.28, 0.04);
    drawMesh(sphereMesh, mat4Scale(collar, 0.195, 0.055, 0.21), collarGreen, 22);
    drawMesh(boxMesh, mat4Scale(mat4Translate(collar, 0, -0.02, 0.20), 0.10, 0.08, 0.06), darkGray, 20);
    drawMesh(sphereMesh, mat4Scale(mat4Translate(collar, 0, 0.0, 0.235), 0.022, 0.022, 0.022), ledColor, 32);

    // Cabeça
    let head = mat4Translate(neck, 0, 0.54, 0.06);
    head = mat4RotateY(head, p.headYaw);
    head = mat4RotateX(head, p.headPitch);
    drawMesh(sphereMesh, mat4Scale(mat4Translate(head, 0, 0.02, 0.06), 0.14, 0.14, 0.18), white, 18);
    // Focinho escuro
    drawMesh(sphereMesh, mat4Scale(mat4Translate(head, 0, -0.04, 0.25), 0.10, 0.08, 0.13), darkGray, 20);

    // Mandíbula inferior articulada (mastigação / ruminação)
    let jaw = mat4Translate(head, 0, -0.08, 0.11);
    jaw = mat4RotateX(jaw, p.jawOpen);
    jaw = mat4RotateY(jaw, p.jawLateral);
    drawMesh(sphereMesh, mat4Scale(mat4Translate(jaw, 0, -0.01, 0.11), 0.08, 0.045, 0.13), darkGray, 16);

    // Olhos
    drawMesh(sphereMesh, mat4Scale(mat4Translate(head, 0.115, 0.05, 0.10), 0.025, 0.025, 0.025), [0.06, 0.06, 0.08], 40);
    drawMesh(sphereMesh, mat4Scale(mat4Translate(head, -0.115, 0.05, 0.10), 0.025, 0.025, 0.025), [0.06, 0.06, 0.08], 40);

    // Orelhas longas e pendentes típicas do Nelore
    let earL = mat4Translate(head, 0.14, 0.07, -0.02);
    earL = mat4RotateZ(earL, -0.65 + p.earTwitch);
    drawMesh(sphereMesh, mat4Scale(mat4Translate(earL, 0.09, -0.02, 0), 0.12, 0.035, 0.055), offWhite, 14);

    let earR = mat4Translate(head, -0.14, 0.07, -0.02);
    earR = mat4RotateZ(earR, 0.65 - p.earTwitch);
    drawMesh(sphereMesh, mat4Scale(mat4Translate(earR, -0.09, -0.02, 0), 0.12, 0.035, 0.055), offWhite, 14);

    // Chifres curtos
    let hornL = mat4RotateZ(mat4Translate(head, 0.09, 0.14, -0.03), -0.45);
    drawMesh(sphereMesh, mat4Scale(hornL, 0.03, 0.08, 0.03), hornColor, 26);
    let hornR = mat4RotateZ(mat4Translate(head, -0.09, 0.14, -0.03), 0.45);
    drawMesh(sphereMesh, mat4Scale(hornR, 0.03, 0.08, 0.03), hornColor, 26);
  }

  function render(now) {
    if (!active) {
      rafId = null;
      return;
    }

    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (!paused) simTime += dt;

    const targetPose = computeTargetPose(currentBehavior, simTime);
    const blend = Math.min(1, dt * 6.5);
    for (const k of Object.keys(targetPose)) {
      currentPose[k] = lerp(currentPose[k], targetPose[k], blend);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    gl.viewport(0, 0, w, h);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0.09, 0.14, 0.21, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(prog);
    const proj = mat4Perspective(Math.PI / 4, w / h, 0.1, 40.0);
    const target = [currentPose.cowX * 0.45, 0.65, currentPose.cowZ * 0.45];
    const eye = [
      target[0] + cam.dist * Math.cos(cam.pitch) * Math.sin(cam.yaw),
      target[1] + cam.dist * Math.sin(cam.pitch),
      target[2] + cam.dist * Math.cos(cam.pitch) * Math.cos(cam.yaw)
    ];
    const view = mat4LookAt(eye, target, [0, 1, 0]);

    gl.uniformMatrix4fv(uProj, false, proj);
    gl.uniformMatrix4fv(uView, false, view);
    gl.uniform3fv(uCamPos, eye);
    gl.uniform1f(uTime, simTime);

    drawPastureEnvironment();
    drawNeloreCow(currentPose);

    if (typeof options.onTelemetry === 'function') {
      options.onTelemetry(currentBehavior, currentPose);
    }

    rafId = requestAnimationFrame(render);
  }

  return {
    setBehavior(behavior) {
      if (BEHAVIOR_PROFILES[behavior]) {
        currentBehavior = behavior;
      }
    },
    setPaused(val) {
      paused = Boolean(val);
      return paused;
    },
    isPaused() {
      return paused;
    },
    resetCamera() {
      cam.yaw = 0.72;
      cam.pitch = 0.36;
      cam.dist = 4.3;
    },
    setActive(val) {
      active = Boolean(val);
      if (active && !rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(render);
      }
    }
  };
}
