const stage = document.querySelector('#scene');
const hint = document.querySelector('#hint');
const dialog = document.querySelector('#letter');
const musicButton = document.querySelector('#music');
const readButton = document.querySelector('#read');
const nextButton = document.querySelector('#next-letter');
const chapter = document.querySelector('#chapter');
const letterCopy = document.querySelector('#letter-copy');
const roomElement = document.querySelector('.room');
const fullscreenButton = document.querySelector('#fullscreen');
const fullscreenLabel = fullscreenButton.querySelector('.fullscreen-label');
const rotateNotice = document.querySelector('#rotate-notice');
const handheld = matchMedia('(max-width: 640px), (max-height: 540px) and (max-width: 1024px), (pointer: coarse)');
const portraitScreen = matchMedia('(orientation: portrait)');
let landscapeUnavailable = false, orientationLocked = false;
const isImmersive = () => document.fullscreenElement === roomElement || roomElement.classList.contains('is-immersive');
function updateFullscreenButton() {
  const active = isImmersive();
  const label = active ? 'Salir de pantalla completa' : 'Pantalla completa';
  fullscreenButton.setAttribute('aria-pressed', String(active));
  fullscreenButton.setAttribute('aria-label', label);
  fullscreenLabel.textContent = label;
  if (!active) {
    landscapeUnavailable = false;
    if (orientationLocked) {
      orientationLocked = false;
      try { screen.orientation.unlock(); } catch { /* The browser may have already unlocked on exit. */ }
    }
  }
  rotateNotice.hidden = !active || !handheld.matches || !portraitScreen.matches || !landscapeUnavailable;
}
async function requestLandscape() {
  if (!handheld.matches || !isImmersive()) return;
  try {
    await screen.orientation.lock('landscape');
    orientationLocked = true;
  } catch {
    landscapeUnavailable = isImmersive();
  }
  updateFullscreenButton();
}
function setImmersiveFallback(active) {
  roomElement.classList.toggle('is-immersive', active);
  document.body.classList.toggle('is-immersive', active);
  updateFullscreenButton();
}
fullscreenButton.onclick = async () => {
  if (document.fullscreenElement === roomElement) {
    await document.exitFullscreen();
  } else if (isImmersive()) {
    setImmersiveFallback(false);
  } else {
    try {
      if (document.fullscreenEnabled && roomElement.requestFullscreen) {
        await roomElement.requestFullscreen();
        await requestLandscape();
        return;
      }
    } catch {
      // Some mobile browsers only allow filling the browser viewport.
    }
    setImmersiveFallback(true);
    await requestLandscape();
  }
};
document.addEventListener('fullscreenchange', updateFullscreenButton);
portraitScreen.addEventListener('change', updateFullscreenButton);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !dialog.open && roomElement.classList.contains('is-immersive')) {
    setImmersiveFallback(false);
  }
});
const letters = [
  {
    title: 'Dana, mi amor',
    paragraphs: [...letterCopy.querySelectorAll('p:not(.closing)')].map(p => p.textContent),
    closing: ['TEAMOO DEMASIADO,', 'aunque a veces no se note.']
  },
  {
    title: 'Tus mimos',
    paragraphs: [
      'Dana, me encantan tus mimos. Me gusta cómo me buscas para estar cerquita y cómo, con un gesto pequeño, me haces sentir querido.',
      'A veces me cuesta decirte lo mucho que me calma tu cariño. Hay días en los que me basta sentirte cerca para que todo pese un poquito menos.',
      'Quiero que sepas cuánto aprecio esa forma tan tuya de cuidarme. Cada vez que me das un mimo, me dan ganas de quedarme ahí contigo un ratito más.'
    ],
    closing: ['Me encanta que me quieras', 'a tu manera.']
  },
  {
    title: 'Me haces sentir especial',
    paragraphs: [
      'Me gusta cómo me tratas, Dana. Cuando me escuchas o me das cariño porque sí, siento que lo que me pasa también te importa.',
      'Tienes una forma de demostrarme amor que reconozco enseguida. Está en tu paciencia, en lo cariñosa que eres conmigo y en cómo me haces un lugar en tu día.',
      'Yo también quiero cuidarte así. Quiero preguntarte cómo estás y escuchar de verdad la respuesta. Quiero que puedas estar conmigo siendo tú, tal como eres.'
    ],
    closing: ['Gracias por hacerme sentir', 'tan querido.']
  },
  {
    title: 'Cada vez más',
    paragraphs: [
      'Dana, quiero que seas tú quien siga a mi lado. Me gusta quién eres hoy y me hace ilusión seguir conociéndote mientras los dos cambiamos.',
      'Nunca me voy a aburrir de ti. Quiero los días especiales y también los días tranquilos, cuando basta con estar juntos y hacer cualquier cosa.',
      'Cada vez quiero amarte más. Quiero aprender a demostrarte el cariño que te tengo y seguir haciendo espacio para tus mimos, tus ideas y todo lo que te hace ser tú.',
      'Cuando termines esta última carta, acuérdate de algo: de todas las cosas lindas que me pasan, una de mis favoritas es poder quererte.'
    ],
    closing: ['TEAMOO DEMASIADO,', 'aunque a veces no se note.']
  }
];
let letterIndex = 0;
function showLetterCopy(indices = [letterIndex]) {
  letterCopy.replaceChildren();
  for (const index of indices) {
    const letter = letters[index];
    const heading = document.createElement('h2');
    heading.textContent = letter.title;
    letterCopy.append(heading);
    for (const paragraph of [...letter.paragraphs, letter.closing.join(' ')]) {
      const item = document.createElement('p');
      item.textContent = paragraph;
      letterCopy.append(item);
    }
    letterCopy.lastElementChild.className = 'closing';
  }
}
readButton.onclick = () => dialog.showModal();

const music = document.querySelector('#background-music');
music.volume = .42;
let wantsMusic = true;
function showMusicState() {
  const playing = !music.paused && !music.error;
  musicButton.setAttribute('aria-pressed', String(playing));
  musicButton.textContent = playing ? '♫ Pausar música' : '♫ Continuar música';
}
function startMusic() {
  if (wantsMusic && music.paused && !music.error) {
    music.play().catch(showMusicState);
  }
}
music.addEventListener('play', showMusicState);
music.addEventListener('pause', showMusicState);
music.addEventListener('error', () => {
  musicButton.textContent = 'Música no disponible';
  musicButton.setAttribute('aria-pressed', 'false');
  musicButton.disabled = true;
});
musicButton.onclick = () => {
  wantsMusic = music.paused;
  if (wantsMusic) startMusic();
  else music.pause();
};
startMusic();

