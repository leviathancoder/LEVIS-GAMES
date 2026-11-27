const canvas = document.querySelector('#game-canvas');
const ctx = canvas.getContext('2d');
const modal = document.querySelector('#game-modal');
const titleEl = document.querySelector('#game-title');
const kickerEl = document.querySelector('#game-kicker');
const instructionsEl = document.querySelector('#game-instructions');
const statsEl = document.querySelector('#game-stats');
const toastEl = document.querySelector('#canvas-toast');
const controlNoteEl = document.querySelector('#control-note');
const startBtn = document.querySelector('#start-game');
const resetBtn = document.querySelector('#reset-game');
const closeBtn = document.querySelector('#close-game');

const W = canvas.width;
const H = canvas.height;
const keys = new Set();
let activeGame = null;
let raf = 0;
let lastTime = 0;
let gameState = null;

const configs = {
  runner: {
    kicker: '01 / ENDLESS RUNNER', title: 'TRACK//SHIFT',
    instructions: 'Arrow keys switch lanes. Space jumps. Collect red dots and clear the barriers before the track catches you.',
    controls: '← → lane shift · SPACE jump',
  },
  stillframe: {
    kicker: '02 / TACTICAL PUZZLE', title: 'STILLFRAME',
    instructions: 'WASD or arrow keys move. The room only advances while you move. Reach the exit before a watcher reaches you.',
    controls: 'WASD / ARROWS move · release to freeze',
  },
  bike: {
    kicker: '03 / STUNT TIME TRIAL', title: 'REDLINE RALLY',
    instructions: 'Hold → to throttle. Use ↑ and ↓ to balance in the air. Land cleanly and finish before your crash counter fills.',
    controls: '→ throttle · ← brake · ↑ ↓ balance',
  },
  blocks: {
    kicker: '04 / BUILD PUZZLE', title: 'BLOCK//BUILD',
    instructions: 'Click the squares to match the blueprint. Fill the exact target shape, then lock it in with CHECK BUILD.',
    controls: 'CLICK squares · CHECK BUILD',
  },
};

function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
function rand(min, max) { return min + Math.random() * (max - min); }
function lerp(a, b, t) { return a + (b - a) * t; }
function clear(color = '#171719') { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); }
function text(value, x, y, size, color = '#fffdf9', align = 'left', weight = 800) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px Inter, system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(value, x, y);
}
function rect(x, y, w, h, color, radius = 0) {
  ctx.fillStyle = color;
  if (!radius) { ctx.fillRect(x, y, w, h); return; }
  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
}
function line(points, color, width = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => ctx.lineTo(x, y)); ctx.stroke();
}
function setToast(message, visible = true) { toastEl.textContent = message; toastEl.classList.toggle('hidden', !visible); }
function setStats(value) { statsEl.textContent = value; }
function activeKeys() { return keys.size > 0; }

function openGame(name) {
  activeGame = name;
  const config = configs[name];
  titleEl.textContent = config.title;
  kickerEl.textContent = config.kicker;
  instructionsEl.textContent = config.instructions;
  controlNoteEl.textContent = config.controls;
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  resetGame();
  startBtn.focus();
}
function closeGame() {
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  stopLoop();
  activeGame = null;
}
function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
function startLoop() { stopLoop(); lastTime = performance.now(); raf = requestAnimationFrame(loop); }
function loop(now) {
  if (!activeGame || !gameState) return;
  const dt = clamp(now - lastTime, 0, 45); lastTime = now;
  if (gameState.running) update(dt);
  draw();
  raf = requestAnimationFrame(loop);
}
function beginGame() {
  if (!gameState) return;
  gameState.running = true;
  gameState.over = false;
  startBtn.textContent = 'PAUSE GAME Ⅱ';
  setToast('', false);
  startLoop();
}
function pauseGame() {
  if (!gameState) return;
  gameState.running = !gameState.running;
  startBtn.innerHTML = gameState.running ? 'PAUSE GAME <span>Ⅱ</span>' : 'RESUME GAME <span>↗</span>';
  setToast(gameState.running ? '' : 'PAUSED', !gameState.running);
}
function resetGame() {
  stopLoop();
  gameState = activeGame === 'runner' ? makeRunner() : activeGame === 'stillframe' ? makeStillframe() : activeGame === 'bike' ? makeBike() : makeBlocks();
  startBtn.innerHTML = activeGame === 'blocks' ? 'CHECK BUILD <span>✓</span>' : 'START GAME <span>↗</span>';
  setToast('PRESS START TO DROP IN', true);
  draw();
}
function endGame(message) {
  gameState.running = false;
  gameState.over = true;
  startBtn.innerHTML = 'PLAY AGAIN <span>↗</span>';
  setToast(message, true);
}

