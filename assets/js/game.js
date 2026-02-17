/* ============================================
   HIDDEN MINIGAME: PAC-MAN - ENHANCED VERSION
   Trigger: Type "pacman"
   Features: Power Pellets, Lives, Better AI, Particles, Mobile Controls
============================================ */

console.log("🎮 Enhanced Pac-Man Module Loaded");

const canvas = document.getElementById('pacman-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
const scoreEl = document.getElementById('pacman-score');
const livesEl = document.getElementById('pacman-lives');
const levelEl = document.getElementById('pacman-level');
const overlay = document.getElementById('pacman-overlay');

// Game State
let animationId;
let score = 0;
let lives = 3;
let level = 1;
let gameRunning = false;
let gamePaused = false;
let pacmanInput = '';
let powerMode = false;
let powerTimer = 0;
let ghostEatenCombo = 0;
let readyTimer = 0;
let gameStarted = false;

const SECRET_CODE = 'pacman';
const POWER_DURATION = 300; // frames (~5 seconds at 60fps)

// Particles system
let particles = [];

// Maze Configuration (1=Wall, 0=Dot, 2=Empty, 3=Ghost House, 4=Door, 5=Power Pellet)
const MAZE_W = 20;
const MAZE_H = 22;

const MAZE = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 5, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 5, 1],
    [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 0, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 0, 1, 1, 1, 1],
    [2, 2, 2, 1, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 1, 2, 2, 2],
    [1, 1, 1, 1, 0, 1, 2, 1, 1, 4, 4, 1, 1, 2, 1, 0, 1, 1, 1, 1],
    [2, 2, 2, 2, 0, 2, 2, 1, 3, 3, 3, 3, 1, 2, 2, 0, 2, 2, 2, 2],
    [1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1],
    [2, 2, 2, 1, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 1, 2, 2, 2],
    [1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 1, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    [1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

// Entities
const player = {
    x: 9.5, y: 15.5,
    dir: { x: 0, y: 0 },
    nextDir: { x: 0, y: 0 },
    speed: 0.15,
    mouth: 0,
    mouthOpen: true,
    alive: true,
    deathAnim: 0
};

const ghostColors = ['#ff0055', '#00ffff', '#ffaa00', '#ffb8ff'];
const ghostStartPos = [
    { x: 9.5, y: 9.5 },
    { x: 10.5, y: 9.5 },
    { x: 9.5, y: 10.5 },
    { x: 10.5, y: 10.5 }
];

let ghosts = [];
let dots = [];
let powerPellets = [];
let TILE_SIZE = 20;

// Mobile controls
let touchStartX = 0;
let touchStartY = 0;
const SWIPE_THRESHOLD = 30;

function initGhosts() {
    ghosts = ghostStartPos.map((pos, i) => ({
        x: pos.x,
        y: pos.y,
        color: ghostColors[i],
        dir: { x: 0, y: 0 },
        speed: 0.12 + (level - 1) * 0.01,
        mode: 'scatter',
        frightened: false,
        eaten: false,
        releaseTimer: i * 60 // Staggered release
    }));
}

function resizeCanvas() {
    if (!canvas || !gameRunning) return;

    const aspect = MAZE_W / MAZE_H;
    const windowAspect = window.innerWidth / window.innerHeight;

    let newHeight, newWidth;

    if (windowAspect < aspect) {
        newWidth = window.innerWidth * 0.95;
        newHeight = newWidth / aspect;
    } else {
        newHeight = window.innerHeight * 0.88;
        newWidth = newHeight * aspect;
    }

    canvas.width = newWidth;
    canvas.height = newHeight;
    TILE_SIZE = newWidth / MAZE_W;
}

if (!window.pacmanResizeListenerActive) {
    window.addEventListener('resize', resizeCanvas);
    window.pacmanResizeListenerActive = true;
}

function resetLevel(keepScore = false) {
    if (!keepScore) {
        score = 0;
        level = 1;
        lives = 3;
    }

    dots = [];
    powerPellets = [];
    particles = [];
    powerMode = false;
    powerTimer = 0;
    ghostEatenCombo = 0;
    readyTimer = 180;
    gameStarted = false;

    // Rebuild Maze Items
    for (let r = 0; r < MAZE.length; r++) {
        for (let c = 0; c < MAZE[r].length; c++) {
            if (MAZE[r][c] === 0) {
                dots.push({ x: c + 0.5, y: r + 0.5, active: true });
            } else if (MAZE[r][c] === 5) {
                powerPellets.push({ x: c + 0.5, y: r + 0.5, active: true, pulse: 0 });
            }
        }
    }

    resetPositions();
    updateUI();
    resizeCanvas();
}

function resetPositions() {
    player.x = 9.5;
    player.y = 15.5;
    player.dir = { x: 0, y: 0 };
    player.nextDir = { x: 0, y: 0 };
    player.alive = true;
    player.deathAnim = 0;

    // Reset ghosts but keep level speed scaling
    initGhosts();

    // Reset temporary states
    powerMode = false;
    powerTimer = 0;
    ghostEatenCombo = 0;
    readyTimer = 180;
    gameStarted = false;
}

function updateUI() {
    const sEl = document.getElementById('pacman-score');
    const lEl = document.getElementById('pacman-lives');
    const lvEl = document.getElementById('pacman-level');

    // console.log(`UI Update: Score=${score}, Lives=${lives}, Level=${level}`);
    if (sEl) sEl.innerText = score;
    if (lEl) lEl.innerText = '❤️'.repeat(Math.max(0, lives));
    if (lvEl) lvEl.innerText = level;
}

function createParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * 2,
            vy: Math.sin(angle) * 2,
            life: 30,
            color: color
        });
    }
}

function updateParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        p.vx *= 0.95;
        p.vy *= 0.95;
    });
    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {
    if (!ctx) return;
    ctx.shadowBlur = TILE_SIZE * 0.3;

    particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.globalAlpha = p.life / 30;
        ctx.beginPath();
        ctx.arc(p.x * TILE_SIZE, p.y * TILE_SIZE, TILE_SIZE * 0.1, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;
}

function draw() {
    if (!ctx) return;

    // Background
    ctx.fillStyle = 'rgba(10, 10, 18, 1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const ts = TILE_SIZE;

    // Draw Maze Walls
    ctx.shadowBlur = ts * 0.5;
    ctx.shadowColor = 'rgba(110, 231, 255, 0.4)';

    for (let r = 0; r < MAZE.length; r++) {
        for (let c = 0; c < MAZE[r].length; c++) {
            const x = c * ts;
            const y = r * ts;

            if (MAZE[r][c] === 1) {
                const gradient = ctx.createLinearGradient(x, y, x + ts, y + ts);
                gradient.addColorStop(0, 'rgba(110, 231, 255, 0.15)');
                gradient.addColorStop(1, 'rgba(110, 231, 255, 0.05)');
                ctx.fillStyle = gradient;
                ctx.fillRect(x, y, ts, ts);

                ctx.strokeStyle = '#6ee7ff';
                ctx.lineWidth = 2;
                ctx.strokeRect(x + ts * 0.15, y + ts * 0.15, ts * 0.7, ts * 0.7);
            } else if (MAZE[r][c] === 4) {
                ctx.fillStyle = 'rgba(255, 107, 157, 0.3)';
                ctx.fillRect(x, y + ts * 0.35, ts, ts * 0.3);
            }
        }
    }

    // Draw Dots
    ctx.shadowBlur = ts * 0.3;
    ctx.shadowColor = '#ffffff';
    ctx.fillStyle = '#ffffff';
    dots.forEach(dot => {
        if (dot.active) {
            ctx.beginPath();
            ctx.arc(dot.x * ts, dot.y * ts, ts * 0.12, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    // Draw Power Pellets with pulse animation
    powerPellets.forEach(pellet => {
        if (pellet.active) {
            pellet.pulse += 0.1;
            const size = ts * (0.25 + Math.sin(pellet.pulse) * 0.08);
            ctx.shadowBlur = ts * 0.6;
            ctx.shadowColor = '#ffe600';
            ctx.fillStyle = '#ffe600';
            ctx.beginPath();
            ctx.arc(pellet.x * ts, pellet.y * ts, size, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    // Draw particles
    drawParticles();

    // Draw Pac-Man
    if (player.alive) {
        ctx.shadowBlur = ts * 0.8;
        ctx.shadowColor = '#ffe600';
        ctx.fillStyle = '#ffe600';

        const px = player.x * ts;
        const py = player.y * ts;
        const size = ts * 0.45;

        let rot = 0;
        if (player.dir.x > 0) rot = 0;
        if (player.dir.x < 0) rot = Math.PI;
        if (player.dir.y < 0) rot = -Math.PI / 2;
        if (player.dir.y > 0) rot = Math.PI / 2;

        player.mouth += 0.15;
        const mouthSize = Math.abs(Math.sin(player.mouth)) * 0.25 + 0.02;

        ctx.beginPath();
        ctx.arc(px, py, size, rot + mouthSize * Math.PI, rot + (2 - mouthSize) * Math.PI);
        ctx.lineTo(px, py);
        ctx.fill();

        // Eye
        ctx.fillStyle = '#000';
        ctx.shadowBlur = 0;
        const eyeX = px + Math.cos(rot - Math.PI / 4) * size * 0.4;
        const eyeY = py + Math.sin(rot - Math.PI / 4) * size * 0.4;
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, size * 0.12, 0, Math.PI * 2);
        ctx.fill();
    } else {
        // Death animation
        drawDeathAnimation(player.x * ts, player.y * ts, ts * 0.45, player.deathAnim);
    }

    // Draw Ghosts
    ghosts.forEach(g => {
        if (g.eaten) return; // Don't draw eaten ghosts

        const gx = g.x * ts;
        const gy = g.y * ts;
        const gSize = ts * 0.42;

        if (g.frightened && powerMode) {
            // Frightened mode - blue ghost
            const flashColor = powerTimer < 60 && Math.floor(powerTimer / 10) % 2 === 0 ? '#ffffff' : '#0044ff';
            ctx.fillStyle = flashColor;
            ctx.shadowColor = flashColor;
        } else {
            ctx.fillStyle = g.color;
            ctx.shadowColor = g.color;
        }

        ctx.shadowBlur = ts * 0.5;

        // Ghost body
        ctx.beginPath();
        ctx.arc(gx, gy - gSize * 0.2, gSize, Math.PI, 0);
        ctx.lineTo(gx + gSize, gy + gSize * 0.8);

        // Wavy bottom
        const waveTime = Date.now() / 100;
        for (let i = 0; i < 3; i++) {
            const waveX = gx + gSize - (gSize * 2 / 3) * i;
            const waveY = gy + gSize * 0.8 + Math.sin(waveTime + i) * gSize * 0.15;
            ctx.lineTo(waveX, waveY);
        }

        ctx.lineTo(gx - gSize, gy + gSize * 0.8);
        ctx.fill();

        // Eyes
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(gx - gSize * 0.3, gy - gSize * 0.2, gSize * 0.25, 0, Math.PI * 2);
        ctx.arc(gx + gSize * 0.3, gy - gSize * 0.2, gSize * 0.25, 0, Math.PI * 2);
        ctx.fill();

        if (!g.frightened || !powerMode) {
            // Pupils
            ctx.fillStyle = '#000';
            const pupilOffsetX = g.dir.x * gSize * 0.1;
            const pupilOffsetY = g.dir.y * gSize * 0.1;
            ctx.beginPath();
            ctx.arc(gx - gSize * 0.3 + pupilOffsetX, gy - gSize * 0.2 + pupilOffsetY, gSize * 0.12, 0, Math.PI * 2);
            ctx.arc(gx + gSize * 0.3 + pupilOffsetX, gy - gSize * 0.2 + pupilOffsetY, gSize * 0.12, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    // Draw "READY!" text
    if (readyTimer > 0) {
        ctx.shadowBlur = ts;
        ctx.shadowColor = '#ffe600';
        ctx.font = `700 ${ts * 1.5}px "Rajdhani", sans-serif`;
        ctx.fillStyle = '#ffe600';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('READY!', canvas.width / 2, canvas.height / 2);
    }

    // Draw "PAUSED" text
    if (gamePaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.shadowBlur = ts;
        ctx.shadowColor = '#6ee7ff';
        ctx.font = `700 ${ts * 1.8}px "Rajdhani", sans-serif`;
        ctx.fillStyle = '#6ee7ff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);

        ctx.font = `400 ${ts * 0.8}px "Outfit", sans-serif`;
        ctx.fillStyle = '#aaa';
        ctx.fillText('Press Space to Resume', canvas.width / 2, canvas.height / 2 + ts * 1.5);
    }
}

function drawDeathAnimation(x, y, size, frame) {
    if (!ctx || frame > 60) return;

    ctx.shadowBlur = size * 1.5;
    ctx.shadowColor = '#ffe600';
    ctx.fillStyle = '#ffe600';

    const segments = 12;
    const progress = frame / 60;

    for (let i = 0; i < segments; i++) {
        const angle = (Math.PI * 2 * i) / segments;
        const startAngle = angle - progress * Math.PI / 6;
        const endAngle = angle + progress * Math.PI / 6;
        const radius = size * (1 - progress * 0.5);

        ctx.beginPath();
        ctx.arc(x, y, radius, startAngle, endAngle);
        ctx.lineTo(x, y);
        ctx.fill();
    }
}

function isWall(gx, gy) {
    if (gx < 0 || gx >= MAZE_W) return false;
    if (gy < 0 || gy >= MAZE_H) return true;
    const cell = MAZE[Math.floor(gy)][Math.floor(gx)];
    return cell === 1;
}

function isDoor(gx, gy) {
    if (gx < 0 || gx >= MAZE_W || gy < 0 || gy >= MAZE_H) return false;
    return MAZE[Math.floor(gy)][Math.floor(gx)] === 4;
}

function moveEntity(e, isPlayer) {
    // Handle ghost release timer
    if (!isPlayer && e.releaseTimer > 0) {
        e.releaseTimer--;
        return;
    }

    // Resume immediately if stopped (Player)
    if (isPlayer && e.dir.x === 0 && e.dir.y === 0) {
        if (e.nextDir.x !== 0 || e.nextDir.y !== 0) {
            const cx = Math.floor(e.x);
            const cy = Math.floor(e.y);
            if (!isWall(cx + e.nextDir.x, cy + e.nextDir.y)) {
                e.dir = e.nextDir;
                e.nextDir = { x: 0, y: 0 };
            }
        }
        if (e.dir.x === 0 && e.dir.y === 0) return;
    }

    // Force AI update for stationary ghosts (Start moving!)
    if (!isPlayer && e.dir.x === 0 && e.dir.y === 0) {
        const cx = Math.floor(e.x);
        const cy = Math.floor(e.y);
        updateGhostDirection(e, cx, cy);
    }

    const cx = Math.floor(e.x);
    const cy = Math.floor(e.y);
    const tx = cx + 0.5;
    const ty = cy + 0.5;

    const moveDist = isPlayer ? e.speed : (e.frightened && powerMode ? e.speed * 0.5 : e.speed);
    let nx = e.x + e.dir.x * moveDist;
    let ny = e.y + e.dir.y * moveDist;

    // Check center crossing
    let crossed = false;

    if (e.dir.x > 0 && e.x <= tx && nx >= tx) crossed = true;
    if (e.dir.x < 0 && e.x >= tx && nx <= tx) crossed = true;
    if (e.dir.y > 0 && e.y <= ty && ny >= ty) crossed = true;
    if (e.dir.y < 0 && e.y >= ty && ny <= ty) crossed = true;

    if (crossed) {
        e.x = tx;
        e.y = ty;

        if (isPlayer) {
            // Try queued direction
            if (e.nextDir.x !== 0 || e.nextDir.y !== 0) {
                if (!isWall(cx + e.nextDir.x, cy + e.nextDir.y)) {
                    e.dir = e.nextDir;
                    e.nextDir = { x: 0, y: 0 };
                }
            }
            // Check wall in current dir
            if (isWall(cx + e.dir.x, cy + e.dir.y)) {
                e.dir = { x: 0, y: 0 };
            }
        } else {
            // Enhanced Ghost AI
            updateGhostDirection(e, cx, cy);
        }

        if (e.dir.x !== 0 || e.dir.y !== 0) {
            e.x += e.dir.x * moveDist;
            e.y += e.dir.y * moveDist;
        }
    } else {
        e.x = nx;
        e.y = ny;
    }

    // Tunnel wrapping
    if (e.x < -0.5) e.x = MAZE_W - 0.5;
    if (e.x > MAZE_W - 0.5) e.x = -0.5;
}

function updateGhostDirection(ghost, cx, cy) {
    const choices = [];
    const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

    // Don't allow ghosts to reverse unless necessary
    dirs.forEach(d => {
        if (d.x === -ghost.dir.x && d.y === -ghost.dir.y) return;

        const nextX = cx + d.x;
        const nextY = cy + d.y;

        // Ghosts can't normally pass through doors
        if (ghost.eaten) {
            // Eaten ghosts can pass through doors to return home
            if (!isWall(nextX, nextY)) choices.push(d);
        } else if (cy >= 8 && cy <= 10 && cx >= 8 && cx <= 11) {
            // Inside ghost house - can leave through door
            if (!isWall(nextX, nextY)) choices.push(d);
        } else {
            // Outside - can't use doors
            if (!isWall(nextX, nextY) && !isDoor(nextX, nextY)) choices.push(d);
        }
    });

    if (choices.length === 0) {
        ghost.dir = { x: -ghost.dir.x, y: -ghost.dir.y };
        return;
    }

    let target;

    if (ghost.eaten) {
        // Return to ghost house
        target = { x: 9.5, y: 9.5 };
    } else if (ghost.frightened && powerMode) {
        // Run away from Pac-Man
        target = {
            x: player.x < MAZE_W / 2 ? MAZE_W - 1 : 0,
            y: player.y < MAZE_H / 2 ? MAZE_H - 1 : 0
        };
    } else {
        // Chase Pac-Man
        target = { x: player.x, y: player.y };
    }

    let best = choices[0];
    let minDst = 99999;

    // Add some randomness to make ghosts less predictable
    if (Math.random() < (ghost.frightened && powerMode ? 0.4 : 0.15)) {
        best = choices[Math.floor(Math.random() * choices.length)];
    } else {
        choices.forEach(c => {
            const dist = (cx + c.x - target.x) ** 2 + (cy + c.y - target.y) ** 2;
            if (dist < minDst) {
                minDst = dist;
                best = c;
            }
        });
    }

    ghost.dir = best;
}

function activatePowerMode() {
    powerMode = true;
    powerTimer = POWER_DURATION;
    ghostEatenCombo = 0;

    ghosts.forEach(g => {
        if (!g.eaten) {
            g.frightened = true;
            // Reverse direction when frightened
            g.dir = { x: -g.dir.x, y: -g.dir.y };
        }
    });
}

function update() {
    if (!gameRunning || gamePaused) return;

    // Ready countdown
    if (readyTimer > 0) {
        readyTimer--;
        if (readyTimer === 0) {
            gameStarted = true;
        }
        return;
    }

    if (!player.alive) {
        player.deathAnim++;
        if (player.deathAnim === 81) {
            lives--;
            updateUI();
            if (lives <= 0) {
                gameOver(false);
            } else {
                setTimeout(() => {
                    if (gameRunning) resetPositions();
                }, 1000);
            }
        }
        return;
    }

    // Update power mode timer
    if (powerMode) {
        powerTimer--;
        if (powerTimer <= 0) {
            powerMode = false;
            ghosts.forEach(g => {
                g.frightened = false;
            });
        }
    }

    // Check if any ghost is returning home
    ghosts.forEach(g => {
        if (g.eaten) {
            const dx = g.x - 9.5;
            const dy = g.y - 9.5;
            if (dx * dx + dy * dy < 0.25) {
                g.eaten = false;
                g.frightened = false;
                g.releaseTimer = 120; // 2 second delay before leaving
            }
        }
    });

    updateParticles();
    moveEntity(player, true);

    // Collect dots
    const pTileX = Math.floor(player.x);
    const pTileY = Math.floor(player.y);

    const dotIndex = dots.findIndex(d =>
        d.active && Math.floor(d.x) === pTileX && Math.floor(d.y) === pTileY
    );

    if (dotIndex !== -1) {
        const dx = player.x - dots[dotIndex].x;
        const dy = player.y - dots[dotIndex].y;
        if (dx * dx + dy * dy < 0.3) {
            dots[dotIndex].active = false;
            score += 10;
            updateUI();
            createParticles(dots[dotIndex].x, dots[dotIndex].y, '#ffffff', 4);

            if (dots.every(d => !d.active) && powerPellets.every(p => !p.active)) {
                // Level complete!
                level++;
                updateUI();
                setTimeout(() => {
                    if (gameRunning) {
                        resetLevel(true);
                    }
                }, 1500);
            }
        }
    }

    // Collect power pellets
    const pelletIndex = powerPellets.findIndex(p =>
        p.active && Math.floor(p.x) === pTileX && Math.floor(p.y) === pTileY
    );

    if (pelletIndex !== -1) {
        const dx = player.x - powerPellets[pelletIndex].x;
        const dy = player.y - powerPellets[pelletIndex].y;
        if (dx * dx + dy * dy < 0.3) {
            powerPellets[pelletIndex].active = false;
            score += 50;
            updateUI();
            activatePowerMode();
            createParticles(powerPellets[pelletIndex].x, powerPellets[pelletIndex].y, '#ffe600', 12);
        }
    }

    // Move ghosts
    ghosts.forEach(g => moveEntity(g, false));

    // Ghost collision
    ghosts.forEach(g => {
        if (g.eaten) return;

        const dx = player.x - g.x;
        const dy = player.y - g.y;

        if (dx * dx + dy * dy < 0.4) {
            if (g.frightened && powerMode) {
                // Eat ghost!
                g.eaten = true;
                g.frightened = false;
                ghostEatenCombo++;
                const points = 200 * Math.pow(2, ghostEatenCombo - 1);
                score += points;
                updateUI();
                createParticles(g.x, g.y, g.color, 16);

                // Show score popup (could be enhanced with canvas text)
            } else {
                // Player dies
                player.alive = false;
                player.deathAnim = 0;
                createParticles(player.x, player.y, '#ffe600', 20);
            }
        }
    });
}

function loop() {
    if (!gameRunning) return;
    update();
    if (!gameRunning) return;
    draw();
    animationId = requestAnimationFrame(loop);
}

function startPacmanGame() {
    const overlay = document.getElementById('pacman-overlay');
    if (!overlay) {
        console.error("Overlay element not found!");
        return;
    }
    overlay.classList.add('active');
    gameRunning = true;
    gamePaused = false;
    // lives/level handled by resetLevel(false)
    resetLevel(false);
    document.body.style.overflow = 'hidden';
    loop();
}

function closePacmanGame() {
    const overlay = document.getElementById('pacman-overlay');
    if (overlay) overlay.classList.remove('active');
    gameRunning = false;
    gamePaused = false;
    cancelAnimationFrame(animationId);
    document.body.style.overflow = '';
}

function togglePause() {
    if (!gameRunning || !gameStarted || !player.alive) return;
    gamePaused = !gamePaused;
    if (!gamePaused) loop();
}

function gameOver(win) {
    gameRunning = false;
    cancelAnimationFrame(animationId);

    if (!ctx) return;
    const ts = TILE_SIZE;

    draw();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Title
    ctx.shadowBlur = ts * 1.5;
    ctx.font = `700 ${ts * 2.5}px "Rajdhani", sans-serif`;
    ctx.fillStyle = win ? '#6ee7ff' : '#ff0055';
    ctx.shadowColor = win ? '#6ee7ff' : '#ff0055';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(win ? "VICTORY!" : "GAME OVER", canvas.width / 2, canvas.height / 2 - ts * 2);

    // Stats
    ctx.shadowBlur = ts * 0.5;
    ctx.font = `600 ${ts * 1.2}px "Outfit", sans-serif`;
    ctx.fillStyle = '#ffe600';
    ctx.shadowColor = '#ffe600';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2);

    ctx.fillStyle = '#aaa';
    ctx.shadowBlur = 0;
    ctx.font = `500 ${ts * 0.9}px "Outfit", sans-serif`;
    ctx.fillText(`Level: ${level}`, canvas.width / 2, canvas.height / 2 + ts * 1.2);

    // Instructions
    ctx.font = `400 ${ts * 0.8}px "Outfit", sans-serif`;
    ctx.fillStyle = '#888';
    ctx.fillText("Click to Retry • Press Esc to Exit", canvas.width / 2, canvas.height / 2 + ts * 3);

    const restartHandler = () => {
        const overlay = document.getElementById('pacman-overlay');
        if (overlay && overlay.classList.contains('active')) {
            // lives/level handled by resetLevel(false)
            resetLevel(false);
            gameRunning = true;
            gamePaused = false;
            loop();
        }
        canvas.removeEventListener('click', restartHandler);
    };

    setTimeout(() => {
        if (canvas) canvas.addEventListener('click', restartHandler);
    }, 500);
}

// Mobile touch controls
function setupTouchControls() {
    const gameCanvas = document.getElementById('pacman-canvas');
    if (!gameCanvas) return;

    gameCanvas.addEventListener('touchstart', (e) => {
        if (!gameRunning || gamePaused || readyTimer > 0) return;
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        e.preventDefault();
    }, { passive: false });

    gameCanvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });

    gameCanvas.addEventListener('touchend', (e) => {
        if (!gameRunning || gamePaused || readyTimer > 0) return;

        const touch = e.changedTouches[0];
        const deltaX = touch.clientX - touchStartX;
        const deltaY = touch.clientY - touchStartY;

        if (Math.abs(deltaX) > SWIPE_THRESHOLD || Math.abs(deltaY) > SWIPE_THRESHOLD) {
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                player.nextDir = deltaX > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 };
            } else {
                player.nextDir = deltaY > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 };
            }
        }
        e.preventDefault();
    }, { passive: false });
}

setupTouchControls();

// Expose to global scope
window.startPacmanGame = startPacmanGame;
window.closePacmanGame = closePacmanGame;

// Event listeners
document.getElementById('pacman-close')?.addEventListener('click', closePacmanGame);

document.addEventListener('keydown', (e) => {
    // Secret code detection
    if (!gameRunning && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        pacmanInput += e.key.toLowerCase();
        if (pacmanInput.length > SECRET_CODE.length) {
            pacmanInput = pacmanInput.slice(-SECRET_CODE.length);
        }
        if (pacmanInput === SECRET_CODE) {
            startPacmanGame();
            pacmanInput = '';
        }
        return;
    }

    if (!gameRunning) return;

    // Game controls
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            player.nextDir = { x: 0, y: -1 };
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            player.nextDir = { x: 0, y: 1 };
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            player.nextDir = { x: -1, y: 0 };
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            player.nextDir = { x: 1, y: 0 };
            break;
        case ' ':
            e.preventDefault();
            togglePause();
            break;
        case 'Escape':
            closePacmanGame();
            break;
    }
});