// Filtered noise and small transients evoke paper crackling under the flame.
let burnAudio, burnLevel, crackle, nextCrackle = 0, burnActive = false;
function unlockAudio(event) {
  if (!musicButton.contains(event.target)) startMusic();
  if (!burnAudio) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      burnAudio = new Audio();
      burnLevel = burnAudio.createGain();
      burnLevel.gain.value = 0;
      burnLevel.connect(burnAudio.destination);
      const sampleRate = burnAudio.sampleRate;
      const duration = sampleRate * 2;
      const sizzle = burnAudio.createBuffer(1, duration, sampleRate);
      const wave = sizzle.getChannelData(0);
      let filtered = 0;
      for (let i = 0; i < duration; i++) {
        filtered = .82 * filtered + .18 * (Math.random() * 2 - 1);
        wave[i] = filtered;
      }
      crackle = burnAudio.createBuffer(1, Math.round(sampleRate * .073), sampleRate);
      const pop = crackle.getChannelData(0);
      for (let i = 0; i < pop.length; i++) {
        pop[i] = (Math.random() * 2 - 1) * Math.exp(-8 * i / pop.length);
      }
      const noise = burnAudio.createBufferSource();
      noise.buffer = sizzle;
      noise.loop = true;
      const filter = burnAudio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1450;
      filter.Q.value = .65;
      noise.connect(filter).connect(burnLevel);
      noise.start();
    } catch {
      return;
    }
  }
  if (burnAudio.state === 'suspended') burnAudio.resume().catch(() => {});
}
function soundOfHeat(heating) {
  if (!burnLevel || burnAudio.state !== 'running') return;
  const now = burnAudio.currentTime;
  if (heating !== burnActive) {
    burnActive = heating;
    burnLevel.gain.setTargetAtTime(heating ? .10 : 0, now, heating ? .055 : .10);
    if (heating) nextCrackle = now + .065;
  }
  if (!heating || now < nextCrackle) return;
  const pop = burnAudio.createBufferSource();
  const level = burnAudio.createGain();
  pop.buffer = crackle;
  pop.playbackRate.value = .73 + Math.random() * .68;
  level.gain.value = .28 + Math.random() * .27;
  pop.connect(level).connect(burnLevel);
  pop.start();
  nextCrackle = now + .105 + Math.random() * .235;
}
document.addEventListener('pointerdown', unlockAudio, { passive: true });
document.addEventListener('click', unlockAudio);
document.addEventListener('keydown', unlockAudio);

try {
  createRoom();
} catch (error) {
  console.error(error);
  hint.textContent = 'El 3D necesita WebGL. Puedes abrir la carta completa.';
  document.querySelector('#reset').hidden = true;
}