function makeRunner() {
  return { type: 'runner', running: false, over: false, lane: 1, jump: 0, jumpVelocity: 0, distance: 0, score: 0, coins: 0, lives: 3, spawn: 0, coinSpawn: .4, obstacles: [], pickups: [] };
}
function runnerLaneX(lane) { return 335 + lane * 145; }
function runnerJump() {
  if (!gameState || activeGame !== 'runner' || !gameState.running) return;
  if (gameState.jump <= 1) gameState.jumpVelocity = 590;
}
function runnerShift(dir) { if (gameState?.running) gameState.lane = clamp(gameState.lane + dir, 0, 2); }
function updateRunner(dt) {
  const s = gameState; const sec = dt / 1000;
  s.distance += sec * (0.45 + Math.min(s.score / 9000, .5)); s.score += sec * 22;
  s.spawn -= sec; s.coinSpawn -= sec;
  if (s.spawn <= 0) { s.obstacles.push({ lane: Math.floor(rand(0, 3)), z: 0, hit: false }); s.spawn = rand(.85, 1.35) * Math.max(.58, 1 - s.score / 5000); }
  if (s.coinSpawn <= 0) { s.pickups.push({ lane: Math.floor(rand(0, 3)), z: 0, taken: false }); s.coinSpawn = rand(.42, .8); }
  s.obstacles.forEach(item => item.z += sec * (0.48 + Math.min(s.score / 10000, .45)));
  s.pickups.forEach(item => item.z += sec * (0.48 + Math.min(s.score / 10000, .45)));
  s.obstacles = s.obstacles.filter(item => item.z < 1.15);
  s.pickups = s.pickups.filter(item => item.z < 1.1 && !item.taken);
  if (s.jump > 0 || s.jumpVelocity > 0) { s.jump += s.jumpVelocity * sec; s.jumpVelocity -= 1450 * sec; if (s.jump <= 0) { s.jump = 0; s.jumpVelocity = 0; } }
  s.obstacles.forEach(item => {
    if (!item.hit && item.z > .83 && item.z < .98 && item.lane === s.lane && s.jump < 70) {
      item.hit = true; s.lives -= 1; s.score = Math.max(0, s.score - 75); if (s.lives <= 0) endGame('TRACK ENDED — PRESS PLAY AGAIN');
    }
  });
  s.pickups.forEach(item => { if (item.z > .85 && item.z < 1 && item.lane === s.lane && s.jump < 160) { item.taken = true; s.coins += 1; s.score += 100; } });
  setStats(`SCORE ${Math.floor(s.score).toString().padStart(4, '0')}  ·  COINS ${s.coins}  ·  LIVES ${'●'.repeat(s.lives)}${'○'.repeat(3-s.lives)}`);
}
function drawRunner() {
  clear('#171719');
  rect(0, 0, W, 280, '#f6f4f0');
  for (let i = 0; i < 7; i++) rect(0, i * 36, W, 1, 'rgba(23,23,25,.08)');
  text('TRACK//SHIFT', 28, 30, 12, '#e21d38', 'left', 900); text('DISTANCE ' + Math.floor(gameState.distance * 100).toString().padStart(4, '0'), W - 28, 30, 10, '#5a5655', 'right', 800);
  ctx.fillStyle = '#282629'; ctx.beginPath(); ctx.moveTo(250, 255); ctx.lineTo(710, 255); ctx.lineTo(930, 540); ctx.lineTo(30, 540); ctx.closePath(); ctx.fill();
  line([[250,255],[30,540]], '#e21d38', 4); line([[710,255],[930,540]], '#e21d38', 4);
  for (let i = 0; i <= 3; i++) { const xTop = 250 + i * 153; const xBottom = 30 + i * 300; line([[xTop,255],[xBottom,540]], 'rgba(255,253,249,.26)', 2); }
  for (let i = 0; i < 5; i++) { const y = 282 + i * 55; const t = (y - 255) / 285; const left = lerp(250, 30, t); const right = lerp(710, 930, t); line([[left,y],[right,y]], 'rgba(255,253,249,.16)', 2); }
  gameState.obstacles.forEach(item => { const z = item.z; const x = lerp(333 + item.lane * 145, 260 + item.lane * 300, z); const y = lerp(267, 470, z); const size = lerp(13, 55, z); rect(x-size/2, y-size, size, size, item.hit ? '#5a5655' : '#e21d38', 2); rect(x-size/2+size*.2, y-size*.72, size*.6, 4, '#fffdf9'); });
  gameState.pickups.forEach(item => { const z = item.z; const x = lerp(333 + item.lane * 145, 260 + item.lane * 300, z); const y = lerp(267, 420, z) - Math.sin(performance.now()/160) * 6; const size = lerp(6, 16, z); ctx.fillStyle = '#fffdf9'; ctx.beginPath(); ctx.arc(x,y,size,0,Math.PI*2); ctx.fill(); ctx.fillStyle = '#e21d38'; ctx.beginPath(); ctx.arc(x,y,size*.45,0,Math.PI*2); ctx.fill(); });
  const px = 260 + gameState.lane * 300; const py = 468 - gameState.jump; ctx.save(); ctx.translate(px, py); ctx.rotate(Math.sin(performance.now()/90)*.04); rect(-23,-47,46,47,'#e21d38',4); rect(-17,-72,34,27,'#fffdf9',3); rect(-10,-65,19,7,'#171719',2); rect(-34,-3,68,10,'#fffdf9',5); ctx.restore();
  text('SPACE / JUMP', W/2, H - 18, 10, 'rgba(255,253,249,.68)', 'center', 800);
}