function createRoom() {
  const T = THREE;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  const portrait = matchMedia('(max-width: 640px) and (orientation: portrait)');
  const shortLandscape = matchMedia('(max-height: 540px) and (orientation: landscape)');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  stage.prepend(renderer.domElement);
  const room = new T.Scene();
  room.background = new T.Color('#1b1a29');
  room.fog = new T.Fog('#1b1a29', 11, 26);
  const camera = new T.OrthographicCamera();
  camera.position.set(1.12, 7.7, 6.8);
  camera.lookAt(0, .48, .03);
  room.add(new T.HemisphereLight('#c8d0f3', '#534053', .54));
  const moon = new T.DirectionalLight('#b7c8ff', .79);
  moon.position.set(-5, 4, -4);
  room.add(moon);
  const roomLight = new T.DirectionalLight('#e7bda6', .8);
  roomLight.position.set(4, 6, 3);
  roomLight.castShadow = true;
  roomLight.shadow.mapSize.set(2048, 2048);
  Object.assign(roomLight.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: .25, far: 20 });
  roomLight.shadow.normalBias = .022;
  roomLight.shadow.bias = -.00015;
  room.add(roomLight);
  const light = new T.PointLight('#ffab4f', 3.6, 8, 1.7);
  room.add(light);

  let seed = 113;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function canvas(width, height) {
    const element = document.createElement('canvas');
    element.width = width;
    element.height = height;
    return element.getContext('2d');
  }
  function texture(context) {
    const map = new T.CanvasTexture(context.canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return map;
  }
  function material(color, parameters = {}) {
    return new T.MeshStandardMaterial({ color, roughness: .84, ...parameters });
  }
  function mesh(parent, geometry, appearance, x, y, z) {
    const object = new T.Mesh(geometry, appearance);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  const wood = canvas(1024, 1024);
  const walnut = wood.createLinearGradient(0, 0, 0, 1024);
  walnut.addColorStop(0, '#613e33');
  walnut.addColorStop(.6, '#99644d');
  walnut.addColorStop(1, '#6d4637');
  wood.fillStyle = walnut;
  wood.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4300; i++) {
    const y = random() * 1024;
    const x = random() * 1024;
    wood.strokeStyle = random() > .48 ? 'rgba(248,187,131,.11)' : 'rgba(39,16,15,.21)';
    wood.beginPath();
    wood.moveTo(x, y);
    wood.bezierCurveTo(x + 130, y + 5, x + 185, y - 8, x + random() * 500, y);
    wood.stroke();
  }
  for (const y of [171, 342, 513, 684, 855]) {
    wood.fillStyle = '#2b160f77';
    wood.fillRect(0, y, 1024, 2);
    wood.fillStyle = '#ecc39f55';
    wood.fillRect(0, y + 2, 1024, 1);
  }
  const woodMap = texture(wood);
  const deskEdge = material('#643b2d');
  const deskTop = material('#fff1df', { map: woodMap, roughness: .61 });
  mesh(room, new T.BoxGeometry(12.7, .24, 8.05), [deskEdge, deskEdge, deskTop, deskEdge, deskEdge, deskEdge], 0, -.12, -.22);
  mesh(room, new T.BoxGeometry(12.38, .38, .15), material('#492a25'), 0, -.39, 3.65);
  mesh(room, new T.BoxGeometry(12.55, .05, .13), material('#a37756'), 0, -.205, 3.82);
  for (const x of [-5.8, 5.8]) {
    for (const z of [-3.65, 3.5]) mesh(room, new T.BoxGeometry(.31, 2.58, .35), deskEdge, x, -1.33, z);
  }
  const plaster = material('#514651');
  mesh(room, new T.BoxGeometry(32, 7, .23), plaster, 0, 1, -5.76);
  mesh(room, new T.BoxGeometry(32, .3, 17), material('#382b32'), 0, -2.73, .4);
  mesh(room, new T.BoxGeometry(32, .22, .15), material('#74606a'), 0, -2.45, -5.59);
  mesh(room, new T.BoxGeometry(32, .1, .14), material('#685966'), 0, .1, -5.58);
  const trim = material('#98818a');
  for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) {
    for (const offset of [-1.58, 1.58]) {
      mesh(room, new T.BoxGeometry(.045, 1.96, .05), trim, x + offset, -1.16, -5.59);
    }
    for (const y of [-2.14, -.18]) mesh(room, new T.BoxGeometry(3.2, .047, .05), trim, x, y, -5.59);
  }
  const windowFrame = material('#4e4656');
  const sky = new T.MeshBasicMaterial({ color: '#414f73' });
  mesh(room, new T.BoxGeometry(3.2, 2.55, .1), windowFrame, -3.6, 1.97, -5.58);
  mesh(room, new T.BoxGeometry(2.92, 2.26, .11), sky, -3.6, 1.97, -5.51);
  mesh(room, new T.CircleGeometry(.37, 48), new T.MeshBasicMaterial({ color: '#f4d9ad' }), -4.29, 2.51, -5.43);
  mesh(room, new T.BoxGeometry(.07, 2.29, .13), windowFrame, -3.6, 1.97, -5.43);
  mesh(room, new T.BoxGeometry(2.98, .07, .13), windowFrame, -3.6, 1.97, -5.43);
  mesh(room, new T.BoxGeometry(3.43, .09, .32), trim, -3.6, .69, -5.4);
  const brass = material('#8c684a', { metalness: .62, roughness: .37 });
  const lampX = 4.65, lampZ = -2.48;
  mesh(room, new T.CylinderGeometry(.29, .36, .083, 36), brass, lampX, .043, lampZ);
  mesh(room, new T.CylinderGeometry(.039, .055, .96, 18), brass, lampX, .52, lampZ);
  const shadeCloth = new T.MeshStandardMaterial({
    color: '#ae8163', side: T.DoubleSide, emissive: '#b54615',
    emissiveIntensity: .22, roughness: .91
  });
  mesh(room, new T.CylinderGeometry(.24, .53, .63, 40, 1, true), shadeCloth, lampX, 1.24, lampZ);
  mesh(room, new T.TorusGeometry(.516, .015, 8, 40), brass, lampX, .928, lampZ).rotation.x = -Math.PI / 2;
  const lampGlow = new T.PointLight('#ffc384', 3.8, 3.7, 1.55);
  lampGlow.position.set(lampX, .89, lampZ);
  room.add(lampGlow);

  const width = 4.6, length = 5.45, paperY = .932;
  const jarX = -5.17, jarZ = -2.10;
  const jarShape = [[.025,.04],[.27,.04],[.40,.12],[.49,.30],[.50,.49],[.44,.72],[.34,.91],[.34,1.02],
    [.39,1.06],[.39,1.13],[.32,1.15],[.29,1.10],[.29,.94],[.37,.71],[.42,.47],[.41,.31],[.32,.17],[.02,.15]];
  const enamel = material('#546e70', { roughness: .29, metalness: .12, side: T.DoubleSide });
  mesh(room, new T.LatheGeometry(jarShape.map(([r, y]) => new T.Vector2(r, y)), 56), enamel, jarX, 0, jarZ);
  const rim = material('#a0845e', { roughness: .36, metalness: .38 });
  for (const [radius, y] of [[.348, 1.126], [.482, .364], [.494, .411]]) {
    mesh(room, new T.TorusGeometry(radius, .012, 8, 56), rim, jarX, y, jarZ).rotation.x = -Math.PI / 2;
  }
  const jarLight = new T.PointLight('#e5c8af', .63, 2.65, 1.5);
  jarLight.position.set(jarX + .48, 2.32, jarZ + .80);
  room.add(jarLight);
  const stackX = 4.46, stackZ = -.76, stackScale = .34;
  const back = canvas(460, 545);
  back.fillStyle = '#e4c7a0';
  back.fillRect(0, 0, 460, 545);
  back.strokeStyle = '#b8936b';
  back.lineWidth = 2;
  back.strokeRect(11, 11, 438, 523);
  back.strokeStyle = '#b8936b73';
  back.strokeRect(20, 20, 420, 505);
  back.fillStyle = '#954b53';
  back.beginPath();
  back.arc(230, 217, 22, 0, Math.PI * 2);
  back.fill();
  back.fillStyle = '#efb79f';
  back.textAlign = 'center';
  back.font = '24px Georgia';
  back.fillText('D', 230, 225);
  const backing = material('#fff3de', { map: texture(back), side: T.DoubleSide });
  const stack = letters.slice(1).map((_, index) => {
    const page = mesh(room, new T.PlaneGeometry(width * stackScale, length * stackScale), backing, stackX, .043 + index * .022, stackZ);
    page.rotation.set(-Math.PI / 2, 0, (index - 1) * .13);
    page.position.x += (index - 1) * .11;
    page.position.z += (index - 1) * .10;
    return page;
  });
  const incoming = mesh(room, new T.PlaneGeometry(width, length), backing, stackX, .12, stackZ);
  incoming.rotation.x = -Math.PI / 2;
  incoming.visible = false;
  const pages = canvas(256, 128);
  pages.fillStyle = '#d3ad86';
  pages.fillRect(0, 0, 256, 128);
  for (let y = 3; y < 128; y += 3) {
    pages.fillStyle = y % 2 ? '#9775538c' : '#fff2ce9a';
    pages.fillRect(0, y, 256, 1);
  }
  const pageEdges = material('#fff1db', { map: texture(pages) });
  const gilding = material('#c5a16b', { roughness: .43, metalness: .22 });
  const covers = ['#473840', '#355451', '#723d48', '#655042'].map(color => material(color));
  for (const [stack, x, z] of [[0,-2.24,-2.59], [1,2.28,-2.61], [2,-2.25,2.53], [3,2.23,2.55]]) {
    let top = 0;
    [.31, .24, .37].forEach((thick, index) => {
      const book = new T.Group();
      const w = 1.13 + (2 - index) * .18;
      const d = .88 + (2 - index) * .154;
      const cover = covers[(stack + index) % covers.length];
      book.position.set(x + (index - 1) * .076 * (stack % 2 ? -1 : 1), top, z);
      book.rotation.y = (index - 1) * .16 + (stack % 2 ? .14 : -.13);
      room.add(book);
      mesh(book, new T.BoxGeometry(w - .068, thick - .052, d - .065), pageEdges, .02, thick / 2, -.01);
      for (const y of [.014, thick - .014]) mesh(book, new T.BoxGeometry(w, .028, d), cover, 0, y, 0);
      mesh(book, new T.BoxGeometry(w, thick, .075), cover, 0, thick / 2, z > 0 ? -d / 2 : d / 2);
      for (const stripe of [-.38, .38]) {
        mesh(book, new T.BoxGeometry(.014, .014, d * .82), gilding, w * stripe, thick, 0);
      }
      top += thick;
    });
  }
  const sheet = canvas(920, 1090), ink = canvas(920, 1090);
  const reveal = canvas(920, 1090), visible = canvas(920, 1090), surface = canvas(920, 1090);
  const coverage = canvas(46, 54);
  const inkCoverage = canvas(46, 54);
  let inkSamples = [];
  let heartStart = null;
  const base = sheet.createRadialGradient(460, 435, 60, 460, 500, 675);
  base.addColorStop(0, '#fff1d3');
  base.addColorStop(.72, '#f4dfb9');
  base.addColorStop(1, '#cba679');
  sheet.fillStyle = base;
  sheet.fillRect(0, 0, 920, 1090);
  for (let i = 0; i < 25000; i++) {
    sheet.fillStyle = random() > .55 ? '#fff9e94c' : '#8257351c';
    sheet.fillRect(random() * 920, random() * 1090, 1 + random() * 3, 1 + random() * 2);
  }
  sheet.strokeStyle = '#a96d5c80';
  sheet.lineWidth = 2;
  sheet.strokeRect(29, 29, 862, 1032);
  sheet.strokeStyle = '#a96d5c48';
  sheet.strokeRect(39, 39, 842, 1012);
  const stationery = canvas(920, 1090);
  stationery.drawImage(sheet.canvas, 0, 0);
  function printLetter(letter) {
    sheet.clearRect(0, 0, 920, 1090);
    sheet.drawImage(stationery.canvas, 0, 0);
    sheet.textAlign = 'center';
    sheet.fillStyle = '#823c48';
    sheet.font = 'italic 64px Georgia';
    sheet.fillText(letter.title, 460, 145, 693);
    sheet.font = '37px Georgia';
    sheet.fillText('❦', 460, 211);
    ink.clearRect(0, 0, 920, 1090);
    ink.fillStyle = '#4b2520';
    ink.textAlign = 'center';
    ink.font = '37px Georgia';
    const letterLines = [];
    for (const paragraph of letter.paragraphs) {
      let line = '';
      for (const word of paragraph.trim().split(/\s+/)) {
        const combined = line ? line + ' ' + word : word;
        if (ink.measureText(combined).width > 755) {
          letterLines.push(line);
          line = word;
        } else {
          line = combined;
        }
      }
      letterLines.push(line, '');
    }
    letterLines.pop();
    const spacing = Math.min(47, 600 / (letterLines.length - 1));
    letterLines.forEach((line, index) => ink.fillText(line, 460, 272 + index * spacing));
    ink.fillStyle = '#8b3644';
    ink.font = 'bold 45px Georgia';
    ink.fillText(letter.closing[0], 460, 946, 700);
    ink.font = 'italic 40px Georgia';
    ink.fillText(letter.closing[1], 460, 998, 700);
    inkCoverage.clearRect(0, 0, 46, 54);
    inkCoverage.drawImage(ink.canvas, 0, 0, 46, 54);
    const pixels = inkCoverage.getImageData(0, 0, 46, 54).data;
    inkSamples = [];
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] >= 29) inkSamples.push(i);
    }
  }
  printLetter(letters[0]);

  const paperMap = texture(surface);
  const paper = new T.PlaneGeometry(width, length, 32, 44);
  const points = paper.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i) / (width / 2);
    const y = points.getY(i) / (length / 2);
    const center = Math.max(0, 1 - x * x) * Math.max(0, 1 - y * y);
    points.setZ(i, -.062 * center ** 2 + .01 * Math.sin(y * 5 + x * 2) * center);
  }
  paper.computeVertexNormals();
  const flat = points.array.slice();
  const pageOnDesk = mesh(room, paper, material('#fff5e9', { map: paperMap, side: T.DoubleSide }), 0, paperY, 0);
  pageOnDesk.rotation.x = -Math.PI / 2;

  function traceHeart(x, y, progress) {
    const end = Math.max(1, Math.floor(progress * 72));
    surface.beginPath();
    let px, py;
    for (let i = 0; i <= end; i++) {
      const t = Math.PI * 2 * i / 72;
      const jitter = .7 * Math.sin(i * 4.2) + .6 * Math.sin(i * 1.8);
      px = x + 2.12 * 16 * Math.sin(t) ** 3 + jitter;
      py = y - 2.12 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + jitter;
      if (i === 0) surface.moveTo(px, py);
      else surface.lineTo(px, py);
    }
    return end < 72 ? [px, py] : null;
  }
  function drawHearts(progress) {
    const corners = [[101, 102], [819, 102], [819, 990], [101, 990]];
    surface.save();
    surface.lineCap = 'round';
    surface.lineJoin = 'round';
    corners.forEach(([x, y], index) => {
      const portion = T.MathUtils.clamp(progress - index * .14, 0, 1);
      if (portion <= 0) return;
      const tracing = traceHeart(x, y, portion);
      surface.lineWidth = 10;
      surface.strokeStyle = '#a3441aa0';
      surface.shadowColor = '#6a1e11b9';
      surface.shadowBlur = 13;
      surface.stroke();
      surface.shadowBlur = 0;
      surface.lineWidth = 4.2;
      surface.strokeStyle = '#462419';
      surface.stroke();
      if (tracing) {
        const [tipX, tipY] = tracing;
        const ember = surface.createRadialGradient(tipX, tipY, 0, tipX, tipY, 17);
        ember.addColorStop(0, '#fff0b2');
        ember.addColorStop(.2, '#ffad4d');
        ember.addColorStop(.48, '#ff591a99');
        ember.addColorStop(1, '#ec490000');
        surface.fillStyle = ember;
        surface.fillRect(tipX - 17, tipY - 17, 34, 34);
      }
    });
    surface.restore();
  }
  function drawPaper(glowX, glowY, glow, hearts = 0) {
    visible.clearRect(0, 0, 920, 1090);
    visible.globalCompositeOperation = 'source-over';
    visible.drawImage(ink.canvas, 0, 0);
    visible.globalCompositeOperation = 'destination-in';
    visible.drawImage(reveal.canvas, 0, 0);
    surface.drawImage(sheet.canvas, 0, 0);
    if (glow > .01) {
      const warmth = surface.createRadialGradient(glowX, glowY, 0, glowX, glowY, 193);
      warmth.addColorStop(0, 'rgba(255,208,122,' + glow * .93 + ')');
      warmth.addColorStop(.13, 'rgba(255,180,70,' + glow * .80 + ')');
      warmth.addColorStop(.45, 'rgba(252,132,45,' + glow * .37 + ')');
      warmth.addColorStop(1, '#ff842d00');
      surface.globalCompositeOperation = 'screen';
      surface.fillStyle = warmth;
      surface.fillRect(glowX - 193, glowY - 193, 386, 386);
      surface.globalCompositeOperation = 'source-over';
    }
    surface.drawImage(visible.canvas, 0, 0);
    if (hearts > 0) drawHearts(hearts);
    paperMap.needsUpdate = true;
  }
  drawPaper();
  const shadow = canvas(256, 256);
  const shade = shadow.createRadialGradient(128, 128, 22, 128, 128, 123);
  shade.addColorStop(0, '#080405cf');
  shade.addColorStop(1, '#08040500');
  shadow.fillStyle = shade;
  shadow.fillRect(0, 0, 256, 256);
  const softShade = mesh(room, new T.PlaneGeometry(5.8, 6.8), new T.MeshBasicMaterial({ map: texture(shadow), transparent: true, opacity: .45, depthWrite: false }), .18, .014, .15);
  softShade.rotation.x = -Math.PI / 2;
  softShade.castShadow = false;

  const candle = new T.Group();
  room.add(candle);
  mesh(candle, new T.CylinderGeometry(.3, .36, .075, 40), material('#9b653f', { metalness: .62, roughness: .31 }), 0, .05, 0);
  mesh(candle, new T.CylinderGeometry(.19, .22, .265, 40), material('#f8d9a8', { roughness: .55 }), 0, .21, 0);
  mesh(candle, new T.CylinderGeometry(.015, .019, .089, 10), material('#432921'), 0, .374, 0);
  const flame = new T.Group();
  candle.add(flame);
  flame.position.y = .52;
  mesh(flame, new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: '#ffae54', toneMapped: false }), 0, 0, 0).scale.set(.067, .158, .058);
  mesh(flame, new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: '#fff2bd', toneMapped: false }), 0, -.023, .032).scale.set(.04, .08, .034);
  const haloCanvas = canvas(128, 128);
  const haloFill = haloCanvas.createRadialGradient(64, 64, 0, 64, 64, 64);
  haloFill.addColorStop(0, '#ffcb6b9f');
  haloFill.addColorStop(.27, '#ff99354f');
  haloFill.addColorStop(1, '#ff6a2300');
  haloCanvas.fillStyle = haloFill;
  haloCanvas.fillRect(0, 0, 128, 128);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: texture(haloCanvas), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  candle.add(halo);
  halo.position.y = .55;
  halo.scale.setScalar(1.3);
  candle.traverse(object => { object.castShadow = false; });

  const vapor = canvas(128, 128);
  for (let i = 0; i < 21; i++) {
    const x = 32 + random() * 64;
    const y = 26 + random() * 75;
    const radius = 11 + random() * 19;
    const mist = vapor.createRadialGradient(x, y, 0, x, y, radius);
    mist.addColorStop(0, '#eee2d84d');
    mist.addColorStop(.42, '#e3d9ce25');
    mist.addColorStop(1, '#d9ccbe00');
    vapor.fillStyle = mist;
    vapor.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  const vaporMap = texture(vapor);
  const smoke = Array.from({ length: 28 }, () => {
    const sprite = new T.Sprite(new T.SpriteMaterial({ map: vaporMap, transparent: true, depthWrite: false }));
    sprite.visible = false;
    room.add(sprite);
    return { sprite, born: -10 };
  });
  let nextPuff = 0, lastPuff = -2;
  function emitSmoke(time, x, z) {
    const puff = smoke[nextPuff];
    nextPuff = (nextPuff + 1) % smoke.length;
    puff.born = time;
    puff.x = x;
    puff.z = z;
    puff.direction = random() * 2 - 1;
    puff.sprite.visible = true;
  }
  function animateSmoke(time) {
    for (const puff of smoke) {
      const age = time - puff.born;
      if (age >= 2.15) {
        puff.sprite.visible = false;
        continue;
      }
      const sway = Math.sin(age * 3.1 + puff.direction) - Math.sin(puff.direction);
      puff.sprite.position.set(puff.x + sway * .16 + age * .13, paperY + .08 + age * .48, puff.z + puff.direction * age * .13);
      puff.sprite.scale.set(.31 + age * .37, .43 + age * .34, 1);
      puff.sprite.material.rotation = sway * .34;
      puff.sprite.material.opacity = Math.min(1, age * 11) * (1 - age / 2.15) ** 1.45 * .86;
    }
  }

  // Each petal has a colored center vein and a rolled, asymmetric edge.
  function petalGeometry(kind) {
    const geometry = new T.PlaneGeometry(1, 1, 22, 28);
    const vertices = geometry.attributes.position;
    const colors = [];
    const rose = kind === 'rose';
    const lily = kind === 'lily';
    for (let i = 0; i < vertices.count; i++) {
      const u = vertices.getX(i) * 2;
      const v = vertices.getY(i) + .5;
      const breadth = rose ? Math.sin(Math.PI * v ** 1.65) ** .43 : Math.sin(Math.PI * v ** (lily ? .84 : 1.28)) ** .65;
      const wave = Math.sin(8 * u + 3 * v) * (.02 + .04 * u * u) * v ** 3;
      const x = u * (.017 + .49 * breadth) + (rose ? .11 * v * v : .04 * Math.sin(v * Math.PI));
      const y = v + (rose ? -.12 * Math.abs(u) * v ** 2 : wave);
      const curl = rose ? .32 * v ** 3 - .16 * v : lily ? -.3 * v ** 4 + .17 * v : .5 * Math.sin(Math.PI * v * .84);
      const z = curl + (.16 + .12 * v) * u * u * breadth + wave;
      vertices.setXYZ(i, x, y, z);
      const vein = Math.exp(-Math.abs(u) * 23) * (1 - v) * .13;
      const edge = Math.abs(u) ** 3 * .19;
      const variation = Math.cos(22 * u + 5 * v) * .028;
      const brightness = .75 + .23 * v + edge + vein + variation;
      colors.push(brightness, brightness * (.78 + .18 * v), brightness * (.81 + .15 * v));
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return geometry;
  }
  const tulipPetal = petalGeometry('tulip');
  const lilyPetal = petalGeometry('lily');
  const rosePetal = petalGeometry('rose');
  const petalFinish = { side: T.DoubleSide, vertexColors: true, roughness: .54 };
  const tulipColors = ['#e98b9e', '#d66c89', '#f4a6aa'].map(color => material(color, petalFinish));
  const roseColors = ['#9d2547', '#bf3b5c', '#d45070', '#ae3856'].map(color => material(color, petalFinish));
  const ivories = ['#ebcdbf', '#ffebdd', '#f9e1cc'].map(color => material(color, petalFinish));
  const leaf = material('#587148', { side: T.DoubleSide, vertexColors: true });
  const stemMaterial = material('#556845');
  const pollen = material('#ad5f36');
  function flower(x, z, dx, dz, size, lily) {
    const tip = new T.Vector3(x, .42, z);
    const end = new T.Vector3(x + dx, .08, z + dz);
    const bent = end.clone().lerp(tip, .53).add(new T.Vector3(.13, -.05, -.07));
    const path = new T.CatmullRomCurve3([end, bent, tip]);
    mesh(room, new T.TubeGeometry(path, 16, .026, 8), stemMaterial, 0, 0, 0);
    for (const fraction of [.27, .55, .71]) {
      const p = path.getPoint(fraction);
      const blade = mesh(room, lilyPetal, leaf, p.x, p.y, p.z);
      blade.rotation.set(-1.45, .23, (fraction - .47) * 8);
      blade.scale.set(.28, .77 + fraction * .48, .45);
    }
    const bloom = new T.Group();
    room.add(bloom);
    bloom.position.copy(tip);
    const direction = lily ? new T.Vector3(.12, 1, .36) : new T.Vector3(-dx * .32, .95, -.83);
    bloom.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
    for (let i = 0; i < 6; i++) {
      const orbit = new T.Group();
      orbit.rotation.y = i * Math.PI / 3 + (i % 2) * .055;
      bloom.add(orbit);
      const petal = mesh(orbit, lily ? lilyPetal : tulipPetal, lily ? ivories[i % 3] : tulipColors[i % 3], 0, 0, lily ? .018 : .021);
      petal.rotation.x = lily ? 1.19 + (i % 2) * .14 : -.03 + (i % 2) * .1;
      petal.scale.set(size * (lily ? .55 : .75), size * (lily ? 1.04 : .85) * (i % 2 ? 1 : .88), size * (lily ? .46 : .61));
      if (lily) {
        const stalk = mesh(orbit, new T.CylinderGeometry(.009, .012, size * .33, 8), ivories[0], 0, size * .14, size * .094);
        stalk.rotation.x = .44;
        mesh(orbit, new T.SphereGeometry(.046, 12, 8), pollen, 0, size * .30, size * .17).scale.set(.56, .67, 1.28);
      }
    }
  }
  flower(-3.55, -2.41, -.5, 2.72, .78, true);
  flower(-3.65, -1.42, -.34, 1.72, .78, false);
  flower(-4.15, -2.48, .15, 2.78, .66, false);
  flower(3.76, 2.64, .62, -2.22, .83, true);
  flower(4.24, 1.86, .14, -1.44, .8, false);
  flower(4.49, 2.57, -.11, -2.15, .69, false);
  for (let i = 0; i < 24; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * (2.75 + random() * 2.55);
    const z = (random() - .5) * 7.3;
    const size = .18 + random() * .32;
    if (Math.abs(x - stackX) < 1.03 && Math.abs(z - stackZ) < 1.19) continue;
    const fallen = new T.Group();
    fallen.position.set(x, .024, z);
    fallen.rotation.y = random() * Math.PI * 2;
    room.add(fallen);
    const petal = mesh(fallen, rosePetal, roseColors[i % 4], 0, 0, 0);
    petal.rotation.x = -Math.PI / 2 + random() * .23;
    petal.scale.set(size, size * .88, size * .7);
  }

  const cursor = new T.Vector3(0, paperY, length / 2 + .53);
  const drift = cursor.clone();
  const ray = new T.Raycaster();
  const level = new T.Plane(new T.Vector3(0, 1, 0), -paperY);
  const stackLevel = new T.Plane(new T.Vector3(0, 1, 0), -.1);
  const hit = new T.Vector3();
  let activePointer = null, movingWithKeys = false;
  let lastStroke = 0, lastCheck = 0, glow = 0, finalHeartsDrawn = false;
  const initialHint = hint.textContent;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stored = [];
  const labelWorld = new T.Vector3();
  let transfer = null, finished = false, aspect = 1, viewHeight = 0;
  readButton.hidden = true;
  function releaseCandle() {
    if (activePointer !== null && stage.hasPointerCapture(activePointer)) stage.releasePointerCapture(activePointer);
    activePointer = null;
    movingWithKeys = false;
  }
  function clearReveal() {
    releaseCandle();
    heartStart = null;
    finalHeartsDrawn = false;
    glow = 0;
    nextButton.hidden = true;
    hint.textContent = initialHint;
    for (const puff of smoke) puff.born = -10;
    reveal.clearRect(0, 0, 920, 1090);
    cursor.set(0, paperY, length / 2 + .53);
    drift.copy(cursor);
    drawPaper();
  }
  function displayCurrentLetter() {
    chapter.textContent = 'Carta ' + (letterIndex + 1) + ' de ' + letters.length;
    readButton.textContent = 'Leer la carta';
    readButton.hidden = true;
    showLetterCopy();
    printLetter(letters[letterIndex]);
    clearReveal();
    pageOnDesk.visible = true;
  }
  function disposeRoll(roll) {
    roll.removeFromParent();
    roll.geometry.dispose();
    roll.material.map.dispose();
    roll.material.dispose();
  }
  function beginTransfer() {
    if (nextButton.hidden || transfer || finished) return;
    releaseCandle();
    nextButton.hidden = true;
    readButton.hidden = true;
    hint.textContent = 'Guardando la carta en el jarrón…';
    const snapshot = canvas(920, 1090);
    snapshot.drawImage(surface.canvas, 0, 0);
    const roll = mesh(room, paper.clone(), material('#fff5e9', { map: texture(snapshot), side: T.DoubleSide }), 0, paperY, 0);
    roll.rotation.x = -Math.PI / 2;
    roll.frustumCulled = false;
    roll.castShadow = false;
    pageOnDesk.visible = false;
    transfer = { start: performance.now() / 1000, roll, arrived: false };
    renderer.shadowMap.needsUpdate = true;
  }
  nextButton.onclick = beginTransfer;
  function ease(t) {
    const p = T.MathUtils.clamp(t, 0, 1);
    return p * p * (3 - 2 * p);
  }
  function curlSheet(roll, amount) {
    const vertices = roll.geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = points.getX(i), y = points.getY(i);
      const fraction = x / width + .5;
      const fold = Math.max(0, fraction - (1 - amount));
      const radius = .083 + .021 * (1 - fraction) + .33 * (1 - amount) ** 2;
      const angle = fold * Math.PI * 4.8;
      const edge = width * (.5 - amount);
      const curledX = Math.min(x, edge) + radius * Math.sin(angle) + width * .5 * amount ** 2;
      vertices.setXYZ(i, curledX, y * (1 - .67 * amount),
        points.getZ(i) * (1 - amount) + radius * (1 - Math.cos(angle)));
    }
    vertices.needsUpdate = true;
    roll.geometry.computeVertexNormals();
  }
  function animateTransfer(time) {
    const { roll, start } = transfer;
    const elapsed = Math.max(0, time - start) * (reducedMotion.matches ? 9 : 1);
    const curled = ease(elapsed / .93);
    if (!transfer.curled) {
      curlSheet(roll, curled);
      transfer.curled = curled === 1;
    }
    const flight = ease((elapsed - .78) / 1.12);
    const drop = ease((elapsed - 1.82) / .52);
    const offsetX = [-.105, .105, -.105, .105][letterIndex];
    const offsetZ = [-.105, -.105, .105, .105][letterIndex];
    const depth = [1.10, 1.17, 1.31, 1.23][letterIndex];
    roll.position.set((jarX + offsetX) * flight,
      paperY + .4 * curled + .94 * flight + Math.sin(flight * Math.PI) * .46 - depth * drop,
      (jarZ + offsetZ) * flight);
    roll.rotation.x = -Math.PI / 2 * (1 - flight) + [-.04, -.07, .07, .12][letterIndex] * flight;
    roll.rotation.y = flight * (letterIndex * .42 - .17);
    if (elapsed < 2.34) return;
    if (!transfer.arrived) {
      transfer.arrived = true;
      roll.castShadow = true;
      stored.push(roll);
      renderer.shadowMap.needsUpdate = true;
      if (letterIndex === letters.length - 1) {
        transfer = null;
        finished = true;
        chapter.textContent = 'Cuatro cartas para ti';
        hint.textContent = 'Dana, todo mi amor quedó guardado aquí.';
        readButton.textContent = 'Leer las cuatro cartas';
        readButton.hidden = false;
        showLetterCopy(letters.map((letter, index) => index));
        readButton.focus({ preventScroll: true });
        return;
      }
      stack[stack.length - 1 - letterIndex].visible = false;
      incoming.visible = true;
    }
    const slide = ease((elapsed - 2.34) / .88);
    incoming.position.set(stackX * (1 - slide), .12 + (paperY - .12) * slide + Math.sin(slide * Math.PI) * .66, stackZ * (1 - slide));
    incoming.rotation.x = -Math.PI / 2 + Math.sin(slide * Math.PI) * .29;
    incoming.rotation.z = .14 * (1 - slide);
    incoming.scale.setScalar(T.MathUtils.lerp(stackScale, 1, slide));
    if (slide === 1) {
      incoming.visible = false;
      transfer = null;
      letterIndex++;
      displayCurrentLetter();
      stage.focus({ preventScroll: true });
      renderer.shadowMap.needsUpdate = true;
    }
  }

  function move(event) {
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    const touchLift = event.pointerType === 'touch' ? 24 : 0;
    const y = 1 - (event.clientY - bounds.top - touchLift) / bounds.height * 2;
    ray.setFromCamera({ x, y }, camera);
    if (ray.ray.intersectPlane(level, hit)) {
      cursor.x = T.MathUtils.clamp(hit.x, -width / 2 - .25, width / 2 + .25);
      cursor.z = T.MathUtils.clamp(hit.z, -length / 2 - .2, length / 2 + .55);
    }
  }
  stage.onpointerdown = event => {
    if (event.target === nextButton || event.button !== 0) return;
    if (!nextButton.hidden && letterIndex < letters.length - 1) {
      const bounds = stage.getBoundingClientRect();
      ray.setFromCamera({
        x: 2 * (event.clientX - bounds.left) / bounds.width - 1,
        y: 1 - 2 * (event.clientY - bounds.top) / bounds.height
      }, camera);
      if (ray.ray.intersectPlane(stackLevel, hit) && Math.abs(hit.x - stackX) < .92 && Math.abs(hit.z - stackZ) < 1.1) {
        beginTransfer();
      }
      return;
    }
    if (transfer || finished || heartStart !== null || activePointer !== null || event.button !== 0) return;
    activePointer = event.pointerId;
    movingWithKeys = false;
    stage.setPointerCapture(activePointer);
    move(event);
  };
  stage.onpointermove = event => { if (activePointer === event.pointerId) move(event); };
  stage.onlostpointercapture = () => {
    activePointer = null;
    if (heartStart === null && !transfer && !finished) checkCoverage(performance.now() / 1000);
  };
  stage.onblur = () => { movingWithKeys = false; };
  stage.onkeydown = event => {
    if (event.target === nextButton || transfer || finished || heartStart !== null) return;
    const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!direction) return;
    event.preventDefault();
    cursor.x = T.MathUtils.clamp(cursor.x + direction[0] * .28, -width / 2, width / 2);
    cursor.z = T.MathUtils.clamp(cursor.z + direction[1] * .28, -length / 2, length / 2);
    movingWithKeys = true;
  };
  document.querySelector('#reset').onclick = () => {
    if (transfer && !transfer.arrived) disposeRoll(transfer.roll);
    stored.splice(0).forEach(disposeRoll);
    transfer = null;
    finished = false;
    incoming.visible = false;
    stack.forEach(page => { page.visible = true; });
    letterIndex = 0;
    displayCurrentLetter();
    renderer.shadowMap.needsUpdate = true;
  };

  new ResizeObserver(() => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    renderer.setSize(w, h, false);
  }).observe(stage);
  function frameDesk() {
    const wide = heartStart !== null || transfer || finished;
    const full = isImmersive();
    const closeWidth = full && portrait.matches ? 5.33 : 6.15;
    const minHeight = full && shortLandscape.matches ? (transfer || finished ? 6.2 : 5.48) : 7.28;
    const target = Math.max(minHeight, (wide ? 11.6 : closeWidth) / aspect);
    viewHeight = !viewHeight || reducedMotion.matches ? target : T.MathUtils.lerp(viewHeight, target, .115);
    camera.top = viewHeight / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.near = .1;
    camera.far = 50;
    camera.updateProjectionMatrix();
    if (!nextButton.hidden) {
      const last = letterIndex === letters.length - 1;
      labelWorld.set(last ? 0 : stackX, .22, last ? length / 2 + .42 : stackZ).project(camera);
      nextButton.style.left = T.MathUtils.clamp((labelWorld.x + 1) * 50, 16, 84) + '%';
      nextButton.style.top = T.MathUtils.clamp((1 - labelWorld.y) * 50, 12, 89) + '%';
    }
  }
  function checkCoverage(time) {
    coverage.clearRect(0, 0, 46, 54);
    coverage.drawImage(reveal.canvas, 0, 0, 46, 54);
    const pixels = coverage.getImageData(0, 0, 46, 54).data;
    let legible = 0;
    for (const index of inkSamples) {
      if (pixels[index] >= 101) legible++;
    }
    const progress = inkSamples.length ? legible / inkSamples.length : 0;
    if (progress >= .91) {
      reveal.fillStyle = '#000';
      reveal.fillRect(0, 0, 920, 1090);
      heartStart = time;
      releaseCandle();
      hint.textContent = 'La carta ya se puede leer completa.';
    } else if (progress > .049) {
      const percent = Math.floor(progress * 20) * 5;
      const message = percent + '% de la carta descubierto. Pasa la vela por las zonas más claras.';
      if (hint.textContent !== message) hint.textContent = message;
    }
  }
  function frame(milliseconds) {
    const time = milliseconds / 1000;
    if (transfer) animateTransfer(time);
    frameDesk();
    drift.lerp(cursor, reducedMotion.matches ? 1 : .32);
    candle.position.set(drift.x, .013, drift.z);
    flame.rotation.z = reducedMotion.matches ? 0 : .13 * Math.sin(time * 15) + .08 * Math.sin(time * 23);
    flame.scale.y = reducedMotion.matches ? 1 : 1 + .1 * Math.sin(time * 17);
    light.position.set(drift.x, .72, drift.z);
    light.intensity = reducedMotion.matches ? 3.95 : 3.95 + .35 * Math.sin(time * 18);
    const x = (drift.x / width + .5) * 920;
    const y = (drift.z / length + .5) * 1090;
    const heating = heartStart === null && !transfer && !finished && (activePointer !== null || movingWithKeys)
      && x >= 0 && x <= 920 && y >= 0 && y <= 1090;
    soundOfHeat(heating);
    if (milliseconds - lastStroke >= 31) {
      lastStroke = milliseconds;
      const needsFade = glow > .009;
      glow = heating ? Math.min(1, glow + .21) : glow * .73;
      if (heating) {
        const heat = reveal.createRadialGradient(x, y, 20, x, y, 137);
        heat.addColorStop(0, '#0000001f');
        heat.addColorStop(.51, '#00000012');
        heat.addColorStop(1, '#00000000');
        reveal.fillStyle = heat;
        reveal.fillRect(x - 137, y - 137, 274, 274);
        if (!reducedMotion.matches && time - lastPuff > .145) {
          lastPuff = time;
          emitSmoke(time, drift.x, drift.z);
        }
        if (heartStart === null && time - lastCheck > .43) {
          lastCheck = time;
          checkCoverage(time);
        }
      }
      const hearts = heartStart === null ? 0 : reducedMotion.matches ? 1.43 : Math.min(1.43, (time - heartStart) / 2.1);
      if (heating || needsFade || (heartStart !== null && !finalHeartsDrawn)) {
        const flicker = reducedMotion.matches ? 1 : .91 + .08 * Math.sin(time * 20);
        drawPaper(x, y, glow * flicker, hearts);
        finalHeartsDrawn = hearts >= 1.43;
        if (finalHeartsDrawn && !transfer && !finished) {
          const last = letterIndex === letters.length - 1;
          nextButton.textContent = last ? 'Guardar la última' : 'Siguiente';
          nextButton.hidden = false;
          readButton.hidden = false;
          hint.textContent = last ? 'Guarda la última carta en el jarrón.' : 'Toca «Siguiente» en la pila para abrir otra carta.';
        }
      }
    }
    animateSmoke(time);
    renderer.render(room, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