function makeStillframe() {
  return { type: 'stillframe', running: false, over: false, x: 94, y: 270, time: 0, score: 1000, enemies: [{x: 570,y:130,speed:.72},{x:720,y:395,speed:.54},{x:420,y:400,speed:.62}], exit: {x: 840, y: 270}, won: false };
}
function updateStillframe(dt) {
  const s = gameState; const sec = dt / 1000; const moving = activeKeys();
  if (moving) {
    let dx = 0, dy = 0; if (keys.has('ArrowRight') || keys.has('d')) dx += 1; if (keys.has('ArrowLeft') || keys.has('a')) dx -= 1; if (keys.has('ArrowDown') || keys.has('s')) dy += 1; if (keys.has('ArrowUp') || keys.has('w')) dy -= 1;
    const mag = Math.hypot(dx,dy) || 1; s.x = clamp(s.x + (dx/mag) * 205 * sec, 48, 912); s.y = clamp(s.y + (dy/mag) * 205 * sec, 48, 492); s.time += sec; s.score = Math.max(0, s.score - sec * 34);
    s.enemies.forEach(enemy => { const angle = Math.atan2(s.y - enemy.y, s.x - enemy.x); enemy.x += Math.cos(angle) * enemy.speed * 115 * sec; enemy.y += Math.sin(angle) * enemy.speed * 115 * sec; });
  }
  if (s.enemies.some(enemy => Math.hypot(s.x-enemy.x,s.y-enemy.y) < 27)) endGame('CAUGHT IN THE FRAME — TRY AGAIN');
  if (Math.hypot(s.x-s.exit.x,s.y-s.exit.y) < 34) { s.won = true; endGame('EXIT FOUND — CLEAN RUN'); }
  setStats(`${s.won ? 'CLEAR' : 'TIME ' + s.time.toFixed(1) + 's'}  ·  FOCUS ${Math.floor(s.score).toString().padStart(4,'0')}`);
}
function drawStillframe() {
  clear('#f6f4f0');
  for (let x=0; x<W; x+=40) line([[x,0],[x,H]], 'rgba(23,23,25,.09)', 1); for (let y=0; y<H; y+=40) line([[0,y],[W,y]], 'rgba(23,23,25,.09)', 1);
  rect(22,22,150,32,'#171719'); text('STILLFRAME',34,38,11,'#fffdf9','left',900); text(gameState.running ? (activeKeys() ? 'MOTION' : 'FROZEN') : 'READY', W-28,38,10, activeKeys() ? '#e21d38' : '#5a5655','right',900);
  ctx.setLineDash([7, 7]); ctx.strokeStyle='#e21d38'; ctx.lineWidth=2; ctx.strokeRect(790,220,100,100); ctx.setLineDash([]); text('EXIT',840,340,10,'#e21d38','center',900);
  gameState.enemies.forEach(enemy => { ctx.save(); ctx.translate(enemy.x,enemy.y); ctx.rotate(Math.PI/4); rect(-13,-13,26,26,'#171719',2); ctx.restore(); ctx.fillStyle='#e21d38'; ctx.beginPath(); ctx.arc(enemy.x,enemy.y,4,0,Math.PI*2); ctx.fill(); });
  ctx.save(); ctx.translate(gameState.x,gameState.y); rect(-14,-14,28,28,'#e21d38',3); rect(-5,-5,10,10,'#fffdf9',2); ctx.restore();
  text('MOVE = TIME  /  RELEASE = PAUSE', W/2, H-22, 10, '#5a5655','center',900);
}

function makeBike() { return { type:'bike', running:false, over:false, distance:0, speed:0, balance:0, crashes:0, elapsed:0, wobble:0 }; }
function bikeTerrain(x) { return 382 - Math.sin(x*.018)*30 - Math.sin(x*.047+1.4)*18 - Math.sin(x*.007)*44; }
function bikeSlope(x) { return -Math.cos(x*.018)*.54 - Math.cos(x*.047+1.4)*.85 - Math.cos(x*.007)*.31; }
function updateBike(dt) {
  const s=gameState, sec=dt/1000; const throttle=keys.has('ArrowRight'); const brake=keys.has('ArrowLeft');
  s.elapsed += sec; s.speed += (throttle ? 0.68 : -0.2) * sec; if (brake) s.speed -= .85*sec; s.speed = clamp(s.speed,0,1.24); s.distance += s.speed*sec*.16; s.wobble += sec;
  const target = bikeSlope(s.distance*10000) * .72; if (keys.has('ArrowUp')) s.balance -= 1.7*sec; if (keys.has('ArrowDown')) s.balance += 1.7*sec; s.balance += Math.sin(s.wobble*2.7)*.22*sec; s.balance = clamp(s.balance,-1.8,1.8);
  const airborne = Math.sin(s.distance*10000*.018) > .92; if (!airborne && Math.abs(s.balance-target)>1.2 && s.speed>.4) { s.crashes++; s.speed=0; s.balance=0; if(s.crashes>=3) endGame('THREE CRASHES — RESET THE RIDE'); }
  if (s.distance>=1) endGame('FINISH LINE — PERSONAL BEST');
  setStats(`${Math.min(100,Math.floor(s.distance*100))}%  ·  TIME ${s.elapsed.toFixed(1)}s  ·  CRASHES ${s.crashes}/3`);
}
function drawBike() {
  clear('#e21d38');
  rect(0,0,W,260,'#f6f4f0'); for(let y=25;y<260;y+=38) line([[0,y],[W,y]],'rgba(23,23,25,.08)',1);
  const offset=gameState.distance*10000; const ground=[]; for(let x=0;x<=W;x+=12) ground.push([x, bikeTerrain(x+offset*.15)]); line(ground,'#171719',5); ctx.fillStyle='#171719'; ctx.beginPath(); ctx.moveTo(0,ground[0][1]); ground.forEach(([x,y])=>ctx.lineTo(x,y)); ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath(); ctx.fill();
  text('REDLINE RALLY',28,31,12,'#e21d38','left',900); text('ARROWS TO BALANCE',W-28,31,10,'#5a5655','right',800);
  const bx=170, by=bikeTerrain(bx+offset*.15)-16; ctx.save(); ctx.translate(bx,by); ctx.rotate(gameState.balance*.18); ctx.strokeStyle='#fffdf9'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(-28,18,15,0,Math.PI*2); ctx.arc(29,18,15,0,Math.PI*2); ctx.stroke(); line([[-28,18],[-7,-7],[29,18],[-5,4],[-28,18],[-5,-7],[13,-8],[29,18]],'#e21d38',5); rect(-8,-22,17,12,'#fffdf9',3); ctx.restore();
  rect(28,H-46,250,7,'rgba(255,253,249,.28)'); rect(28,H-46,250*gameState.distance,7,'#fffdf9'); text('START',28,H-22,9,'rgba(255,253,249,.72)','left',900); text('FINISH',278,H-22,9,'rgba(255,253,249,.72)','right',900);
}

const targetCells = new Set(['1,1','2,1','3,1','4,1','5,1','6,1','7,1','8,1','2,2','5,2','8,2','2,3','5,3','8,3','2,4','5,4','8,4','2,5','3,5','4,5','5,5','6,5','7,5','8,5']);
function makeBlocks() { return { type:'blocks', running:false, over:false, cells:new Set(), checked:false, won:false }; }
function toggleBlockAt(event) {
  if (!gameState || activeGame !== 'blocks') return;
  const rectBounds=canvas.getBoundingClientRect(); const sx=W/rectBounds.width, sy=H/rectBounds.height; const x=(event.clientX-rectBounds.left)*sx, y=(event.clientY-rectBounds.top)*sy;
  const originX=112, originY=72, size=42; const col=Math.floor((x-originX)/size), row=Math.floor((y-originY)/size); if(col>=0&&col<12&&row>=0&&row<8) { const key=`${col},${row}`; gameState.cells.has(key) ? gameState.cells.delete(key) : gameState.cells.add(key); gameState.checked=false; draw(); }
}
function checkBlocks() { if(!gameState) return; gameState.checked=true; gameState.won = gameState.cells.size===targetCells.size && [...gameState.cells].every(cell=>targetCells.has(cell)); if(gameState.won) endGame('BLUEPRINT LOCKED — PERFECT BUILD'); else setToast('NOT YET — MATCH THE BLUEPRINT', true); draw(); }
function updateBlocks() { const hits=[...gameState.cells].filter(cell=>targetCells.has(cell)).length; setStats(`${hits}/${targetCells.size} TARGET CELLS  ·  ${gameState.cells.size} PLACED`); }
function drawBlocks() {
  clear('#171719'); rect(0,0,W,H,'#f6f4f0'); text('BLOCK//BUILD',28,30,12,'#e21d38','left',900); text('BLUEPRINT / 001',W-28,30,10,'#5a5655','right',900);
  const ox=112, oy=72, size=42; rect(ox-10,oy-10,12*size+20,8*size+20,'#171719'); for(let row=0;row<8;row++) for(let col=0;col<12;col++){ const key=`${col},${row}`, x=ox+col*size, y=oy+row*size; ctx.strokeStyle='rgba(255,253,249,.25)'; ctx.lineWidth=1; ctx.strokeRect(x,y,size,size); if(targetCells.has(key)){ctx.fillStyle='rgba(226,29,56,.2)';ctx.fillRect(x+4,y+4,size-8,size-8);} if(gameState.cells.has(key)){ctx.fillStyle='#e21d38';ctx.fillRect(x+5,y+5,size-10,size-10);ctx.fillStyle='#fffdf9';ctx.fillRect(x+13,y+13,8,8);} }
  rect(672,92,220,190,'#171719'); text('TARGET SHAPE',694,120,10,'#f7d8dc','left',900); targetCells.forEach(key=>{const [col,row]=key.split(',').map(Number); const x=694+col*15, y=145+row*15; rect(x,y,12,12,'#e21d38',1);}); text(gameState.checked?(gameState.won?'PERFECT':'KEEP GOING'):'CLICK TO BUILD',694,320,11,gameState.won?'#e21d38':'#5a5655','left',900); text('CLICK / PLACE / CHECK',W/2,H-22,10,'#5a5655','center',900); updateBlocks();
}

function update(dt) { if(activeGame==='runner') updateRunner(dt); else if(activeGame==='stillframe') updateStillframe(dt); else if(activeGame==='bike') updateBike(dt); else updateBlocks(); }
function draw() { if(activeGame==='runner') drawRunner(); else if(activeGame==='stillframe') drawStillframe(); else if(activeGame==='bike') drawBike(); else drawBlocks(); }

function handleKeyDown(event) {
  if (modal.getAttribute('aria-hidden') === 'true') return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','w','a','s','d'].includes(key)) event.preventDefault();
  if(key==='Escape') { closeGame(); return; }
  if(key==='p' && gameState?.running && activeGame!=='blocks') { pauseGame(); return; }
  if(activeGame==='runner') { if(key===' ') runnerJump(); if(key==='ArrowLeft') runnerShift(-1); if(key==='ArrowRight') runnerShift(1); }
  keys.add(key);
}
function handleKeyUp(event) { const key = event.key.length === 1 ? event.key.toLowerCase() : event.key; keys.delete(key); }

document.querySelectorAll('.launch-game').forEach(button => button.addEventListener('click', () => openGame(button.dataset.game)));
closeBtn.addEventListener('click', closeGame);
resetBtn.addEventListener('click', resetGame);
startBtn.addEventListener('click', () => { if(gameState?.over) resetGame(); if(activeGame==='blocks') { checkBlocks(); } else if(gameState?.running) pauseGame(); else beginGame(); });
canvas.addEventListener('pointerdown', event => { if(activeGame==='blocks') toggleBlockAt(event); });
document.addEventListener('keydown', handleKeyDown);
document.addEventListener('keyup', handleKeyUp);
modal.addEventListener('click', event => { if(event.target===modal) closeGame(); });
window.addEventListener('blur', () => keys.clear());

// Give the canvas a calm, branded idle state on first load.
activeGame = 'runner'; gameState = makeRunner(); draw(); activeGame = null; gameState = null;
