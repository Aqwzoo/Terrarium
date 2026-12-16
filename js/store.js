export const VAULT_STORAGE_KEY = 'cxrpos_vault_v1';
export const STORE_VERSION = 'v1.0.5';

export const ARCHETYPES = [
  'SYS',
  'MECH',
  'UI',
  'NARR',
  'AUDIO',
  'QA',
  'LAB',
  'DOC'
];
export const NODE_ARCHETYPES = ARCHETYPES;

export const STATUS_OPTIONS = [
  'Core',
  'Active',
  'In Progress',
  'Planned',
  'Prototype',
  'Verified'
];
export const NODE_STATUSES = STATUS_OPTIONS;

const TRUNK_SECTOR_ANGLES = {
  1: Math.PI / 2,        // South — Cyan (#06b6d4)
  2: (-3 * Math.PI) / 4, // North-West — Violet (#a855f7)
  3: Math.PI / 4,        // South-East — Amber (#f59e0b)
  4: (3 * Math.PI) / 4,  // South-West — Emerald (#10b981)
  5: -Math.PI / 4,       // North-East — Indigo (#818cf8)
  6: Math.PI             // West — Rose (#f43f5e)
};

const TRUNK_COLORS = {
  0: '#f59e0b',
  1: '#06b6d4',
  2: '#a855f7',
  3: '#f59e0b',
  4: '#10b981',
  5: '#818cf8',
  6: '#f43f5e'
};

// Complete 100-Node Constellation Specification (Nodes 1–100 across 6 Trunks)
const RAW_CONSTELLATION_100 = [
  // Node 1 — Soma Root
  [
    1,
    0,
    null,
    0,
    'Cxrpos Core',
    'SYS',
    'Core',
    'Custom / Web',
    ['soma', 'v1.0.5', 'constellation-100'],
    '### Cxrpos Core — Neural Soma & Spatial Knowledge OS\n' +
      'Cxrpos Core coordinates 100 interconnected engineering modules across six bioluminescent trunks: [[Universal Game Architecture Hub]], [[3D Modeling & Hardware Simulation Hub]], [[Gamified Learning & Quiz Engine Hub]], [[CTF & Cryptography Lab Hub]], [[OSINT & Digital Forensics Hub]], and [[Defensive Security & Resilient Engineering Hub]].\n\n' +
      '```javascript\n' +
      'export function traverseTrunk(store, rootId, visitor) {\n' +
      '  const queue = [rootId];\n' +
      '  const seen = new Set([rootId]);\n' +
      '  while (queue.length > 0) {\n' +
      '    const id = queue.shift();\n' +
      '    const node = store.getNodeById(id);\n' +
      '    if (node) visitor(node);\n' +
      '    for (const next of store.getNeighbors(id).outgoing) {\n' +
      '      if (!seen.has(next.id)) { seen.add(next.id); queue.push(next.id); }\n' +
      '    }\n' +
      '  }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Always guard graph traversals with a `Set` of visited node IDs because bidirectional `[[WikiLinks]]` intentionally form cyclic cross-trunk synapses.'
  ],

  // =========================================================================
  // TRUNK 1 — Universal Game Dev: 100% HTML5 to AAA C++ (Nodes 2–18, Cyan)
  // =========================================================================
  [
    2,
    1,
    1,
    1,
    'Universal Game Architecture Hub',
    'SYS',
    'Active',
    'Custom / Web',
    ['trunk-1', 'game-dev', 'architecture'],
    '### Universal Game Architecture Hub\n' +
      'Bridges zero-dependency browser prototypes in [[Single-File 100% HTML Game Skeleton]] with high-throughput native engines in [[C++20 Data-Oriented ECS (Archetypes)]]. Every simulation relies on a deterministic update tick via [[Fixed-Timestep Delta Accumulator Loop]], spatial partitioning in [[Bullet-Hell Object Pooling & Spatial Grid]], and tactile feedback from [[Camera Trauma, Hitstop & Juice Engineering]].\n\n' +
      '```javascript\n' +
      'export class EngineKernel {\n' +
      '  constructor(systems = []) { this.systems = systems; this.tick = 0; }\n' +
      '  step(dt, world) {\n' +
      '    for (let i = 0; i < this.systems.length; i++) this.systems[i](world, dt, this.tick);\n' +
      '    this.tick++;\n' +
      '  }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Decouple simulation state mutation from rendering interpolation so headless unit tests and replay logs run identically at any monitor refresh rate.'
  ],
  [
    3,
    1,
    2,
    2,
    'Single-File 100% HTML Game Skeleton',
    'MECH',
    'Verified',
    'HTML5 / WebGL',
    ['html5', 'canvas', 'starter'],
    '### Single-File 100% HTML Game Skeleton\n' +
      'A zero-build, single-file HTML5 Canvas starter engineered for instant classroom distribution and offline execution. Pairs with [[Fixed-Timestep Delta Accumulator Loop]] and [[Procedural WebAudio Chiptune & SFX Synth]].\n\n' +
      '```html\n' +
      '<!DOCTYPE html>\n<html><body style="margin:0;background:#000;overflow:hidden">\n' +
      '<canvas id="game"></canvas><script>\n' +
      'const c = document.getElementById("game"), ctx = c.getContext("2d");\n' +
      'const resize = () => { c.width = innerWidth; c.height = innerHeight; };\n' +
      'addEventListener("resize", resize); resize();\n' +
      'const state = { x: 120, y: 120, vx: 180, vy: 140 };\n' +
      'let last = performance.now();\n' +
      'function frame(now) {\n' +
      '  const dt = Math.min(0.05, (now - last) / 1000); last = now;\n' +
      '  state.x += state.vx * dt; state.y += state.vy * dt;\n' +
      '  if (state.x < 16 || state.x > c.width - 16) state.vx *= -1;\n' +
      '  if (state.y < 16 || state.y > c.height - 16) state.vy *= -1;\n' +
      '  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, c.width, c.height);\n' +
      '  ctx.fillStyle = "#06b6d4"; ctx.beginPath(); ctx.arc(state.x, state.y, 16, 0, 6.283); ctx.fill();\n' +
      '  requestAnimationFrame(frame);\n' +
      '}\nrequestAnimationFrame(frame);\n</script></body></html>\n' +
      '```\n' +
      '**Edge-Case Tip:** Clamp `dt` to `0.05s` when switching browser tabs so objects never tunnel across walls on resume.'
  ],
  [
    4,
    1,
    2,
    2,
    'Fixed-Timestep Delta Accumulator Loop',
    'SYS',
    'Verified',
    'HTML5 / WebGL',
    ['timestep', 'determinism', 'loop'],
    '### Fixed-Timestep Delta Accumulator Loop\n' +
      'Separates variable display refresh rates (60Hz–240Hz) from fixed physics steps (`dt = 1/60s`). Feeds interpolated `alpha` ratios to [[Camera Trauma, Hitstop & Juice Engineering]] and guarantees deterministic lockstep for [[Rollback Netcode & Deterministic Lockstep]].\n\n' +
      '```javascript\n' +
      'export function createFixedLoop(stepHz, updateFn, renderFn) {\n' +
      '  const FIXED_DT = 1 / stepHz;\n' +
      '  let acc = 0, prev = performance.now();\n' +
      '  function tick(now) {\n' +
      '    const frameTime = Math.min(0.25, (now - prev) / 1000);\n' +
      '    prev = now; acc += frameTime;\n' +
      '    while (acc >= FIXED_DT) { updateFn(FIXED_DT); acc -= FIXED_DT; }\n' +
      '    renderFn(acc / FIXED_DT);\n' +
      '    requestAnimationFrame(tick);\n' +
      '  }\n' +
      '  requestAnimationFrame(tick);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Cap `frameTime` at `0.25s` to prevent the "spiral of death" when a debugger breakpoint or OS sleep stalls the main thread.'
  ],
  [
    5,
    1,
    3,
    3,
    '2D Platformer & Coyote-Time Controller',
    'MECH',
    'Active',
    'HTML5 / WebGL',
    ['platformer', 'physics', 'controls'],
    '### 2D Platformer & Coyote-Time Controller\n' +
      'Responsive character feel requires asymmetric gravity (stronger fall multiplier), jump-cut release damping, input buffering, and coyote-time grace windows after leaving a ledge. Integrates with [[AABB, Circle, SAT & GJK Collision Math]].\n\n' +
      '```javascript\n' +
      'export function stepPlatformer(p, input, dt) {\n' +
      '  p.coyoteTimer = p.grounded ? 0.11 : Math.max(0, p.coyoteTimer - dt);\n' +
      '  p.jumpBuffer = input.jumpPressed ? 0.12 : Math.max(0, p.jumpBuffer - dt);\n' +
      '  if (p.jumpBuffer > 0 && p.coyoteTimer > 0) {\n' +
      '    p.vy = -540; p.grounded = false; p.coyoteTimer = 0; p.jumpBuffer = 0;\n' +
      '  }\n' +
      '  if (!input.jumpHeld && p.vy < -180) p.vy *= 0.65;\n' +
      '  const grav = p.vy > 0 ? 1680 : 1120;\n' +
      '  p.vy = Math.min(920, p.vy + grav * dt);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Zero out `coyoteTimer` immediately upon jumping so rapid double-taps cannot trigger an unintended mid-air second jump.'
  ],
  [
    6,
    1,
    3,
    3,
    'Top-Down RPG & Tilemap Chunk Engine',
    'MECH',
    'Active',
    'HTML5 / WebGL',
    ['tilemap', 'rpg', 'chunks'],
    '### Top-Down RPG & Tilemap Chunk Engine\n' +
      'Partitions large 2D worlds into `16x16` tile chunks stored in flat `Uint16Array` buffers, culling off-screen chunks before draw calls. Connects directly to [[A* & NavMesh Pathfinding with Funnel Smoothing]] and [[In-Game Quiz Gate & Boss-Battle Trivia System]].\n\n' +
      '```javascript\n' +
      'export class ChunkMap {\n' +
      '  constructor(size = 16) { this.size = size; this.chunks = new Map(); }\n' +
      '  key(cx, cy) { return cx + "," + cy; }\n' +
      '  setTile(wx, wy, tileId) {\n' +
      '    const cx = Math.floor(wx / this.size), cy = Math.floor(wy / this.size);\n' +
      '    const k = this.key(cx, cy);\n' +
      '    if (!this.chunks.has(k)) this.chunks.set(k, new Uint16Array(this.size * this.size));\n' +
      '    const lx = ((wx % this.size) + this.size) % this.size;\n' +
      '    const ly = ((wy % this.size) + this.size) % this.size;\n' +
      '    this.chunks.get(k)[ly * this.size + lx] = tileId;\n' +
      '  }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Use positive Euclidean modulo `((n % m) + m) % m` for negative world coordinates so west/north quadrants index cleanly.'
  ],
  [
    7,
    1,
    4,
    3,
    'Bullet-Hell Object Pooling & Spatial Grid',
    'SYS',
    'Active',
    'HTML5 / WebGL',
    ['pooling', 'spatial-hash', 'performance'],
    '### Bullet-Hell Object Pooling & Spatial Grid\n' +
      'Eliminates garbage-collection frame spikes during 5,000+ projectile waves by pre-allocating Structure-of-Arrays (`Float32Array`) pools and querying broadphase overlaps via a uniform spatial hash grid. Complements [[C++ Arena, Stack & Pool Memory Allocators]].\n\n' +
      '```javascript\n' +
      'export class ProjectilePool {\n' +
      '  constructor(max = 4096) {\n' +
      '    this.max = max; this.count = 0;\n' +
      '    this.x = new Float32Array(max); this.y = new Float32Array(max);\n' +
      '    this.vx = new Float32Array(max); this.vy = new Float32Array(max);\n' +
      '  }\n' +
      '  spawn(x, y, vx, vy) {\n' +
      '    if (this.count >= this.max) return -1;\n' +
      '    const i = this.count++;\n' +
      '    this.x[i] = x; this.y[i] = y; this.vx[i] = vx; this.vy[i] = vy;\n' +
      '    return i;\n' +
      '  }\n' +
      '  kill(i) {\n' +
      '    const last = --this.count;\n' +
      '    this.x[i] = this.x[last]; this.y[i] = this.y[last];\n' +
      '    this.vx[i] = this.vx[last]; this.vy[i] = this.vy[last];\n' +
      '  }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Swap-remove dead entities from the tail (`kill(i)`) in `O(1)` time and iterate backward when pruning expired bullets.'
  ],
  [
    8,
    1,
    3,
    3,
    'Procedural WebAudio Chiptune & SFX Synth',
    'AUDIO',
    'Active',
    'HTML5 / WebGL',
    ['webaudio', 'synth', 'sfx'],
    '### Procedural WebAudio Chiptune & SFX Synth\n' +
      'Synthesizes retro laser sweeps, explosions, and victory arpeggios in real time with zero external `.mp3` assets—ideal for [[Single-File 100% HTML Game Skeleton]] and [[Camera Trauma, Hitstop & Juice Engineering]].\n\n' +
      '```javascript\n' +
      'export function playLaserBlip(ctx, startHz = 780, endHz = 140, dur = 0.14) {\n' +
      '  if (ctx.state === "suspended") ctx.resume();\n' +
      '  const osc = ctx.createOscillator(), gain = ctx.createGain();\n' +
      '  osc.type = "sawtooth";\n' +
      '  osc.frequency.setValueAtTime(startHz, ctx.currentTime);\n' +
      '  osc.frequency.exponentialRampToValueAtTime(endHz, ctx.currentTime + dur);\n' +
      '  gain.gain.setValueAtTime(0.18, ctx.currentTime);\n' +
      '  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);\n' +
      '  osc.connect(gain); gain.connect(ctx.destination);\n' +
      '  osc.start(); osc.stop(ctx.currentTime + dur);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Never ramp WebAudio `AudioParam` values to exact `0` with `exponentialRampToValueAtTime`; ramp to `0.001` to avoid `RangeError`.'
  ],
  [
    9,
    1,
    2,
    2,
    'C++20 Data-Oriented ECS (Archetypes)',
    'SYS',
    'Active',
    'C++ / SDL2',
    ['cpp20', 'ecs', 'data-oriented'],
    '### C++20 Data-Oriented ECS (Archetypes)\n' +
      'Groups entities with identical component signatures into contiguous `16KB` archetype chunks so system loops saturate L1/L2 CPU caches without pointer chasing. Pairs with [[C++ Arena, Stack & Pool Memory Allocators]] and [[Multithreaded Job System & Work Stealing]].\n\n' +
      '```cpp\n' +
      '#include <span>\n' +
      '#include <cstddef>\n' +
      'struct Vec2 { float x, y; };\n' +
      'void IntegrateMovement(std::span<Vec2> pos, std::span<const Vec2> vel, float dt) noexcept {\n' +
      '  const std::size_t n = pos.size();\n' +
      '  for (std::size_t i = 0; i < n; ++i) {\n' +
      '    pos[i].x += vel[i].x * dt;\n' +
      '    pos[i].y += vel[i].y * dt;\n' +
      '  }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Defer structural archetype transitions (adding/removing components) into a command buffer flushed at sync points so active `std::span` views never invalidate mid-loop.'
  ],
  [
    10,
    1,
    9,
    3,
    'C++ Arena, Stack & Pool Memory Allocators',
    'SYS',
    'Verified',
    'C++ / SDL2',
    ['cpp20', 'memory', 'allocators'],
    '### C++ Arena, Stack & Pool Memory Allocators\n' +
      'Replaces unpredictable `new`/`malloc` heap fragmentation with deterministic linear frame arenas and fixed-block pools. Directly supports [[C++ Memory Safety: RAII, std::span & Bounds Checking]] and [[Advanced Lab: C++ Memory & Simulated CPU]].\n\n' +
      '```cpp\n' +
      '#include <cstdint>\n' +
      '#include <cstddef>\n' +
      'class LinearArena {\n' +
      '  std::byte* base_; std::size_t cap_, offset_ = 0;\n' +
      'public:\n' +
      '  LinearArena(std::byte* buf, std::size_t cap) noexcept : base_(buf), cap_(cap) {}\n' +
      '  void* Alloc(std::size_t bytes, std::size_t align = 16) noexcept {\n' +
      '    std::size_t aligned = (offset_ + (align - 1)) & ~(align - 1);\n' +
      '    if (aligned + bytes > cap_) return nullptr;\n' +
      '    offset_ = aligned + bytes;\n' +
      '    return base_ + aligned;\n' +
      '  }\n' +
      '  void Reset() noexcept { offset_ = 0; }\n' +
      '};\n' +
      '```\n' +
      '**Edge-Case Tip:** Enforce power-of-two alignment masks (`align - 1`) so SIMD vector loads (`__m256`) never fault on unaligned addresses.'
  ],
  [
    11,
    1,
    9,
    3,
    'Multithreaded Job System & Work Stealing',
    'SYS',
    'In Progress',
    'C++ / SDL2',
    ['concurrency', 'jobs', 'cpp20'],
    '### Multithreaded Job System & Work Stealing\n' +
      'Distributes independent ECS archetype slices, physics broadphase tasks, and pathfinding queries across hardware worker threads using lock-free Chase-Lev work-stealing deques. Connects to [[Deterministic Fixed-Point & SIMD Math]].\n\n' +
      '```cpp\n' +
      '#include <atomic>\n' +
      '#include <functional>\n' +
      'struct JobCounter {\n' +
      '  std::atomic<int> remaining{0};\n' +
      '  void Add(int n) noexcept { remaining.fetch_add(n, std::memory_order_relaxed); }\n' +
      '  void Done() noexcept { remaining.fetch_sub(1, std::memory_order_release); }\n' +
      '  bool IsComplete() const noexcept { return remaining.load(std::memory_order_acquire) == 0; }\n' +
      '};\n' +
      '```\n' +
      '**Edge-Case Tip:** While a main thread waits on a `JobCounter`, have it pop and execute ready jobs from its own deque rather than spinning idle, preventing thread-pool deadlock.'
  ],
  [
    12,
    1,
    9,
    3,
    'Deterministic Fixed-Point & SIMD Math',
    'SYS',
    'Planned',
    'C++ / SDL2',
    ['simd', 'fixed-point', 'math'],
    '### Deterministic Fixed-Point & SIMD Math\n' +
      'Eliminates cross-CPU IEEE-754 floating-point divergence in lockstep simulations by representing world coordinates in `Q16.16` signed integers while accelerating batch transforms with SIMD intrinsics. Feeds [[Rollback Netcode & Deterministic Lockstep]].\n\n' +
      '```cpp\n' +
      '#include <cstdint>\n' +
      'struct Fixed16 {\n' +
      '  int32_t raw;\n' +
      '  static constexpr Fixed16 FromInt(int32_t v) noexcept { return {v << 16}; }\n' +
      '  constexpr Fixed16 operator+(Fixed16 o) const noexcept { return {raw + o.raw}; }\n' +
      '  constexpr Fixed16 operator*(Fixed16 o) const noexcept {\n' +
      '    return {static_cast<int32_t>((static_cast<int64_t>(raw) * o.raw) >> 16)};\n' +
      '  }\n' +
      '};\n' +
      '```\n' +
      '**Edge-Case Tip:** Always widen operands to `int64_t` before multiplying two `Q16.16` values so intermediate products do not overflow 32 bits.'
  ],
  [
    13,
    1,
    2,
    2,
    'AABB, Circle, SAT & GJK Collision Math',
    'MECH',
    'Verified',
    'HTML5 / WebGL',
    ['collision', 'sat', 'gjk'],
    '### AABB, Circle, SAT & GJK Collision Math\n' +
      'Provides narrowphase intersection tests and minimum translation vectors (MTV) across axis-aligned boxes, circles, and arbitrary convex polygons via the Separating Axis Theorem (SAT). Pairs with [[Continuous Collision Detection (CCD) & Raycasting]].\n\n' +
      '```javascript\n' +
      'export function resolveCircleAABB(c, box) {\n' +
      '  const cx = Math.max(box.minX, Math.min(c.x, box.maxX));\n' +
      '  const cy = Math.max(box.minY, Math.min(c.y, box.maxY));\n' +
      '  const dx = c.x - cx, dy = c.y - cy;\n' +
      '  const d2 = dx * dx + dy * dy;\n' +
      '  if (d2 >= c.r * c.r) return null;\n' +
      '  const d = Math.sqrt(d2) || 0.0001;\n' +
      '  return { nx: dx / d, ny: dy / d, depth: c.r - d };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Handle `d === 0` (circle center strictly inside AABB) by pushing out along the nearest box face axis to prevent `NaN` normals.'
  ],
  [
    14,
    1,
    13,
    3,
    'Continuous Collision Detection (CCD) & Raycasting',
    'MECH',
    'Active',
    'HTML5 / WebGL',
    ['raycast', 'ccd', 'swept-aabb'],
    '### Continuous Collision Detection (CCD) & Raycasting\n' +
      'Prevents high-speed projectiles or fast-falling characters from tunneling through thin geometry by computing exact parametric time-of-impact (`t in [0, 1]`) via slab ray-box intersection. Builds on [[AABB, Circle, SAT & GJK Collision Math]].\n\n' +
      '```javascript\n' +
      'export function raycastAABB(ox, oy, dx, dy, box) {\n' +
      '  const tx1 = (box.minX - ox) / (dx || 1e-9), tx2 = (box.maxX - ox) / (dx || 1e-9);\n' +
      '  const ty1 = (box.minY - oy) / (dy || 1e-9), ty2 = (box.maxY - oy) / (dy || 1e-9);\n' +
      '  const tmin = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2));\n' +
      '  const tmax = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2));\n' +
      '  return tmax >= 0 && tmin <= tmax && tmin <= 1 ? Math.max(0, tmin) : null;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Replace zero ray direction components with `1e-9` rather than `0` so IEEE-754 signed infinities behave cleanly without `NaN`.'
  ],
  [
    15,
    1,
    2,
    2,
    'Hierarchical Finite State Machines (HFSM)',
    'MECH',
    'Active',
    'Custom / Web',
    ['ai', 'hfsm', 'state-machine'],
    '### Hierarchical Finite State Machines (HFSM)\n' +
      'Eliminates state-explosion bugs in player and enemy controllers by nesting sub-states inside shared parent states (e.g., `Grounded -> {Idle, Run, Crouch}`). Connects to [[Behavior Trees & Utility AI Scoring]].\n\n' +
      '```javascript\n' +
      'export class HFSM {\n' +
      '  constructor(states, initial) { this.states = states; this.current = initial; }\n' +
      '  transition(next, ctx) {\n' +
      '    if (this.current === next || !this.states[next]) return;\n' +
      '    this.states[this.current]?.exit?.(ctx);\n' +
      '    this.current = next;\n' +
      '    this.states[this.current]?.enter?.(ctx);\n' +
      '  }\n' +
      '  update(ctx, dt) { this.states[this.current]?.update?.(this, ctx, dt); }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Guard against re-entrant transition loops inside `enter()` callbacks by capping transitions per frame.'
  ],
  [
    16,
    1,
    15,
    3,
    'Behavior Trees & Utility AI Scoring',
    'MECH',
    'Planned',
    'Custom / Web',
    ['ai', 'behavior-tree', 'utility-ai'],
    '### Behavior Trees & Utility AI Scoring\n' +
      'Combines composable `Selector`, `Sequence`, and `Leaf` execution nodes with normalized `[0..1]` response-curve utility evaluators so NPCs adapt dynamically to health, cover, and ammo. Extends [[Hierarchical Finite State Machines (HFSM)]].\n\n' +
      '```javascript\n' +
      'export const Selector = (children) => (bb) => {\n' +
      '  for (const child of children) {\n' +
      '    const status = child(bb);\n' +
      '    if (status !== "FAILURE") return status;\n' +
      '  }\n' +
      '  return "FAILURE";\n' +
      '};\n' +
      'export const Sequence = (children) => (bb) => {\n' +
      '  for (const child of children) {\n' +
      '    const status = child(bb);\n' +
      '    if (status !== "SUCCESS") return status;\n' +
      '  }\n' +
      '  return "SUCCESS";\n' +
      '};\n' +
      '```\n' +
      '**Edge-Case Tip:** Add a small hysteresis bonus (`+0.08`) to the currently active utility action so agents do not thrash back and forth on tied scores.'
  ],
  [
    17,
    1,
    15,
    3,
    'A* & NavMesh Pathfinding with Funnel Smoothing',
    'MECH',
    'Active',
    'Custom / Web',
    ['pathfinding', 'astar', 'navmesh'],
    '### A* & NavMesh Pathfinding with Funnel Smoothing\n' +
      'Finds shortest paths across convex navigation polygons using an admissible Euclidean heuristic (`f = g + h`), then pulls corners taut via the Simple Stupid Funnel Algorithm. Integrates with [[Top-Down RPG & Tilemap Chunk Engine]].\n\n' +
      '```javascript\n' +
      'export function octileHeuristic(ax, ay, bx, by) {\n' +
      '  const dx = Math.abs(ax - bx), dy = Math.abs(ay - by);\n' +
      '  return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Never allow the heuristic `h(n)` to overestimate true cost; even a `1%` overestimate breaks A* optimality guarantees.'
  ],
  [
    18,
    1,
    2,
    2,
    'Camera Trauma, Hitstop & Juice Engineering',
    'UI',
    'Verified',
    'HTML5 / WebGL',
    ['juice', 'camera', 'hitstop'],
    '### Camera Trauma, Hitstop & Juice Engineering\n' +
      'Transforms mechanical collisions into visceral impact using squared trauma camera shake (`shake = trauma^2`), 40–70ms hitstop freeze frames, and spring-damped squash/stretch. Pairs with [[Procedural WebAudio Chiptune & SFX Synth]].\n\n' +
      '```javascript\n' +
      'export function updateCameraShake(cam, dt) {\n' +
      '  cam.trauma = Math.max(0, cam.trauma - 1.8 * dt);\n' +
      '  const shake = cam.trauma * cam.trauma;\n' +
      '  cam.offsetX = (Math.random() * 2 - 1) * 18 * shake;\n' +
      '  cam.offsetY = (Math.random() * 2 - 1) * 18 * shake;\n' +
      '  cam.angle = (Math.random() * 2 - 1) * 0.035 * shake;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Apply trauma offsets only to the render view matrix—never mutate the camera logical target coordinates.'
  ],

  // =========================================================================
  // TRUNK 2 — Procedural 3D Modeling, Shaders & Simulated Hardware (19–34, Violet)
  // =========================================================================
  [
    19,
    2,
    1,
    1,
    '3D Modeling & Hardware Simulation Hub',
    'SYS',
    'Active',
    'Three.js / GLSL',
    ['trunk-2', '3d', 'hardware-sim'],
    '### 3D Modeling & Hardware Simulation Hub\n' +
      'Synthesizes parametric 3D meshes, physically based materials, and live simulated computer hardware inside the browser. Connects [[Procedural Mesh Generation (Vertices, Normals, UVs)]], [[Realistic 3D Motherboard & PCB Trace Generator]], [[Boolean Logic Gates (NAND, NOR, XOR) Simulator]], and [[Custom Virtual CPU & Assembly Fetch-Decode-Execute]].\n\n' +
      '```javascript\n' +
      'export function createHardwareSceneRig(THREE, renderer) {\n' +
      '  const scene = new THREE.Scene();\n' +
      '  scene.background = new THREE.Color(0x000000);\n' +
      '  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);\n' +
      '  camera.position.set(8, 7, 10);\n' +
      '  return { scene, camera, renderer };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Dispose procedural `BufferGeometry` and `Material` instances when rebuilding parametric hardware models to prevent WebGL context memory leaks.'
  ],
  [
    20,
    2,
    19,
    2,
    'Procedural Mesh Generation (Vertices, Normals, UVs)',
    'SYS',
    'Active',
    'Three.js / GLSL',
    ['geometry', 'buffers', 'webgl'],
    '### Procedural Mesh Generation (Vertices, Normals, UVs)\n' +
      'Constructs indexed triangle meshes directly in `Float32Array` and `Uint32Array` attribute buffers with analytical surface normals and planar/cylindrical UV unwrapping. Feeds [[Three.js / WebGL PBR Material & Lighting Rig]] and [[Constructive Solid Geometry (CSG) & Voxel Sculpting]].\n\n' +
      '```javascript\n' +
      'export function buildQuadBuffer(THREE, w = 2, h = 2) {\n' +
      '  const geo = new THREE.BufferGeometry();\n' +
      '  const hw = w * 0.5, hh = h * 0.5;\n' +
      '  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([\n' +
      '    -hw, 0, -hh,  hw, 0, -hh,  hw, 0, hh,  -hw, 0, hh\n' +
      '  ]), 3));\n' +
      '  geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array([\n' +
      '    0, 1, 0,  0, 1, 0,  0, 1, 0,  0, 1, 0\n' +
      '  ]), 3));\n' +
      '  geo.setIndex([0, 2, 1, 0, 3, 2]);\n' +
      '  return geo;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Ensure counter-clockwise (CCW) vertex winding when viewed from outside the surface so backface culling renders the exterior.'
  ],
  [
    21,
    2,
    20,
    3,
    'Three.js / WebGL PBR Material & Lighting Rig',
    'UI',
    'Active',
    'Three.js / GLSL',
    ['pbr', 'lighting', 'threejs'],
    '### Three.js / WebGL PBR Material & Lighting Rig\n' +
      'Configures metallic-roughness PBR shaders (`metalness`, `roughness`, `clearcoat`, `emissiveMap`) paired with a three-point key/rim/fill lighting rig for realistic solder mask, brushed aluminum heatsinks, and gold pins in [[Realistic 3D Motherboard & PCB Trace Generator]].\n\n' +
      '```javascript\n' +
      'export function createHardwareMaterials(THREE) {\n' +
      '  return {\n' +
      '    pcbMask: new THREE.MeshStandardMaterial({ color: 0x071318, roughness: 0.42, metalness: 0.15 }),\n' +
      '    goldPin: new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.92 }),\n' +
      '    heatsink: new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.30, metalness: 0.85 })\n' +
      '  };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Enable `ACESFilmicToneMapping` on the WebGLRenderer so high-intensity emissive LEDs retain rich color saturation instead of clipping to pure white.'
  ],
  [
    22,
    2,
    20,
    3,
    'GLSL Vertex & Fragment Shader Lab',
    'UI',
    'Active',
    'Three.js / GLSL',
    ['glsl', 'shaders', 'webgl'],
    '### GLSL Vertex & Fragment Shader Lab\n' +
      'Writes custom GPU vertex displacement and procedural fragment shaders for animated copper bus pulses, thermal heatmaps, and holographic selection outlines. Directly powers [[CRT Monitor & Terminal Phosphor Shader]].\n\n' +
      '```glsl\n' +
      'precision highp float;\n' +
      'uniform float uTime;\n' +
      'varying vec2 vUv;\n' +
      'void main() {\n' +
      '  float pulse = smoothstep(0.92, 1.0, sin(vUv.x * 24.0 - uTime * 5.0));\n' +
      '  vec3 base = vec3(0.02, 0.05, 0.08);\n' +
      '  vec3 trace = vec3(0.02, 0.71, 0.83) * pulse;\n' +
      '  gl_FragColor = vec4(base + trace, 1.0);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Always declare `precision highp float;` at the top of fragment shaders to prevent banding artifacts on mobile GPUs.'
  ],
  [
    23,
    2,
    20,
    3,
    'Constructive Solid Geometry (CSG) & Voxel Sculpting',
    'SYS',
    'Planned',
    'Three.js / GLSL',
    ['csg', 'voxels', 'marching-cubes'],
    '### Constructive Solid Geometry (CSG) & Voxel Sculpting\n' +
      'Combines signed distance fields (SDF) and BSP boolean operations (`Union`, `Subtract`, `Intersect`) to carve fan cutouts, screw holes, and heatsink channels. Integrates with [[3D GPU Shroud, Heatsink Fins & Fan Blade Rig]].\n\n' +
      '```javascript\n' +
      'export const sdBox = (px, py, pz, bx, by, bz) => {\n' +
      '  const qx = Math.abs(px) - bx, qy = Math.abs(py) - by, qz = Math.abs(pz) - bz;\n' +
      '  const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));\n' +
      '  return out + Math.min(Math.max(qx, Math.max(qy, qz)), 0);\n' +
      '};\n' +
      'export const opSubtract = (d1, d2) => Math.max(d1, -d2);\n' +
      '```\n' +
      '**Edge-Case Tip:** Weld coplanar vertices after CSG boolean subtraction to eliminate T-junction hairline cracks.'
  ],
  [
    24,
    2,
    20,
    3,
    'Skeletal Rigging & Two-Bone Inverse Kinematics',
    'MECH',
    'Planned',
    'Three.js / GLSL',
    ['ik', 'rigging', 'animation'],
    '### Skeletal Rigging & Two-Bone Inverse Kinematics\n' +
      'Solves analytical Law-of-Cosines two-bone IK for robotic assembly arms, articulated cable clamps, and character limbs in [[Interactive PC Builder & Cable Routing Physics]].\n\n' +
      '```javascript\n' +
      'export function solveTwoBoneIK(a, b, targetDist) {\n' +
      '  const d = Math.max(0.001, Math.min(a + b - 0.001, targetDist));\n' +
      '  const cosA = (a * a + d * d - b * b) / (2 * a * d);\n' +
      '  const cosB = (a * a + b * b - d * d) / (2 * a * b);\n' +
      '  return {\n' +
      '    shoulderAngle: Math.acos(Math.max(-1, Math.min(1, cosA))),\n' +
      '    elbowAngle: Math.PI - Math.acos(Math.max(-1, Math.min(1, cosB)))\n' +
      '  };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Clamp `targetDist` slightly below `a + b` so `acos` inputs remain strictly inside `[-1, 1]` without snapping.'
  ],
  [
    25,
    2,
    19,
    2,
    'Realistic 3D Motherboard & PCB Trace Generator',
    'SYS',
    'Active',
    'Three.js / GLSL',
    ['motherboard', 'pcb', 'hardware-3d'],
    '### Realistic 3D Motherboard & PCB Trace Generator\n' +
      'Procedurally generates multi-layer FR4 printed circuit boards with 45-degree Manhattan bus traces, instanced SMD capacitors, VRM chokes, DIMM slots, and PCIe x16 connectors. Links directly to [[3D CPU Die, Pins & Heatspreader Geometry]] and [[Interactive PC Builder & Cable Routing Physics]].\n\n' +
      '```javascript\n' +
      'export function generateBusTracePoints(startX, startZ, endX, endZ) {\n' +
      '  const dx = endX - startX, dz = endZ - startZ;\n' +
      '  const diag = Math.min(Math.abs(dx), Math.abs(dz));\n' +
      '  const midX = startX + Math.sign(dx) * diag;\n' +
      '  const midZ = startZ + Math.sign(dz) * diag;\n' +
      '  return [[startX, 0.02, startZ], [midX, 0.02, midZ], [endX, 0.02, endZ]];\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Use `THREE.InstancedMesh` for SMD resistors, pins, and solder vias so 2,000+ board details render in a single draw call.'
  ],
  [
    26,
    2,
    25,
    3,
    '3D CPU Die, Pins & Heatspreader Geometry',
    'SYS',
    'Active',
    'Three.js / GLSL',
    ['cpu', 'silicon-die', 'hardware-3d'],
    '### 3D CPU Die, Pins & Heatspreader Geometry\n' +
      'Models an organic substrate package with an instanced LGA/PGA gold contact grid, exposed multi-core silicon die chiplets, and a removable nickel-plated integrated heatspreader (IHS) driven by live thermal shader gradients from [[4-Bit & 8-Bit ALU (Arithmetic Logic Unit) Engine]].\n\n' +
      '```javascript\n' +
      'export function buildPinGridMatrix(THREE, rows = 24, cols = 24, pitch = 0.08) {\n' +
      '  const matrices = [];\n' +
      '  const dummy = new THREE.Object3D();\n' +
      '  for (let r = 0; r < rows; r++) {\n' +
      '    for (let c = 0; c < cols; c++) {\n' +
      '      if (r > 7 && r < 16 && c > 7 && c < 16) continue; // Center capacitor cavity\n' +
      '      dummy.position.set((c - cols / 2) * pitch, -0.06, (r - rows / 2) * pitch);\n' +
      '      dummy.updateMatrix();\n' +
      '      matrices.push(dummy.matrix.clone());\n' +
      '    }\n' +
      '  }\n' +
      '  return matrices;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Offset the IHS mesh by `+0.005` units above the silicon die to eliminate z-fighting when toggling X-ray cutaway mode.'
  ],
  [
    27,
    2,
    25,
    3,
    '3D GPU Shroud, Heatsink Fins & Fan Blade Rig',
    'SYS',
    'Prototype',
    'Three.js / GLSL',
    ['gpu', 'heatsink', 'hardware-3d'],
    '### 3D GPU Shroud, Heatsink Fins & Fan Blade Rig\n' +
      'Constructs a triple-slot graphics accelerator with instanced aluminum fin stacks, copper heatpipes, axial fan blades pitched at `32°`, and RPM-coupled angular velocity. Connects to [[Interactive PC Builder & Cable Routing Physics]].\n\n' +
      '```javascript\n' +
      'export function stepFanCluster(fans, rpm, dt) {\n' +
      '  const radPerSec = (rpm / 60) * Math.PI * 2;\n' +
      '  for (let i = 0; i < fans.length; i++) {\n' +
      '    fans[i].rotation.y += radPerSec * dt;\n' +
      '  }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Wrap fan angles modulo `2 * Math.PI` so floating-point precision never degrades after long classroom sessions.'
  ],
  [
    28,
    2,
    25,
    3,
    'Interactive PC Builder & Cable Routing Physics',
    'MECH',
    'Active',
    'Three.js / GLSL',
    ['pc-builder', 'catenary', 'lab'],
    '### Interactive PC Builder & Cable Routing Physics\n' +
      'Lets students snap CPU, RAM, and GPU assemblies into keyed motherboard slots, route flexible catenary PSU cables, and run a simulated POST boot verification check. Combines [[3D CPU Die, Pins & Heatspreader Geometry]] and [[3D GPU Shroud, Heatsink Fins & Fan Blade Rig]].\n\n' +
      '```javascript\n' +
      'export function validatePostBoot(build) {\n' +
      '  const errors = [];\n' +
      '  if (!build.cpuSeated) errors.push("ERR_NO_CPU: Seat processor in LGA socket");\n' +
      '  if (!build.thermalPaste) errors.push("ERR_THERMAL: Apply thermal interface material");\n' +
      '  if (build.dimmCount < 1) errors.push("ERR_MEM: Populate DIMM_A2 memory channel");\n' +
      '  if (!build.eps8PinConnected) errors.push("ERR_PWR: Connect 8-pin CPU EPS power");\n' +
      '  return { ok: errors.length === 0, errors };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Enforce installation dependency order (CPU before cooler, RAM latches open before insertion) for authentic troubleshooting labs.'
  ],
  [
    29,
    2,
    19,
    2,
    'Boolean Logic Gates (NAND, NOR, XOR) Simulator',
    'LAB',
    'Verified',
    'Custom / Web',
    ['logic-gates', 'boolean', 'simulator'],
    '### Boolean Logic Gates (NAND, NOR, XOR) Simulator\n' +
      'Evaluates directed acyclic and cyclic digital logic networks (`AND`, `OR`, `NOT`, `NAND`, `NOR`, `XOR`, `DFF`) with tick-based signal propagation delays so SR latches and flip-flops stabilize cleanly. Powers [[4-Bit & 8-Bit ALU (Arithmetic Logic Unit) Engine]] and [[Intermediate Lab: 3D Logic Gate Puzzle Game]].\n\n' +
      '```javascript\n' +
      'export const GATES = {\n' +
      '  AND: (a, b) => (a & b) ? 1 : 0,\n' +
      '  OR: (a, b) => (a | b) ? 1 : 0,\n' +
      '  NOT: (a) => a ? 0 : 1,\n' +
      '  NAND: (a, b) => (a & b) ? 0 : 1,\n' +
      '  NOR: (a, b) => (a | b) ? 0 : 1,\n' +
      '  XOR: (a, b) => (a ^ b) ? 1 : 0\n' +
      '};\n' +
      '```\n' +
      '**Edge-Case Tip:** Double-buffer wire states (`nextState` -> `currState`) per propagation tick so feedback loops like NAND SR-latches oscillate or settle deterministically without infinite recursion.'
  ],
  [
    30,
    2,
    29,
    3,
    '4-Bit & 8-Bit ALU (Arithmetic Logic Unit) Engine',
    'LAB',
    'Active',
    'Custom / Web',
    ['alu', 'adder', 'digital-logic'],
    '### 4-Bit & 8-Bit ALU (Arithmetic Logic Unit) Engine\n' +
      'Chains full-adder slices built from [[Boolean Logic Gates (NAND, NOR, XOR) Simulator]] with opcode multiplexers (`ADD`, `SUB`, `AND`, `OR`, `XOR`, `SHL`) and status flags (`Z` Zero, `C` Carry, `N` Negative, `V` Overflow). Feeds [[Custom Virtual CPU & Assembly Fetch-Decode-Execute]].\n\n' +
      '```javascript\n' +
      'export function executeALU8(a, b, op) {\n' +
      '  const ua = a & 0xff, ub = b & 0xff;\n' +
      '  let raw = 0;\n' +
      '  if (op === "ADD") raw = ua + ub;\n' +
      '  else if (op === "SUB") raw = (ua - ub) & 0x1ff;\n' +
      '  else if (op === "AND") raw = ua & ub;\n' +
      '  else if (op === "OR") raw = ua | ub;\n' +
      '  else if (op === "XOR") raw = ua ^ ub;\n' +
      '  const out = raw & 0xff;\n' +
      '  return { out, Z: out === 0 ? 1 : 0, C: (raw >> 8) & 1, N: (out >> 7) & 1 };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Compute two\'s-complement signed overflow `V` explicitly via `((~(ua ^ ub) & (ua ^ out)) >> 7) & 1` for `ADD`.'
  ],
  [
    31,
    2,
    29,
    3,
    'Simulated RAM, Cache Lines & Address Bus',
    'SYS',
    'Active',
    'Custom / Web',
    ['ram', 'cache', 'memory-bus'],
    '### Simulated RAM, Cache Lines & Address Bus\n' +
      'Visualizes 16-bit address bus decoding, direct-mapped and 2-way set-associative L1 cache hits/misses, and memory-mapped I/O (MMIO) regions for framebuffers and serial consoles. Connects [[4-Bit & 8-Bit ALU (Arithmetic Logic Unit) Engine]] to [[Custom Virtual CPU & Assembly Fetch-Decode-Execute]].\n\n' +
      '```javascript\n' +
      'export class DirectMappedCache {\n' +
      '  constructor(lines = 16) {\n' +
      '    this.lines = lines;\n' +
      '    this.tags = new Int32Array(lines).fill(-1);\n' +
      '    this.hits = 0; this.misses = 0;\n' +
      '  }\n' +
      '  access(addr) {\n' +
      '    const idx = addr & (this.lines - 1);\n' +
      '    const tag = addr >> 4;\n' +
      '    if (this.tags[idx] === tag) { this.hits++; return true; }\n' +
      '    this.tags[idx] = tag; this.misses++; return false;\n' +
      '  }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Route MMIO addresses (e.g., `0xF000–0xFFFF`) to bypass data caching so live peripheral status registers never serve stale values.'
  ],
  [
    32,
    2,
    29,
    3,
    'Custom Virtual CPU & Assembly Fetch-Decode-Execute',
    'LAB',
    'Verified',
    'Custom / Web',
    ['cpu-emulator', 'assembly', 'isa'],
    '### Custom Virtual CPU & Assembly Fetch-Decode-Execute\n' +
      'A playable 8-bit/16-bit educational CPU emulator with 4 general-purpose registers (`R0–R3`), Program Counter (`PC`), Stack Pointer (`SP`), and single-step instruction tracing. Powers [[Diegetic In-Game OS & Command-Line Terminal]] and [[Advanced Lab: C++ Memory & Simulated CPU]].\n\n' +
      '```javascript\n' +
      'export class MiniCPU {\n' +
      '  constructor() { this.reg = new Uint8Array(4); this.mem = new Uint8Array(256); this.pc = 0; this.halted = false; }\n' +
      '  step() {\n' +
      '    if (this.halted) return;\n' +
      '    const op = this.mem[this.pc++], a = this.mem[this.pc++], b = this.mem[this.pc++];\n' +
      '    if (op === 0x01) this.reg[a & 3] = b;                   // LDI Ra, imm\n' +
      '    else if (op === 0x02) this.reg[a & 3] += this.reg[b & 3]; // ADD Ra, Rb\n' +
      '    else if (op === 0xff) this.halted = true;               // HLT\n' +
      '  }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Enforce a maximum instruction budget per frame (e.g., `10,000` cycles) so student infinite loops (`JMP 0`) cannot freeze the browser UI.'
  ],
  [
    33,
    2,
    19,
    2,
    'CRT Monitor & Terminal Phosphor Shader',
    'UI',
    'Active',
    'Three.js / GLSL',
    ['crt', 'phosphor', 'post-fx'],
    '### CRT Monitor & Terminal Phosphor Shader\n' +
      'Transforms an off-screen HTML5 `<canvas>` framebuffer into a curved glass CRT display with aperture-grille scanlines, subtle chromatic aberration, and phosphor persistence. Wraps [[Diegetic In-Game OS & Command-Line Terminal]] and links to [[GLSL Vertex & Fragment Shader Lab]].\n\n' +
      '```glsl\n' +
      'precision highp float;\n' +
      'uniform sampler2D uScreen;\n' +
      'varying vec2 vUv;\n' +
      'void main() {\n' +
      '  vec2 uv = vUv * 2.0 - 1.0;\n' +
      '  uv *= 1.0 + 0.08 * dot(uv, uv);\n' +
      '  vec2 tex = uv * 0.5 + 0.5;\n' +
      '  float scan = 0.88 + 0.12 * sin(tex.y * 480.0 * 3.14159);\n' +
      '  vec3 col = texture2D(uScreen, clamp(tex, 0.0, 1.0)).rgb * scan;\n' +
      '  gl_FragColor = vec4(col, 1.0);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Discard or mask pixels where `tex.x < 0.0 || tex.x > 1.0 || tex.y < 0.0 || tex.y > 1.0` to form crisp rounded bezel corners.'
  ],
  [
    34,
    2,
    33,
    3,
    'Diegetic In-Game OS & Command-Line Terminal',
    'UI',
    'Active',
    'Custom / Web',
    ['terminal', 'diegetic-ui', 'shell'],
    '### Diegetic In-Game OS & Command-Line Terminal\n' +
      'Embeds a sandboxed virtual filesystem and command interpreter (`help`, `ls`, `cat`, `ping`, `decode`, `submit`) directly onto in-world computer screens. Connects [[CRT Monitor & Terminal Phosphor Shader]] with [[In-Game CTF Terminal: Progressive Flag Validation]].\n\n' +
      '```javascript\n' +
      'export function runVirtualCommand(raw, fs) {\n' +
      '  const [cmd, ...args] = String(raw || "").trim().split(/\\s+/);\n' +
      '  if (!cmd) return "";\n' +
      '  if (cmd === "help") return "Commands: ls, cat <file>, clear";\n' +
      '  if (cmd === "ls") return Object.keys(fs).join("  ");\n' +
      '  if (cmd === "cat") return fs[args[0]] || "cat: file not found";\n' +
      '  return cmd + ": command not found";\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Keep the virtual filesystem strictly in-memory as a plain JS object—never evaluate user commands with `eval` or `Function`.'
  ],

  // =========================================================================
  // TRUNK 3 — Gamified Quizzes, Vocab Mechanics & CS Educator Studio (35–50, Amber)
  // =========================================================================
  [
    35,
    3,
    1,
    1,
    'Gamified Learning & Quiz Engine Hub',
    'LAB',
    'Active',
    'Custom / Web',
    ['trunk-3', 'edtech', 'gamification'],
    '### Gamified Learning & Quiz Engine Hub\n' +
      'Turns computer science and cybersecurity curricula into playable browser experiences backed by [[In-Game Quiz Gate & Boss-Battle Trivia System]], [[Dynamic Vocab Flashcard & Term-Matcher Mini-Game]], [[Google Apps Script (Code.gs + HtmlService) Game Host]], and [[Auto-Graded Student Submission & Rubric Pipeline]].\n\n' +
      '```javascript\n' +
      'export function computeMasteryRate(attempts) {\n' +
      '  if (!attempts.length) return 0;\n' +
      '  const correct = attempts.filter((a) => a.passed).length;\n' +
      '  return Math.round((correct / attempts.length) * 100);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Separate formative practice attempts from summative checkpoints so students feel safe experimenting without permanent score penalties.'
  ],
  [
    36,
    3,
    35,
    2,
    'In-Game Quiz Gate & Boss-Battle Trivia System',
    'MECH',
    'Verified',
    'HTML5 / WebGL',
    ['quiz-gate', 'boss-battle', 'trivia'],
    '### In-Game Quiz Gate & Boss-Battle Trivia System\n' +
      'Integrates interactive trivia checkpoints directly into gameplay: answering a concept check lowers boss shields, unlocks security airlocks, or charges special abilities. Consumes [[JSON Question Bank & Difficulty Scaling Schema]] and feeds [[Live Scoreboard, Streak Multipliers & Hint Economy]].\n\n' +
      '```javascript\n' +
      'export function resolveBossTrivia(boss, question, choiceIdx) {\n' +
      '  const hit = choiceIdx === question.answerIndex;\n' +
      '  if (hit) boss.hp = Math.max(0, boss.hp - question.damage);\n' +
      '  return { hit, remainingHp: boss.hp, defeated: boss.hp === 0, explanation: question.explanation };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Pause enemy projectile timers while a quiz overlay is active so players are tested on comprehension rather than menu-reading speed.'
  ],
  [
    37,
    3,
    36,
    3,
    'Dynamic Vocab Flashcard & Term-Matcher Mini-Game',
    'MECH',
    'Active',
    'HTML5 / WebGL',
    ['vocab', 'spaced-repetition', 'flashcards'],
    '### Dynamic Vocab Flashcard & Term-Matcher Mini-Game\n' +
      'Implements lightweight Leitner box spaced repetition inside collectible in-game data orbs so missed terms reappear sooner until mastered. Connects to [[Beginner Lab: 100% HTML Arcade + 5 Vocab Gates]].\n\n' +
      '```javascript\n' +
      'export function updateLeitnerBox(card, isCorrect) {\n' +
      '  const nextBox = isCorrect ? Math.min(5, (card.box || 1) + 1) : 1;\n' +
      '  return { ...card, box: nextBox, weight: 6 - nextBox };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Shuffle answer choice positions on every draw and track the correct answer by string/ID rather than fixed index `0`.'
  ],
  [
    38,
    3,
    36,
    3,
    'JSON Question Bank & Difficulty Scaling Schema',
    'DOC',
    'Verified',
    'Custom / Web',
    ['schema', 'json', 'adaptive'],
    '### JSON Question Bank & Difficulty Scaling Schema\n' +
      'Standardizes portable, self-contained question banks with difficulty tiers (`1–3`), tags, distractors, and post-answer explanations so teachers can swap topics without editing game engine code. Feeds [[In-Game Quiz Gate & Boss-Battle Trivia System]].\n\n' +
      '```javascript\n' +
      'export function selectAdaptiveQuestion(bank, masteryScore, usedIds) {\n' +
      '  const targetTier = masteryScore >= 80 ? 3 : masteryScore >= 45 ? 2 : 1;\n' +
      '  const pool = bank.filter((q) => !usedIds.has(q.id) && q.tier === targetTier);\n' +
      '  const fallback = pool.length ? pool : bank.filter((q) => !usedIds.has(q.id));\n' +
      '  return fallback[Math.floor(Math.random() * fallback.length)] || null;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Reset `usedIds` gracefully when a student exhausts the entire question bank during extended review sessions.'
  ],
  [
    39,
    3,
    36,
    3,
    'Procedural Syntax-Repair & Fill-in-the-Blank Puzzles',
    'LAB',
    'Active',
    'Custom / Web',
    ['syntax-puzzle', 'code-completion', 'lab'],
    '### Procedural Syntax-Repair & Fill-in-the-Blank Puzzles\n' +
      'Presents broken or incomplete code snippets inside [[Diegetic In-Game OS & Command-Line Terminal]] where students restore missing operators, loop bounds, or type annotations to re-energize broken subsystems.\n\n' +
      '```javascript\n' +
      'export function verifyCodeBlank(template, userToken, expectedRegex) {\n' +
      '  const cleaned = String(userToken || "").trim();\n' +
      '  const passed = expectedRegex.test(cleaned);\n' +
      '  return { passed, rendered: template.replace("___", cleaned || "___") };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Normalize whitespace around operators (`i < n` vs `i<n`) in regex validators so valid formatting variations never fail.'
  ],
  [
    40,
    3,
    35,
    2,
    'Live Scoreboard, Streak Multipliers & Hint Economy',
    'MECH',
    'Active',
    'Custom / Web',
    ['scoring', 'streaks', 'hints'],
    '### Live Scoreboard, Streak Multipliers & Hint Economy\n' +
      'Rewards consecutive accurate answers with capped combo multipliers (`1.0x` to `2.5x`) while letting students spend earned energy tokens on progressive hints rather than guessing blindly. Connects to [[LocalStorage Progress & Exportable Student Report Card]].\n\n' +
      '```javascript\n' +
      'export function scoreQuizEvent(state, { correct, hintUsed }) {\n' +
      '  if (!correct) return { ...state, streak: 0 };\n' +
      '  const streak = state.streak + 1;\n' +
      '  const mult = Math.min(2.5, 1 + streak * 0.25);\n' +
      '  const base = hintUsed ? 60 : 100;\n' +
      '  return { ...state, streak, score: state.score + Math.round(base * mult) };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Never allow hint deductions to drop a student\'s cumulative score below zero.'
  ],
  [
    41,
    3,
    35,
    2,
    'Google Apps Script (Code.gs + HtmlService) Game Host',
    'LAB',
    'Verified',
    'Google Apps Script',
    ['apps-script', 'google-sheets', 'classroom'],
    '### Google Apps Script (Code.gs + HtmlService) Game Host\n' +
      'Deploys single-file HTML5 educational games inside Google Workspace via `HtmlService` and appends verified student completion telemetry directly into a teacher-owned Google Sheet. Pairs with [[Auto-Graded Student Submission & Rubric Pipeline]].\n\n' +
      '```javascript\n' +
      '// Code.gs\n' +
      'function doGet() {\n' +
      '  return HtmlService.createHtmlOutputFromFile("Index")\n' +
      '    .setTitle("CXRPOS Classroom Lab")\n' +
      '    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);\n' +
      '}\n' +
      'function submitLabScore(payload) {\n' +
      '  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Scores");\n' +
      '  sheet.appendRow([new Date(), payload.studentId, payload.score, payload.masteryPct]);\n' +
      '  return { ok: true };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Use `LockService.getScriptLock()` around `sheet.appendRow` when 30+ students submit simultaneously in the same classroom period.'
  ],
  [
    42,
    3,
    41,
    3,
    'Auto-Graded Student Submission & Rubric Pipeline',
    'QA',
    'Active',
    'Google Apps Script',
    ['autograder', 'rubric', 'assessment'],
    '### Auto-Graded Student Submission & Rubric Pipeline\n' +
      'Evaluates student code or lab artifacts against weighted rubric criteria (`Correctness`, `Edge-Case Safety`, `Clarity`) and generates actionable line-by-line feedback. Connects to [[Automated Edge-Case & Unit-Test Generator]].\n\n' +
      '```javascript\n' +
      'export function evaluateRubric(criteria, results) {\n' +
      '  let earned = 0, max = 0;\n' +
      '  const breakdown = criteria.map((c) => {\n' +
      '    max += c.weight;\n' +
      '    const pts = results[c.id] ? c.weight : 0;\n' +
      '    earned += pts;\n' +
      '    return { id: c.id, label: c.label, earned: pts, max: c.weight };\n' +
      '  });\n' +
      '  return { earned, max, percent: max ? Math.round((earned / max) * 100) : 0, breakdown };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Award partial credit per unit test case rather than all-or-nothing binary grading so beginners see incremental progress.'
  ],
  [
    43,
    3,
    35,
    2,
    'Beginner Lab: 100% HTML Arcade + 5 Vocab Gates',
    'LAB',
    'Verified',
    'HTML5 / WebGL',
    ['beginner-lab', 'arcade', 'curriculum'],
    '### Beginner Lab: 100% HTML Arcade + 5 Vocab Gates\n' +
      'Introductory week-1 lab combining [[Single-File 100% HTML Game Skeleton]] with [[Dynamic Vocab Flashcard & Term-Matcher Mini-Game]]. Students customize player physics constants and author 5 domain vocabulary gates.\n\n' +
      '```javascript\n' +
      'export const STARTER_GATES = [\n' +
      '  { id: "g1", term: "Frame Rate (FPS)", prompt: "Rendered frames per second", unlocked: false },\n' +
      '  { id: "g2", term: "Delta Time (dt)", prompt: "Elapsed seconds since last frame", unlocked: false },\n' +
      '  { id: "g3", term: "AABB", prompt: "Axis-Aligned Bounding Box", unlocked: false }\n' +
      '];\n' +
      '```\n' +
      '**Edge-Case Tip:** Include an inline `// TODO:` checklist directly inside the single HTML file so students never lose track of required deliverables.'
  ],
  [
    44,
    3,
    43,
    3,
    'Intermediate Lab: 3D Logic Gate Puzzle Game',
    'LAB',
    'Active',
    'Three.js / GLSL',
    ['intermediate-lab', '3d-puzzle', 'logic'],
    '### Intermediate Lab: 3D Logic Gate Puzzle Game\n' +
      'Mid-semester lab linking [[Three.js / WebGL PBR Material & Lighting Rig]] with [[Boolean Logic Gates (NAND, NOR, XOR) Simulator]]. Students wire physical 3D breadboard switches to satisfy truth-table door locks.\n\n' +
      '```javascript\n' +
      'export function verifyTruthTable(circuitFn, expectedRows) {\n' +
      '  return expectedRows.every(([a, b, expected]) => circuitFn(a, b) === expected);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Highlight active high-voltage (`1`) wires in bright cyan `#06b6d4` and low (`0`) wires in dim slate so signal flow is immediately legible.'
  ],
  [
    45,
    3,
    43,
    3,
    'Advanced Lab: C++ Memory & Simulated CPU',
    'LAB',
    'Planned',
    'C++ / SDL2',
    ['advanced-lab', 'cpp20', 'cpu'],
    '### Advanced Lab: C++ Memory & Simulated CPU\n' +
      'Capstone systems lab combining [[C++ Arena, Stack & Pool Memory Allocators]] with [[Custom Virtual CPU & Assembly Fetch-Decode-Execute]]. Students implement instruction decoding and verify zero memory leaks under sanitizers.\n\n' +
      '```cpp\n' +
      '#include <cstdint>\n' +
      'struct CpuState { uint8_t r[4]{}; uint8_t pc = 0; bool z = false; };\n' +
      'inline void ExecSub(CpuState& s, uint8_t dst, uint8_t src) noexcept {\n' +
      '  s.r[dst & 3] = static_cast<uint8_t>(s.r[dst & 3] - s.r[src & 3]);\n' +
      '  s.z = (s.r[dst & 3] == 0);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Mask register indices with `& 3` so malformed student bytecode cannot trigger out-of-bounds array indexing.'
  ],
  [
    46,
    3,
    35,
    2,
    'Claude & Gemini Prompt Patterns for Educators',
    'DOC',
    'Active',
    'Custom / Web',
    ['prompts', 'ai-pedagogy', 'byok'],
    '### Claude & Gemini Prompt Patterns for Educators\n' +
      'Structured system-prompt templates for generating scaffolded `// TODO:` labs, distractor-rich multiple-choice banks, and Socratic hints via CXRPOS BYOK integration. Connects to [[Automated Edge-Case & Unit-Test Generator]].\n\n' +
      '```javascript\n' +
      'export function buildEducatorPrompt(topic, gradeLevel, language) {\n' +
      '  return [\n' +
      '    "Role: CS Curriculum Architect.",\n' +
      '    "Topic: " + topic + " | Level: " + gradeLevel + " | Lang: " + language,\n' +
      '    "Output: 1) Scaffolded // TODO: starter code, 2) 5 unit assertions, 3) 100-pt rubric."\n' +
      '  ].join("\\n");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Instruct models to output JSON question banks in fenced code blocks so parsers can ingest them deterministically without regex fragility.'
  ],
  [
    47,
    3,
    46,
    3,
    'Automated Edge-Case & Unit-Test Generator',
    'QA',
    'Active',
    'Custom / Web',
    ['unit-tests', 'edge-cases', 'qa'],
    '### Automated Edge-Case & Unit-Test Generator\n' +
      'Generates boundary assertions (empty arrays, negative coordinates, zero divisors, Unicode strings) to accompany [[Auto-Graded Student Submission & Rubric Pipeline]].\n\n' +
      '```javascript\n' +
      'export function runAssertionSuite(fn, cases) {\n' +
      '  return cases.map(({ name, args, expected }) => {\n' +
      '    try {\n' +
      '      const actual = fn(...args);\n' +
      '      return { name, pass: Object.is(actual, expected), actual, expected };\n' +
      '    } catch (err) {\n' +
      '      return { name, pass: false, error: err.message };\n' +
      '    }\n' +
      '  });\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Wrap every student function invocation in `try/catch` so a thrown exception reports a clean test failure rather than crashing the runner.'
  ],
  [
    48,
    3,
    35,
    2,
    'Accessibility: Dyslexia Fonts, Colorblind Palettes & TTS',
    'UI',
    'Verified',
    'Custom / Web',
    ['accessibility', 'a11y', 'tts'],
    '### Accessibility: Dyslexia Fonts, Colorblind Palettes & TTS\n' +
      'Ensures every classroom game and lab supports high-contrast Okabe-Ito colorblind-safe palettes, adjustable line spacing, keyboard-only navigation, and Web Speech API (`speechSynthesis`) narration. Links to [[LocalStorage Progress & Exportable Student Report Card]].\n\n' +
      '```javascript\n' +
      'export function speakPromptText(text) {\n' +
      '  if (!("speechSynthesis" in window)) return;\n' +
      '  window.speechSynthesis.cancel();\n' +
      '  const utter = new SpeechSynthesisUtterance(String(text || ""));\n' +
      '  utter.rate = 0.98;\n' +
      '  window.speechSynthesis.speak(utter);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Never encode game state or quiz feedback by color alone; always pair colors with distinct icons, patterns, or text badges.'
  ],
  [
    49,
    3,
    48,
    3,
    'LocalStorage Progress & Exportable Student Report Card',
    'DOC',
    'Active',
    'Custom / Web',
    ['report-card', 'localstorage', 'privacy'],
    '### LocalStorage Progress & Exportable Student Report Card\n' +
      'Persists mastery milestones locally in `localStorage` and compiles a printable Markdown/HTML summary certificate with zero external student tracking. Aligns with [[Secure Secrets Management & Zero-Telemetry Architecture]].\n\n' +
      '```javascript\n' +
      'export function formatStudentSummary(studentAlias, modules) {\n' +
      '  const lines = ["# CXRPOS Lab Report: " + studentAlias];\n' +
      '  for (const m of modules) lines.push("- " + m.title + ": " + m.score + "%");\n' +
      '  return lines.join("\\n");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Allow students to enter a pseudonymous alias or roster ID rather than requiring personally identifiable information.'
  ],
  [
    50,
    3,
    35,
    2,
    'Classroom Multiplayer Kahoot-Style Room Sync',
    'SYS',
    'Planned',
    'Custom / Web',
    ['classroom-sync', 'multiplayer', 'quiz'],
    '### Classroom Multiplayer Kahoot-Style Room Sync\n' +
      'Coordinates synchronized live quiz rounds across classroom Chromebooks using room codes, authoritative server question timers, and latency-compensated streak scoring. Connects [[Live Scoreboard, Streak Multipliers & Hint Economy]] with [[Server-Authoritative Game State & Delta Validation]].\n\n' +
      '```javascript\n' +
      'export function computeSpeedBonus(elapsedMs, limitMs, maxBonus = 250) {\n' +
      '  const ratio = Math.max(0, Math.min(1, 1 - elapsedMs / Math.max(1, limitMs)));\n' +
      '  return Math.round(maxBonus * ratio);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Broadcast the server question start timestamp (`t0`) so each client displays a synchronized countdown bar despite network jitter.'
  ],

  // =========================================================================
  // TRUNK 4 — CTF Challenge Design & Cryptography Puzzles (51–67, Emerald)
  // =========================================================================
  [
    51,
    4,
    1,
    1,
    'CTF & Cryptography Lab Hub',
    'LAB',
    'Active',
    'Custom / Web',
    ['trunk-4', 'cryptography', 'ctf-design'],
    '### CTF & Cryptography Lab Hub\n' +
      'Provides safe, self-contained cryptographic and binary-literacy exercises for computer science classrooms. Connects [[Building Self-Contained Browser CTF Challenges]], [[Classical Ciphers: Caesar, Vigenere & Frequency Analysis]], [[Symmetric Encryption (AES-GCM via Web Crypto API)]], and [[Public-Key Cryptography (RSA & Diffie-Hellman Math Lab)]].\n\n' +
      '```javascript\n' +
      'export function toHex(bytes) {\n' +
      '  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Frame every classroom cipher exercise around verifiable mathematical invariants and defensive data protection rather than live target interaction.'
  ],
  [
    52,
    4,
    51,
    2,
    'Building Self-Contained Browser CTF Challenges',
    'LAB',
    'Active',
    'Custom / Web',
    ['ctf', 'sandbox', 'browser-lab'],
    '### Building Self-Contained Browser CTF Challenges\n' +
      'Packages isolated static puzzles (encoded logs, ciphertexts, and file headers) directly inside the browser sandbox so students practice analytical problem-solving offline without external servers. Integrates with [[In-Game CTF Terminal: Progressive Flag Validation]].\n\n' +
      '```javascript\n' +
      'export function createChallengeManifest(id, title, category, promptText) {\n' +
      '  return { id, title, category, promptText, solved: false };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Keep all puzzle artifacts self-contained and synthetic so classroom exercises never touch production infrastructure.'
  ],
  [
    53,
    4,
    52,
    3,
    'Classical Ciphers: Caesar, Vigenere & Frequency Analysis',
    'LAB',
    'Verified',
    'Custom / Web',
    ['caesar', 'vigenere', 'frequency-analysis'],
    '### Classical Ciphers: Caesar, Vigenere & Frequency Analysis\n' +
      'Demonstrates monoalphabetic and polyalphabetic substitution mechanics alongside letter-frequency histograms to illustrate why historical ciphers lack modern diffusion. Leads into [[XOR Bitwise Encryption & Known-Plaintext Puzzles]].\n\n' +
      '```javascript\n' +
      'export function caesarShift(text, shift) {\n' +
      '  const s = ((shift % 26) + 26) % 26;\n' +
      '  return String(text).replace(/[a-z]/gi, (ch) => {\n' +
      '    const base = ch <= "Z" ? 65 : 97;\n' +
      '    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);\n' +
      '  });\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Preserve non-alphabetic punctuation and spaces cleanly so students can recognize word boundaries during introductory labs.'
  ],
  [
    54,
    4,
    53,
    3,
    'XOR Bitwise Encryption & Known-Plaintext Puzzles',
    'LAB',
    'Active',
    'Custom / Web',
    ['xor', 'bitwise', 'stream-cipher'],
    '### XOR Bitwise Encryption & Known-Plaintext Puzzles\n' +
      'Teaches the self-inverse property of bitwise exclusive-OR (`(M ^ K) ^ K === M`) and demonstrates why reusing a static key stream leaks structural patterns across messages. Connects to [[Zero-Knowledge Proof & One-Time Pad Theory]].\n\n' +
      '```javascript\n' +
      'export function xorBytes(dataBytes, keyBytes) {\n' +
      '  const out = new Uint8Array(dataBytes.length);\n' +
      '  for (let i = 0; i < dataBytes.length; i++) {\n' +
      '    out[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length];\n' +
      '  }\n' +
      '  return out;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Operate on `Uint8Array` byte buffers rather than UTF-16 JS strings so arbitrary binary outputs never corrupt.'
  ],
  [
    55,
    4,
    52,
    3,
    'Base64, Hex, ASCII & Binary Encoding Pipelines',
    'LAB',
    'Verified',
    'Custom / Web',
    ['base64', 'hex', 'encoding'],
    '### Base64, Hex, ASCII & Binary Encoding Pipelines\n' +
      'Clarifies the critical distinction between reversible data encodings (Base64, Hex, ASCII) and cryptographic confidentiality. Builds foundational fluency for [[Binary & Hex Dump File Signature (Magic Bytes) Carving]].\n\n' +
      '```javascript\n' +
      'export function bytesToBinaryGroups(bytes) {\n' +
      '  return Array.from(bytes, (b) => b.toString(2).padStart(8, "0")).join(" ");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Use `TextEncoder` and `TextDecoder` when converting UTF-8 text to Base64 so multi-byte characters encode without `InvalidCharacterError`.'
  ],
  [
    56,
    4,
    51,
    2,
    'Cryptographic Hashing (SHA-256, Salts & Rainbow Tables)',
    'QA',
    'Verified',
    'Custom / Web',
    ['sha256', 'hashing', 'salts'],
    '### Cryptographic Hashing (SHA-256, Salts & Rainbow Tables)\n' +
      'Explains one-way collision-resistant digests, avalanche effects, and per-user random salts that defeat precomputed lookup tables. Connects to [[Authentication Best Practices (Argon2, MFA & Session Rotation)]] and [[In-Game CTF Terminal: Progressive Flag Validation]].\n\n' +
      '```javascript\n' +
      'export async function sha256Hex(message) {\n' +
      '  const data = new TextEncoder().encode(message);\n' +
      '  const digest = await crypto.subtle.digest("SHA-256", data);\n' +
      '  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Emphasize that fast hashes like SHA-256 verify file integrity, whereas password storage requires memory-hard KDFs like Argon2id.'
  ],
  [
    57,
    4,
    51,
    2,
    'Symmetric Encryption (AES-GCM via Web Crypto API)',
    'SYS',
    'Verified',
    'Custom / Web',
    ['aes-gcm', 'webcrypto', 'aead'],
    '### Symmetric Encryption (AES-GCM via Web Crypto API)\n' +
      'Demonstrates Authenticated Encryption with Associated Data (AEAD) using native browser `crypto.subtle` AES-256-GCM with fresh 96-bit random IVs so both confidentiality and ciphertext integrity are protected. Pairs with [[Digital Signatures & HMAC Message Integrity]].\n\n' +
      '```javascript\n' +
      'export async function encryptAesGcm(key, plaintext) {\n' +
      '  const iv = crypto.getRandomValues(new Uint8Array(12));\n' +
      '  const encoded = new TextEncoder().encode(plaintext);\n' +
      '  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);\n' +
      '  return { iv, cipher: new Uint8Array(cipher) };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Never reuse an IV/nonce with the same AES-GCM key; generate a fresh `12-byte` CSPRNG IV for every encryption call.'
  ],
  [
    58,
    4,
    51,
    2,
    'Public-Key Cryptography (RSA & Diffie-Hellman Math Lab)',
    'LAB',
    'Active',
    'Custom / Web',
    ['rsa', 'diffie-hellman', 'modular-math'],
    '### Public-Key Cryptography (RSA & Diffie-Hellman Math Lab)\n' +
      'Illustrates asymmetric key exchange and modular exponentiation using `BigInt` arithmetic so students observe how shared secrets are derived over public channels. Connects to [[TLS/SSL Certificate Transparency & Chain Inspection]].\n\n' +
      '```javascript\n' +
      'export function modPow(base, exp, mod) {\n' +
      '  let res = 1n, b = BigInt(base) % BigInt(mod), e = BigInt(exp), m = BigInt(mod);\n' +
      '  while (e > 0n) {\n' +
      '    if (e & 1n) res = (res * b) % m;\n' +
      '    e >>= 1n; b = (b * b) % m;\n' +
      '  }\n' +
      '  return res;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Clarify that toy small primes teach modular math visually, while production systems require 2048+ bit keys or elliptic curves (X25519/Ed25519).'
  ],
  [
    59,
    4,
    57,
    3,
    'Digital Signatures & HMAC Message Integrity',
    'QA',
    'Active',
    'Custom / Web',
    ['hmac', 'signatures', 'integrity'],
    '### Digital Signatures & HMAC Message Integrity\n' +
      'Shows how keyed-hash message authentication codes (HMAC) and asymmetric signatures detect tampering in transit and verify sender authenticity. Feeds [[JWT (JSON Web Token) Structure & Signature Verification]] and [[Save-File Schema Validation & Tamper Detection]].\n\n' +
      '```javascript\n' +
      'export async function computeHmacHex(rawKey, message) {\n' +
      '  const enc = new TextEncoder();\n' +
      '  const key = await crypto.subtle.importKey("raw", enc.encode(rawKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);\n' +
      '  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));\n' +
      '  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Always use constant-time comparison when verifying MAC digests to prevent timing side-channel leaks.'
  ],
  [
    60,
    4,
    59,
    3,
    'JWT (JSON Web Token) Structure & Signature Verification',
    'QA',
    'Active',
    'Custom / Web',
    ['jwt', 'tokens', 'verification'],
    '### JWT (JSON Web Token) Structure & Signature Verification\n' +
      'Breaks down Base64URL-encoded `header.payload.signature` tokens, explaining why payloads are readable without a key and why servers must enforce strict `alg` allowlists and `exp` expiration checks. Connects to [[Authentication Best Practices (Argon2, MFA & Session Rotation)]].\n\n' +
      '```javascript\n' +
      'export function decodeJwtHeaderPayload(token) {\n' +
      '  const parts = String(token || "").split(".");\n' +
      '  if (parts.length !== 3) return null;\n' +
      '  const parse = (seg) => JSON.parse(atob(seg.replace(/-/g, "+").replace(/_/g, "/")));\n' +
      '  return { header: parse(parts[0]), payload: parse(parts[1]) };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Never trust decoded JWT claims on a backend until the cryptographic signature and `iss`/`aud`/`exp` claims have been verified.'
  ],
  [
    61,
    4,
    52,
    3,
    'Steganography: LSB Pixel & Audio Spectrogram Puzzles',
    'LAB',
    'Active',
    'HTML5 / WebGL',
    ['steganography', 'lsb', 'canvas'],
    '### Steganography: LSB Pixel & Audio Spectrogram Puzzles\n' +
      'Demonstrates how least-significant bits (LSB) in uncompressed RGBA image buffers can embed metadata without perceptible visual distortion, reinforcing why lossless formats preserve exact bit values. Connects to [[EXIF & File Metadata Extraction Lab]].\n\n' +
      '```javascript\n' +
      'export function readPixelLsbBits(rgbaArray, bitCount) {\n' +
      '  const bits = [];\n' +
      '  for (let i = 0; i < rgbaArray.length && bits.length < bitCount; i++) {\n' +
      '    if ((i & 3) === 3) continue; // Skip alpha channel to avoid premultiplication loss\n' +
      '    bits.push(rgbaArray[i] & 1);\n' +
      '  }\n' +
      '  return bits;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Skip the alpha channel (`(i & 3) === 3`) on HTML5 Canvas `ImageData` because browsers premultiply RGB by alpha when compositing.'
  ],
  [
    62,
    4,
    52,
    3,
    'Reverse Engineering Mindset: Reading Assembly & Control Flow',
    'LAB',
    'Planned',
    'Custom / Web',
    ['control-flow', 'assembly', 'analysis'],
    '### Reverse Engineering Mindset: Reading Assembly & Control Flow\n' +
      'Teaches students to trace conditional branches, stack frames, and register state transitions using [[Custom Virtual CPU & Assembly Fetch-Decode-Execute]] so they understand how high-level `if/else` and loop constructs compile to machine instructions.\n\n' +
      '```javascript\n' +
      'export function summarizeControlFlow(instructions) {\n' +
      '  const branches = instructions.filter((op) => op.startsWith("J")).length;\n' +
      '  return { totalOps: instructions.length, branchCount: branches };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Focus classroom exercises on clean compiler-generated assembly (`-O0` vs `-O2`) to build intuition for loop unrolling and dead-code elimination.'
  ],
  [
    63,
    4,
    55,
    3,
    'Binary & Hex Dump File Signature (Magic Bytes) Carving',
    'LAB',
    'Verified',
    'Custom / Web',
    ['magic-bytes', 'hex-dump', 'forensics'],
    '### Binary & Hex Dump File Signature (Magic Bytes) Carving\n' +
      'Identifies file formats (`PNG`, `PDF`, `ZIP`, `ELF`) by inspecting leading header magic bytes rather than trusting mutable file extensions. Connects to [[Archive & Compression Forensics (ZIP Headers & CRC32)]].\n\n' +
      '```javascript\n' +
      'export function detectMagicSignature(bytes) {\n' +
      '  const hex = Array.from(bytes.slice(0, 4), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();\n' +
      '  if (hex === "89504E47") return "PNG Image";\n' +
      '  if (hex === "25504446") return "PDF Document";\n' +
      '  if (hex === "504B0304") return "ZIP Archive";\n' +
      '  return "Unknown (" + hex + ")";\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Always verify magic bytes server-side alongside MIME type checks before accepting user file uploads.'
  ],
  [
    64,
    4,
    52,
    3,
    'In-Game CTF Terminal: Progressive Flag Validation',
    'MECH',
    'Verified',
    'Custom / Web',
    ['flag-checker', 'sha256', 'terminal'],
    '### In-Game CTF Terminal: Progressive Flag Validation\n' +
      'Validates student flag submissions client-side inside [[Diegetic In-Game OS & Command-Line Terminal]] by comparing salted SHA-256 digests so answers never appear in plaintext source code. Links to [[Time-Trial & Hint-Penalty CTF Scoring Engine]].\n\n' +
      '```javascript\n' +
      'export async function verifySaltedFlag(candidate, salt, expectedDigestHex) {\n' +
      '  const data = new TextEncoder().encode(salt + ":" + String(candidate || "").trim());\n' +
      '  const hash = await crypto.subtle.digest("SHA-256", data);\n' +
      '  const actual = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");\n' +
      '  return actual === expectedDigestHex;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Use unique per-challenge random salts so identical flag formats cannot be correlated across separate puzzles.'
  ],
  [
    65,
    4,
    64,
    3,
    'Time-Trial & Hint-Penalty CTF Scoring Engine',
    'MECH',
    'Active',
    'Custom / Web',
    ['ctf-scoring', 'hints', 'pacing'],
    '### Time-Trial & Hint-Penalty CTF Scoring Engine\n' +
      'Computes fair challenge points with tiered hint deductions and completion timestamps while keeping a guaranteed floor score so students stay motivated to finish every lab. Parallels [[Live Scoreboard, Streak Multipliers & Hint Economy]].\n\n' +
      '```javascript\n' +
      'export function computeCtfPoints(basePoints, hintCostsUsed, floorRatio = 0.25) {\n' +
      '  const penalty = hintCostsUsed.reduce((sum, c) => sum + c, 0);\n' +
      '  const floor = Math.round(basePoints * floorRatio);\n' +
      '  return Math.max(floor, basePoints - penalty);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Record hints unlocked per challenge idempotently so refreshing the page never double-charges a student.'
  ],
  [
    66,
    4,
    56,
    3,
    'Password Entropy & Brute-Force Math Visualizer',
    'UI',
    'Active',
    'Custom / Web',
    ['entropy', 'passphrases', 'combinatorics'],
    '### Password Entropy & Brute-Force Math Visualizer\n' +
      'Calculates Shannon and pool-size bit entropy (`L * log2(R)`) to illustrate why multi-word passphrases outperform short complex passwords. Connects to [[Authentication Best Practices (Argon2, MFA & Session Rotation)]].\n\n' +
      '```javascript\n' +
      'export function estimatePoolEntropyBits(password) {\n' +
      '  const s = String(password || "");\n' +
      '  let pool = 0;\n' +
      '  if (/[a-z]/.test(s)) pool += 26;\n' +
      '  if (/[A-Z]/.test(s)) pool += 26;\n' +
      '  if (/[0-9]/.test(s)) pool += 10;\n' +
      '  if (/[^a-zA-Z0-9]/.test(s)) pool += 32;\n' +
      '  return pool ? Math.round(s.length * Math.log2(pool)) : 0;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Warn students that dictionary words have lower effective entropy per character than truly random diceware selections.'
  ],
  [
    67,
    4,
    51,
    2,
    'Zero-Knowledge Proof & One-Time Pad Theory',
    'DOC',
    'Planned',
    'Custom / Web',
    ['zkp', 'one-time-pad', 'information-theory'],
    '### Zero-Knowledge Proof & One-Time Pad Theory\n' +
      'Contrasts information-theoretic perfect secrecy (One-Time Pad with truly random, single-use keys) against computational hardness assumptions and interactive Zero-Knowledge Proof protocols (Schnorr identification). Links back to [[XOR Bitwise Encryption & Known-Plaintext Puzzles]].\n\n' +
      '```javascript\n' +
      'export function checkOtpInvariants(msgLen, keyLen, keyReused) {\n' +
      '  return msgLen > 0 && keyLen >= msgLen && !keyReused;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Highlight why One-Time Pads are impractical for general web scale due to key distribution, motivating [[Symmetric Encryption (AES-GCM via Web Crypto API)]].'
  ],

  // =========================================================================
  // TRUNK 5 — OSINT, Digital Forensics & Network Analysis (68–84, Indigo)
  // =========================================================================
  [
    68,
    5,
    1,
    1,
    'OSINT & Digital Forensics Hub',
    'LAB',
    'Active',
    'Custom / Web',
    ['trunk-5', 'osint', 'forensics'],
    '### OSINT & Digital Forensics Hub\n' +
      'Grounds open-source intelligence and digital forensics instruction in ethical verification, chain-of-custody hygiene, and protocol literacy. Links [[OSINT Methodology & Verification Ethics]], [[Simulated PCAP Packet Inspector & TCP Handshake Lab]], [[System Log Triage & Anomaly Timeline Reconstruction]], and [[OSINT Investigation Report & Evidence Chain Template]].\n\n' +
      '```javascript\n' +
      'export function createEvidenceEntry(id, artifactName, sha256) {\n' +
      '  return { id, artifactName, sha256, capturedAt: new Date().toISOString() };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Always hash forensic artifacts before inspection and analyze read-only copies to preserve evidentiary integrity.'
  ],
  [
    69,
    5,
    68,
    2,
    'OSINT Methodology & Verification Ethics',
    'DOC',
    'Verified',
    'Custom / Web',
    ['ethics', 'verification', 'osint'],
    '### OSINT Methodology & Verification Ethics\n' +
      'Establishes strict classroom boundaries: passive observation of public records, multi-source corroboration, zero active probing of private systems, and protection of bystander privacy. Guides [[Geolocation & Sun-Shadow / Landmark Triangulation]] and [[OSINT Investigation Report & Evidence Chain Template]].\n\n' +
      '```javascript\n' +
      'export function evaluateSourceConfidence(independentSources, primaryArtifact) {\n' +
      '  if (primaryArtifact && independentSources >= 2) return "HIGH";\n' +
      '  if (independentSources >= 1) return "MODERATE";\n' +
      '  return "UNVERIFIED";\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Require at least two independent corroborating indicators before treating any open-source claim as verified.'
  ],
  [
    70,
    5,
    68,
    2,
    'EXIF & File Metadata Extraction Lab',
    'LAB',
    'Active',
    'Custom / Web',
    ['exif', 'metadata', 'privacy'],
    '### EXIF & File Metadata Extraction Lab\n' +
      'Inspects embedded TIFF/EXIF tags (camera model, software version, creation timestamps) in synthetic sample images to teach students how metadata leaks context and how stripping metadata protects privacy. Connects to [[Steganography: LSB Pixel & Audio Spectrogram Puzzles]].\n\n' +
      '```javascript\n' +
      'export function hasJpegExifMarker(bytes) {\n' +
      '  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return false;\n' +
      '  return bytes[2] === 0xff && bytes[3] === 0xe1; // APP1 EXIF segment\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Re-encoding an image onto an HTML5 `<canvas>` strips all EXIF/XMP metadata blocks automatically.'
  ],
  [
    71,
    5,
    69,
    3,
    'Geolocation & Sun-Shadow / Landmark Triangulation',
    'LAB',
    'Active',
    'Custom / Web',
    ['geolocation', 'triangulation', 'analysis'],
    '### Geolocation & Sun-Shadow / Landmark Triangulation\n' +
      'Trains spatial reasoning using public landmarks, architectural styles, road markings, and solar azimuth angles (`tan(elevation) = objectHeight / shadowLength`) on curated public-domain imagery. Pairs with [[OSINT Investigation Report & Evidence Chain Template]].\n\n' +
      '```javascript\n' +
      'export function solarElevationDeg(objectHeight, shadowLength) {\n' +
      '  if (shadowLength <= 0) return 90;\n' +
      '  return (Math.atan(objectHeight / shadowLength) * 180) / Math.PI;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Account for terrain slope when estimating sun elevation from shadow ratios, as sloped ground skews apparent shadow length.'
  ],
  [
    72,
    5,
    68,
    2,
    'DNS Records (A, AAAA, MX, TXT, CNAME) & WHOIS Analysis',
    'LAB',
    'Active',
    'Custom / Web',
    ['dns', 'whois', 'networking'],
    '### DNS Records (A, AAAA, MX, TXT, CNAME) & WHOIS Analysis\n' +
      'Explains hierarchical domain resolution, mail routing (`MX`), anti-spoofing policies (`SPF`/`DMARC` inside `TXT` records), and registrar lifecycle states. Connects to [[URL Structure, Punycode & Homograph Detection]].\n\n' +
      '```javascript\n' +
      'export function inspectSpfPolicy(txtRecord) {\n' +
      '  const txt = String(txtRecord || "");\n' +
      '  if (!txt.startsWith("v=spf1")) return "NO_SPF";\n' +
      '  if (txt.includes("-all")) return "STRICT_FAIL";\n' +
      '  if (txt.includes("~all")) return "SOFT_FAIL";\n' +
      '  return "PERMISSIVE";\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Remind students that a `CNAME` record cannot coexist with other record types (such as `MX` or `TXT`) at the same zone apex.'
  ],
  [
    73,
    5,
    72,
    3,
    'TLS/SSL Certificate Transparency & Chain Inspection',
    'QA',
    'Active',
    'Custom / Web',
    ['tls', 'x509', 'certificates'],
    '### TLS/SSL Certificate Transparency & Chain Inspection\n' +
      'Examines X.509 certificate chains (Leaf -> Intermediate -> Root CA), Subject Alternative Names (SANs), validity windows, and public Certificate Transparency logs. Pairs with [[Public-Key Cryptography (RSA & Diffie-Hellman Math Lab)]].\n\n' +
      '```javascript\n' +
      'export function isCertWithinValidity(notBeforeIso, notAfterIso, nowIso) {\n' +
      '  const t = Date.parse(nowIso);\n' +
      '  return t >= Date.parse(notBeforeIso) && t <= Date.parse(notAfterIso);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Check the `Subject Alternative Name` (SAN) extension rather than the legacy `Common Name` (CN), as modern browsers ignore CN for hostname matching.'
  ],
  [
    74,
    5,
    68,
    2,
    'HTTP Headers, Cookies & Browser Storage Forensics',
    'LAB',
    'Active',
    'Custom / Web',
    ['http-headers', 'cookies', 'storage'],
    '### HTTP Headers, Cookies & Browser Storage Forensics\n' +
      'Audits security response headers (`Strict-Transport-Security`, `X-Content-Type-Options`, `Content-Security-Policy`) and cookie attributes (`HttpOnly`, `Secure`, `SameSite`). Links directly to [[Content Security Policy (CSP) & Subresource Integrity]] and [[CSRF Tokens, SameSite Cookies & CORS Policy]].\n\n' +
      '```javascript\n' +
      'export function auditCookieFlags(setCookieHeader) {\n' +
      '  const h = String(setCookieHeader || "").toLowerCase();\n' +
      '  return {\n' +
      '    secure: h.includes("; secure"),\n' +
      '    httpOnly: h.includes("; httponly"),\n' +
      '    sameSite: /;\\s*samesite=(strict|lax)/.test(h)\n' +
      '  };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Browsers reject `SameSite=None` cookies unless the `Secure` attribute is also present over HTTPS.'
  ],
  [
    75,
    5,
    68,
    2,
    'Simulated PCAP Packet Inspector & TCP Handshake Lab',
    'LAB',
    'Verified',
    'Custom / Web',
    ['pcap', 'tcp-handshake', 'packets'],
    '### Simulated PCAP Packet Inspector & TCP Handshake Lab\n' +
      'Interactive packet-sequence lab where students trace Ethernet/IPv4/TCP headers, verify `SYN -> SYN-ACK -> ACK` sequence numbers, and spot anomalous port scans in synthetic captures. Connects to [[Subnetting, CIDR Notation & Routing Table Puzzles]].\n\n' +
      '```javascript\n' +
      'export function validateTcpHandshake(packets) {\n' +
      '  if (packets.length < 3) return false;\n' +
      '  const [p1, p2, p3] = packets;\n' +
      '  return p1.flags === "SYN" && p2.flags === "SYN-ACK" && p2.ack === p1.seq + 1 &&\n' +
      '         p3.flags === "ACK" && p3.ack === p2.seq + 1;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Remember that `SYN` and `FIN` control flags each consume one virtual sequence number even with zero payload bytes.'
  ],
  [
    76,
    5,
    75,
    3,
    'Subnetting, CIDR Notation & Routing Table Puzzles',
    'LAB',
    'Active',
    'Custom / Web',
    ['subnetting', 'cidr', 'routing'],
    '### Subnetting, CIDR Notation & Routing Table Puzzles\n' +
      'Computes network IDs, broadcast addresses, and usable host ranges using 32-bit bitmasks, reinforcing longest-prefix-match routing logic. Feeds [[Firewall ACL Rules & Port/Service Identification]].\n\n' +
      '```javascript\n' +
      'export function cidrNetworkInfo(ipv4Str, prefix) {\n' +
      '  const ip = ipv4Str.split(".").reduce((acc, oct) => ((acc << 8) | (Number(oct) & 255)) >>> 0, 0);\n' +
      '  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;\n' +
      '  const net = (ip & mask) >>> 0;\n' +
      '  const bcast = (net | (~mask >>> 0)) >>> 0;\n' +
      '  const toDot = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");\n' +
      '  return { network: toDot(net), broadcast: toDot(bcast) };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Use unsigned right shift `>>> 0` in JavaScript bitwise expressions so high-bit IP octets (`>= 128`) stay unsigned.'
  ],
  [
    77,
    5,
    75,
    3,
    'Firewall ACL Rules & Port/Service Identification',
    'QA',
    'Active',
    'Custom / Web',
    ['firewall', 'acl', 'ports'],
    '### Firewall ACL Rules & Port/Service Identification\n' +
      'Simulates top-down first-match firewall Access Control Lists (`ALLOW`/`DENY` by protocol, port, and CIDR source) ending with an implicit default-deny rule. Connects to [[Role-Based Access Control (RBAC) & Least Privilege]].\n\n' +
      '```javascript\n' +
      'export function evaluateFirewallPacket(rules, packet) {\n' +
      '  for (const r of rules) {\n' +
      '    if (r.proto === packet.proto && r.port === packet.port) return r.action;\n' +
      '  }\n' +
      '  return "DENY";\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Place specific allow rules above broad deny rules because top-down ACL evaluation stops at the first matching entry.'
  ],
  [
    78,
    5,
    68,
    2,
    'System Log Triage & Anomaly Timeline Reconstruction',
    'LAB',
    'Verified',
    'Custom / Web',
    ['logs', 'timeline', 'triage'],
    '### System Log Triage & Anomaly Timeline Reconstruction\n' +
      'Normalizes multi-source auth, web, and process logs into UTC timestamps to reconstruct event sequences and detect brute-force bursts or privilege changes. Links to [[OSINT Investigation Report & Evidence Chain Template]].\n\n' +
      '```javascript\n' +
      'export function sortEventsChronologically(events) {\n' +
      '  return [...events].sort((a, b) => Date.parse(a.utc) - Date.parse(b.utc));\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Convert all log timestamps to canonical UTC ISO-8601 before correlating across servers configured in different local time zones.'
  ],
  [
    79,
    5,
    68,
    2,
    'Phishing & Social Engineering Red-Flag Simulator',
    'MECH',
    'Verified',
    'Custom / Web',
    ['phishing', 'awareness', 'quiz'],
    '### Phishing & Social Engineering Red-Flag Simulator\n' +
      'Interactive inbox inspection game where students spot mismatched `Reply-To` headers, lookalike domains, and artificial urgency cues. Connects to [[URL Structure, Punycode & Homograph Detection]] and [[In-Game Quiz Gate & Boss-Battle Trivia System]].\n\n' +
      '```javascript\n' +
      'export function checkSenderDomainMismatch(fromAddr, replyToAddr) {\n' +
      '  const d1 = String(fromAddr).split("@")[1]?.toLowerCase() || "";\n' +
      '  const d2 = String(replyToAddr).split("@")[1]?.toLowerCase() || "";\n' +
      '  return Boolean(d1 && d2 && d1 !== d2);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Train students to verify sensitive requests via an independent out-of-band channel rather than clicking embedded email links.'
  ],
  [
    80,
    5,
    78,
    3,
    'File System Inodes, Deleted File Recovery & Checksums',
    'LAB',
    'Planned',
    'Custom / Web',
    ['inodes', 'filesystem', 'checksums'],
    '### File System Inodes, Deleted File Recovery & Checksums\n' +
      'Explains how directory entries map filenames to metadata inodes and why unlinking a file marks data blocks free before zeroing them, alongside SHA-256 verification. Connects to [[Binary & Hex Dump File Signature (Magic Bytes) Carving]].\n\n' +
      '```javascript\n' +
      'export function findOrphanedInodes(inodes, directoryRefs) {\n' +
      '  const linked = new Set(directoryRefs);\n' +
      '  return inodes.filter((node) => node.size > 0 && !linked.has(node.id));\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Note that TRIM-enabled SSDs proactively zero unmapped blocks, making timely forensic imaging essential.'
  ],
  [
    81,
    5,
    78,
    3,
    'Memory Dump & Process Tree Forensics Concepts',
    'LAB',
    'Planned',
    'Custom / Web',
    ['memory-forensics', 'process-tree', 'triage'],
    '### Memory Dump & Process Tree Forensics Concepts\n' +
      'Introduces volatile RAM artifact concepts: parent-child process trees (`PPID -> PID`), open network sockets, and loaded module lists in simulated snapshots. Connects to [[System Log Triage & Anomaly Timeline Reconstruction]].\n\n' +
      '```javascript\n' +
      'export function buildProcessChildrenMap(procs) {\n' +
      '  const tree = new Map();\n' +
      '  for (const p of procs) {\n' +
      '    if (!tree.has(p.ppid)) tree.set(p.ppid, []);\n' +
      '    tree.get(p.ppid).push(p);\n' +
      '  }\n' +
      '  return tree;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Look for unexpected parent-child relationships (such as a document viewer spawning a command shell) during triage exercises.'
  ],
  [
    82,
    5,
    79,
    3,
    'URL Structure, Punycode & Homograph Detection',
    'QA',
    'Active',
    'Custom / Web',
    ['url-parsing', 'punycode', 'homograph'],
    '### URL Structure, Punycode & Homograph Detection\n' +
      'Parses `scheme://userinfo@host:port/path` strictly via the WHATWG `URL` API and flags `xn--` Internationalized Domain Name (IDN) Punycode labels that visually mimic trusted ASCII domains. Pairs with [[Phishing & Social Engineering Red-Flag Simulator]].\n\n' +
      '```javascript\n' +
      'export function inspectUrlHost(rawUrl) {\n' +
      '  const u = new URL(rawUrl);\n' +
      '  const isPunycode = u.hostname.split(".").some((label) => label.startsWith("xn--"));\n' +
      '  return { protocol: u.protocol, hostname: u.hostname, hasUserinfo: Boolean(u.username), isPunycode };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Watch for deceptive `userinfo` (`https://trusted.example@other.example`) where the real destination host follows the `@` sign.'
  ],
  [
    83,
    5,
    63,
    3,
    'Archive & Compression Forensics (ZIP Headers & CRC32)',
    'LAB',
    'Active',
    'Custom / Web',
    ['zip', 'crc32', 'archives'],
    '### Archive & Compression Forensics (ZIP Headers & CRC32)\n' +
      'Inspects ZIP Local File Headers (`0x04034b50`), Central Directory offsets, compression methods, and CRC32 integrity checksums. Builds on [[Binary & Hex Dump File Signature (Magic Bytes) Carving]].\n\n' +
      '```javascript\n' +
      'export function parseZipLocalHeader(view) {\n' +
      '  if (view.byteLength < 30 || view.getUint32(0, true) !== 0x04034b50) return null;\n' +
      '  return {\n' +
      '    method: view.getUint16(8, true),\n' +
      '    crc32: view.getUint32(14, true) >>> 0,\n' +
      '    nameLen: view.getUint16(26, true)\n' +
      '  };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Validate decompressed output size limits (`zip-bomb` protection) before expanding untrusted nested archives.'
  ],
  [
    84,
    5,
    68,
    2,
    'OSINT Investigation Report & Evidence Chain Template',
    'DOC',
    'Verified',
    'Custom / Web',
    ['report', 'evidence-chain', 'documentation'],
    '### OSINT Investigation Report & Evidence Chain Template\n' +
      'Standardizes structured analytical reporting with Executive Summary, Scope & Ethics Statement, Verified Findings, Artifact Hashes, and Confidence Ratings. Synthesizes [[OSINT Methodology & Verification Ethics]] and [[System Log Triage & Anomaly Timeline Reconstruction]].\n\n' +
      '```javascript\n' +
      'export function compileForensicReport(caseTitle, analyst, findings) {\n' +
      '  return ["# Investigation Report: " + caseTitle, "Analyst: " + analyst, "", ...findings].join("\\n");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Clearly separate direct observational facts from analytical hypotheses in every classroom investigation write-up.'
  ],

  // =========================================================================
  // TRUNK 6 — Defensive AppSec, Multiplayer Netcode & Memory Safety (85–100, Rose)
  // =========================================================================
  [
    85,
    6,
    1,
    1,
    'Defensive Security & Resilient Engineering Hub',
    'QA',
    'Active',
    'Custom / Web',
    ['trunk-6', 'appsec', 'netcode', 'memory-safety'],
    '### Defensive Security & Resilient Engineering Hub\n' +
      'Hardens web applications, multiplayer games, and native C++ engines against injection, state tampering, and memory corruption. Connects [[Input Sanitization & Context-Aware Output Encoding]], [[Server-Authoritative Game State & Delta Validation]], [[C++ Memory Safety: RAII, std::span & Bounds Checking]], and [[Capstone: Full-Stack Cyber-Quiz RPG Blueprint]].\n\n' +
      '```javascript\n' +
      'export function assertInvariant(condition, message) {\n' +
      '  if (!condition) throw new Error("Invariant violated: " + message);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Enforce defense-in-depth at every trust boundary—never rely solely on client-side UI validation.'
  ],
  [
    86,
    6,
    85,
    2,
    'Input Sanitization & Context-Aware Output Encoding',
    'QA',
    'Verified',
    'Custom / Web',
    ['xss', 'encoding', 'sanitization'],
    '### Input Sanitization & Context-Aware Output Encoding\n' +
      'Prevents Cross-Site Scripting (XSS) in web games, Markdown previewers, and Google Apps Script portals by escaping HTML metacharacters before DOM insertion and preferring `textContent`. Pairs with [[Content Security Policy (CSP) & Subresource Integrity]].\n\n' +
      '```javascript\n' +
      'export function escapeHtmlEntities(raw) {\n' +
      '  return String(raw ?? "")\n' +
      '    .replace(/&/g, "&amp;")\n' +
      '    .replace(/</g, "&lt;")\n' +
      '    .replace(/>/g, "&gt;")\n' +
      '    .replace(/"/g, "&quot;")\n' +
      '    .replace(/\'/g, "&#39;");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Encode values according to their target context (HTML body, HTML attribute, URL parameter) rather than relying on blocklist regex filters.'
  ],
  [
    87,
    6,
    86,
    3,
    'Content Security Policy (CSP) & Subresource Integrity',
    'QA',
    'Verified',
    'Custom / Web',
    ['csp', 'sri', 'headers'],
    '### Content Security Policy (CSP) & Subresource Integrity\n' +
      'Restricts executable script origins via strict `default-src \'self\'` CSP headers and verifies third-party CDN assets with SHA-384 `integrity` attributes. Complements [[HTTP Headers, Cookies & Browser Storage Forensics]].\n\n' +
      '```javascript\n' +
      'export function buildStrictCspHeader() {\n' +
      '  return "default-src \'self\'; script-src \'self\'; object-src \'none\'; base-uri \'self\'; frame-ancestors \'none\';";\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Include `base-uri \'self\'` and `object-src \'none\'` in every CSP policy to block base-tag hijacking and legacy plugin embeds.'
  ],
  [
    88,
    6,
    86,
    3,
    'Parameterized Queries & SQL Injection Prevention',
    'QA',
    'Verified',
    'Custom / Web',
    ['sql-injection', 'prepared-statements', 'database'],
    '### Parameterized Queries & SQL Injection Prevention\n' +
      'Separates SQL command structure from untrusted user data using bound prepared-statement placeholders (`?` / `$1`) so user inputs can never alter query syntax. Connects to [[Role-Based Access Control (RBAC) & Least Privilege]].\n\n' +
      '```javascript\n' +
      'export async function fetchStudentRecordSafe(db, studentId) {\n' +
      '  const sql = "SELECT id, display_name, mastery_score FROM students WHERE id = ?";\n' +
      '  return db.prepare(sql).get(String(studentId));\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** For dynamic `ORDER BY` column names that cannot be bound as parameters, validate against an explicit allowlist map.'
  ],
  [
    89,
    6,
    86,
    3,
    'CSRF Tokens, SameSite Cookies & CORS Policy',
    'QA',
    'Active',
    'Custom / Web',
    ['csrf', 'cors', 'samesite'],
    '### CSRF Tokens, SameSite Cookies & CORS Policy\n' +
      'Protects state-changing endpoints against Cross-Site Request Forgery using `SameSite=Lax/Strict` session cookies, anti-CSRF synchronizer tokens, and explicit `Access-Control-Allow-Origin` allowlists. Pairs with [[HTTP Headers, Cookies & Browser Storage Forensics]].\n\n' +
      '```javascript\n' +
      'export function isAllowedOrigin(origin, allowlist) {\n' +
      '  return Boolean(origin && allowlist.includes(origin));\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Never reflect an arbitrary incoming `Origin` header into `Access-Control-Allow-Origin` when `Access-Control-Allow-Credentials: true` is enabled.'
  ],
  [
    90,
    6,
    85,
    2,
    'Authentication Best Practices (Argon2, MFA & Session Rotation)',
    'QA',
    'Verified',
    'Custom / Web',
    ['auth', 'argon2', 'mfa'],
    '### Authentication Best Practices (Argon2, MFA & Session Rotation)\n' +
      'Combines memory-hard password hashing (`Argon2id`), TOTP/WebAuthn multi-factor verification, and fresh session identifier regeneration upon privilege elevation. Builds on [[Cryptographic Hashing (SHA-256, Salts & Rainbow Tables)]].\n\n' +
      '```javascript\n' +
      'export function generateSessionTokenHex() {\n' +
      '  const bytes = crypto.getRandomValues(new Uint8Array(32));\n' +
      '  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Always issue a new session ID immediately after login to eliminate session-fixation vulnerabilities.'
  ],
  [
    91,
    6,
    90,
    3,
    'Role-Based Access Control (RBAC) & Least Privilege',
    'QA',
    'Active',
    'Custom / Web',
    ['rbac', 'least-privilege', 'authorization'],
    '### Role-Based Access Control (RBAC) & Least Privilege\n' +
      'Enforces fine-grained capability checks (`student`, `ta`, `instructor`) on every resource mutation so users only access authorized classroom rooms and gradebooks. Links to [[Firewall ACL Rules & Port/Service Identification]].\n\n' +
      '```javascript\n' +
      'const ROLE_PERMS = {\n' +
      '  student: new Set(["play_lab", "submit_attempt"]),\n' +
      '  instructor: new Set(["play_lab", "submit_attempt", "edit_rubric", "export_grades"])\n' +
      '};\n' +
      'export const canPerform = (role, action) => Boolean(ROLE_PERMS[role]?.has(action));\n' +
      '```\n' +
      '**Edge-Case Tip:** Verify object-level ownership (`resource.ownerId === user.id`) in addition to role permissions to prevent Broken Object-Level Authorization (BOLA).'
  ],
  [
    92,
    6,
    85,
    2,
    'Server-Authoritative Game State & Delta Validation',
    'SYS',
    'Active',
    'Custom / Web',
    ['multiplayer', 'authoritative-server', 'anti-cheat'],
    '### Server-Authoritative Game State & Delta Validation\n' +
      'Treats client inputs as intent commands rather than trusted coordinates, validating movement speed caps, cooldown timers, and line-of-sight on the authoritative host. Feeds [[Client-Side Prediction & Snapshot Reconciliation]] and [[Classroom Multiplayer Kahoot-Style Room Sync]].\n\n' +
      '```javascript\n' +
      'export function validateMoveDelta(prevPos, nextPos, maxSpeed, dt) {\n' +
      '  const dist = Math.hypot(nextPos.x - prevPos.x, nextPos.y - prevPos.y);\n' +
      '  return dist <= maxSpeed * dt * 1.15; // 15% jitter tolerance\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Clamp incoming client `dt` values on the server so a manipulated timestamp cannot grant superhuman per-tick displacement.'
  ],
  [
    93,
    6,
    92,
    3,
    'Client-Side Prediction & Snapshot Reconciliation',
    'SYS',
    'Active',
    'Custom / Web',
    ['prediction', 'reconciliation', 'netcode'],
    '### Client-Side Prediction & Snapshot Reconciliation\n' +
      'Applies local player inputs immediately for zero-latency responsiveness, then reconciles against authoritative server snapshots by replaying unacknowledged inputs from the sequence buffer. Pairs with [[Server-Authoritative Game State & Delta Validation]].\n\n' +
      '```javascript\n' +
      'export function reconcileSnapshots(serverState, pendingInputs, stepFn) {\n' +
      '  let state = { ...serverState };\n' +
      '  for (const input of pendingInputs) state = stepFn(state, input);\n' +
      '  return state;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Smooth minor visual reconciliation errors (`< 8px`) via exponential interpolation rather than snapping the player sprite abruptly.'
  ],
  [
    94,
    6,
    92,
    3,
    'Rollback Netcode & Deterministic Lockstep',
    'SYS',
    'Planned',
    'C++ / SDL2',
    ['rollback', 'lockstep', 'netcode'],
    '### Rollback Netcode & Deterministic Lockstep\n' +
      'Combines [[Fixed-Timestep Delta Accumulator Loop]] and [[Deterministic Fixed-Point & SIMD Math]] to save lightweight state snapshots, roll back when remote inputs arrive late, and re-simulate forward within a single frame budget.\n\n' +
      '```javascript\n' +
      'export class SnapshotRingBuffer {\n' +
      '  constructor(capacity = 64) { this.cap = capacity; this.buf = new Array(capacity); }\n' +
      '  save(tick, stateClone) { this.buf[tick % this.cap] = { tick, state: stateClone }; }\n' +
      '  load(tick) { const e = this.buf[tick % this.cap]; return e && e.tick === tick ? e.state : null; }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Suppress duplicate sound effects during rollback re-simulation frames so audio blips do not stutter.'
  ],
  [
    95,
    6,
    92,
    3,
    'Rate Limiting, Token Buckets & Replay-Attack Prevention',
    'QA',
    'Active',
    'Custom / Web',
    ['rate-limit', 'token-bucket', 'nonces'],
    '### Rate Limiting, Token Buckets & Replay-Attack Prevention\n' +
      'Protects quiz submission endpoints and room APIs from flood bursts using per-client token buckets and single-use request nonces. Connects to [[Google Apps Script (Code.gs + HtmlService) Game Host]].\n\n' +
      '```javascript\n' +
      'export class TokenBucket {\n' +
      '  constructor(capacity = 10, refillPerSec = 2) {\n' +
      '    this.cap = capacity; this.tokens = capacity; this.rate = refillPerSec; this.last = Date.now();\n' +
      '  }\n' +
      '  consume(cost = 1) {\n' +
      '    const now = Date.now();\n' +
      '    this.tokens = Math.min(this.cap, this.tokens + ((now - this.last) / 1000) * this.rate);\n' +
      '    this.last = now;\n' +
      '    if (this.tokens < cost) return false;\n' +
      '    this.tokens -= cost; return true;\n' +
      '  }\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Pair token buckets with monotonically increasing sequence numbers or single-use nonces to block duplicate score submissions.'
  ],
  [
    96,
    6,
    85,
    2,
    'C++ Memory Safety: RAII, std::span & Bounds Checking',
    'SYS',
    'Verified',
    'C++ / SDL2',
    ['cpp20', 'raii', 'memory-safety'],
    '### C++ Memory Safety: RAII, std::span & Bounds Checking\n' +
      'Eliminates use-after-free, double-free, and buffer-overrun defects in native game engines via RAII ownership (`std::unique_ptr`), non-owning bounds-aware `std::span` views, and checked indexing. Links to [[C++ Arena, Stack & Pool Memory Allocators]] and [[Compiler Sanitizers (ASan, UBSan, TSan) & Fuzz Testing]].\n\n' +
      '```cpp\n' +
      '#include <span>\n' +
      '#include <optional>\n' +
      'template <typename T>\n' +
      'constexpr std::optional<T> SafeRead(std::span<const T> buf, std::size_t idx) noexcept {\n' +
      '  if (idx >= buf.size()) return std::nullopt;\n' +
      '  return buf[idx];\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Compile with `-Wall -Wextra -Wconversion -Werror` and `-D_GLIBCXX_ASSERTIONS` in debug builds to catch out-of-bounds container access immediately.'
  ],
  [
    97,
    6,
    96,
    3,
    'Compiler Sanitizers (ASan, UBSan, TSan) & Fuzz Testing',
    'QA',
    'Active',
    'C++ / SDL2',
    ['asan', 'ubsan', 'fuzzing'],
    '### Compiler Sanitizers (ASan, UBSan, TSan) & Fuzz Testing\n' +
      'Instruments C++ test builds with AddressSanitizer, UndefinedBehaviorSanitizer, and ThreadSanitizer alongside structure-aware fuzzers (`libFuzzer`) to surface subtle memory or concurrency bugs before release. Pairs with [[Multithreaded Job System & Work Stealing]].\n\n' +
      '```cpp\n' +
      '#include <cstdint>\n' +
      '#include <cstddef>\n' +
      'extern "C" int LLVMFuzzerTestOneInput(const uint8_t* data, size_t size) {\n' +
      '  if (size < 4) return 0;\n' +
      '  // Feed arbitrary bytes into deterministic packet/level parser\n' +
      '  return 0;\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Run ASan and TSan in separate CI jobs because AddressSanitizer and ThreadSanitizer cannot instrument the same binary simultaneously.'
  ],
  [
    98,
    6,
    85,
    2,
    'Save-File Schema Validation & Tamper Detection',
    'QA',
    'Active',
    'Custom / Web',
    ['schema-validation', 'hmac', 'save-files'],
    '### Save-File Schema Validation & Tamper Detection\n' +
      'Validates imported JSON vault files against strict structural types, numeric bounds, and optional HMAC signatures so malformed or corrupted files never crash the runtime. Connects to [[Digital Signatures & HMAC Message Integrity]].\n\n' +
      '```javascript\n' +
      'export function validateVaultSchema(obj) {\n' +
      '  if (!obj || typeof obj !== "object") return false;\n' +
      '  if (!Array.isArray(obj.nodes) || obj.nodes.length === 0) return false;\n' +
      '  return obj.nodes.every((n) => typeof n.id === "string" && typeof n.title === "string");\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Always clamp imported numeric coordinates and zoom levels into finite safe ranges before passing them to the physics solver.'
  ],
  [
    99,
    6,
    85,
    2,
    'Secure Secrets Management & Zero-Telemetry Architecture',
    'QA',
    'Verified',
    'Custom / Web',
    ['zero-telemetry', 'byok', 'secrets'],
    '### Secure Secrets Management & Zero-Telemetry Architecture\n' +
      'Enforces CXRPOS\'s privacy-first guarantee: zero analytics beacons, zero remote storage, and Bring-Your-Own-Key (BYOK) credentials held exclusively in local browser storage with direct TLS calls to the user\'s chosen AI provider. Supports [[LocalStorage Progress & Exportable Student Report Card]].\n\n' +
      '```javascript\n' +
      'export function redactApiKey(key) {\n' +
      '  const s = String(key || "").trim();\n' +
      '  if (s.length <= 8) return s ? "****" : "";\n' +
      '  return s.slice(0, 4) + "..." + s.slice(-4);\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Strip `apiKey` fields automatically when exporting shareable `.json` curriculum vaults so educators never accidentally share personal credentials.'
  ],
  [
    100,
    6,
    85,
    2,
    'Capstone: Full-Stack Cyber-Quiz RPG Blueprint',
    'SYS',
    'Verified',
    'HTML5 / WebGL',
    ['capstone', 'rpg', 'full-stack'],
    '### Capstone: Full-Stack Cyber-Quiz RPG Blueprint\n' +
      'Synthesizes all six CXRPOS trunks into a unified playable classroom RPG: explore a tilemap world ([[Top-Down RPG & Tilemap Chunk Engine]]), inspect 3D hardware terminals ([[Diegetic In-Game OS & Command-Line Terminal]]), solve cryptography gates ([[In-Game CTF Terminal: Progressive Flag Validation]]), defeat trivia bosses ([[In-Game Quiz Gate & Boss-Battle Trivia System]]), and log verified mastery to [[Google Apps Script (Code.gs + HtmlService) Game Host]].\n\n' +
      '```javascript\n' +
      'export function evaluateCapstoneCompletion(state) {\n' +
      '  const gatesCleared = state.clearedGates >= 5;\n' +
      '  const terminalSolved = Boolean(state.terminalVerified);\n' +
      '  const hardwareBuilt = Boolean(state.postBootPassed);\n' +
      '  return {\n' +
      '    complete: gatesCleared && terminalSolved && hardwareBuilt,\n' +
      '    progressPct: Math.round(((Math.min(5, state.clearedGates) + (terminalSolved ? 1 : 0) + (hardwareBuilt ? 1 : 0)) / 7) * 100)\n' +
      '  };\n' +
      '}\n' +
      '```\n' +
      '**Edge-Case Tip:** Export your customized branch via `MASTER_CONTEXT.md` to co-design themed semester expansions with Claude or Gemini in minutes.'
  ]
];

function computeSpineJoints(src, dst, linkId) {
  let h = 2166136261;
  const key = String(linkId || 'edge');
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const seed = (h >>> 0) / 4294967295;
  const dx = dst.x - src.x;
  const dy = dst.y - src.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const amp = Math.min(46, len * 0.15) * (seed > 0.5 ? 1 : -1);

  const spine = [];
  for (let j = 0; j <= 4; j++) {
    const t = j / 4;
    const wave = Math.sin(t * Math.PI) * amp;
    const jx = src.x + dx * t + nx * wave;
    const jy = src.y + dy * t + ny * wave;
    spine.push({ x: jx, y: jy, oldX: jx, oldY: jy });
  }
  return spine;
}

export function buildDefaultConstellation100() {
  const nodes = [];
  const links = [];
  const nodeByNum = new Map();
  const childrenByParentNum = new Map();

  for (let i = 0; i < RAW_CONSTELLATION_100.length; i++) {
    const row = RAW_CONSTELLATION_100[i];
    const num = row[0];
    const parentNum = row[2];
    if (parentNum !== null) {
      if (!childrenByParentNum.has(parentNum)) {
        childrenByParentNum.set(parentNum, []);
      }
      childrenByParentNum.get(parentNum).push(num);
    }
  }

  const angleByNum = new Map();
  angleByNum.set(1, 0);

  for (let i = 0; i < RAW_CONSTELLATION_100.length; i++) {
    const [
      num,
      trunkId,
      parentNum,
      depth,
      title,
      archetype,
      status,
      engine,
      tags,
      content
    ] = RAW_CONSTELLATION_100[i];

    let x = 0;
    let y = 0;
    let angle = 0;

    if (depth === 1) {
      angle = TRUNK_SECTOR_ANGLES[trunkId] ?? 0;
      angleByNum.set(num, angle);
      x = Math.round(Math.cos(angle) * 240);
      y = Math.round(Math.sin(angle) * 240);
    } else if (depth >= 2 && parentNum !== null) {
      const parentAngle =
        angleByNum.get(parentNum) ?? TRUNK_SECTOR_ANGLES[trunkId] ?? 0;
      const siblings = childrenByParentNum.get(parentNum) || [num];
      const idx = siblings.indexOf(num);
      const count = siblings.length;
      const spread = depth === 2 ? 0.17 : 0.085;
      angle = parentAngle + (idx - (count - 1) * 0.5) * spread;
      angleByNum.set(num, angle);
      const radius = depth === 2 ? 460 : depth === 3 ? 680 : 900;
      x = Math.round(Math.cos(angle) * radius);
      y = Math.round(Math.sin(angle) * radius);
    }

    const node = {
      id: 'n_' + num,
      title,
      archetype,
      status,
      engine,
      tags: [...tags],
      depth,
      trunkId,
      trunkColor: TRUNK_COLORS[trunkId] || '#06b6d4',
      parentId: parentNum !== null ? 'n_' + parentNum : null,
      x,
      y,
      pinned: false,
      content
    };

    nodes.push(node);
    nodeByNum.set(num, node);

    if (parentNum !== null) {
      const parentNode = nodeByNum.get(parentNum);
      if (parentNode) {
        const linkId = parentNode.id + '__' + node.id;
        links.push({
          id: linkId,
          source: parentNode.id,
          target: node.id,
          isPrimary: true,
          spine: computeSpineJoints(parentNode, node, linkId)
        });
      }
    }
  }

  return { nodes, links };
}

export class GraphStore {
  constructor() {
    this.nodeMap = new Map();
    this.titleMap = new Map();
    this.links = [];
    this.undoStack = [];
    this.redoStack = [];
    this.maxHistory = 40;

    this.vault = this.loadOrSeedVault();
    this.rebuildIndexes();
    this.syncAllWikiLinks(false);
    this.saveToStorage();
  }

  createDefaultSettings() {
    return {
      ai: {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
        apiKey: '',
        baseUrl: 'https://api.anthropic.com/v1/messages',
        temperature: 0.65,
        autoSpawn: true
      },
      optics: {
        layoutMode: 'constellation',
        auraScale: 1.3,
        tendrilOpacity: 0.82,
        packetSpeed: 1.1,
        repulsionForce: 900
      }
    };
  }

  loadOrSeedVault() {
    try {
      const raw = localStorage.getItem(VAULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const nodes = Array.isArray(parsed?.nodes) ? parsed.nodes : [];
        const links = Array.isArray(parsed?.links) ? parsed.links : [];
        const validSpines =
          links.length >= 9 &&
          links.every((l) => Array.isArray(l.spine) && l.spine.length >= 5);

        if (nodes.length >= 10 && validSpines) {
          const defaults = this.createDefaultSettings();
          return {
            version: STORE_VERSION,
            nodes,
            links,
            settings: {
              ai: { ...defaults.ai, ...(parsed.settings?.ai || {}) },
              optics: { ...defaults.optics, ...(parsed.settings?.optics || {}) }
            }
          };
        }
      }
    } catch (err) {
      console.warn('CXRPOS Store cache migration triggered:', err);
    }

    const seeded = buildDefaultConstellation100();
    return {
      version: STORE_VERSION,
      nodes: seeded.nodes,
      links: seeded.links,
      settings: this.createDefaultSettings()
    };
  }

  rebuildIndexes() {
    this.nodeMap.clear();
    this.titleMap.clear();

    const nodes = Array.isArray(this.vault?.nodes) ? this.vault.nodes : [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.pinned = Boolean(n.pinned);
      if (!Array.isArray(n.tags)) n.tags = [];
      if (typeof n.content !== 'string') n.content = '';
      this.nodeMap.set(n.id, n);
      if (n.title) {
        this.titleMap.set(String(n.title).trim().toLowerCase(), n);
      }
    }

    const rawLinks = Array.isArray(this.vault?.links) ? this.vault.links : [];
    this.links = rawLinks.filter(
      (l) => l && this.nodeMap.has(l.source) && this.nodeMap.has(l.target)
    );
    for (let i = 0; i < this.links.length; i++) {
      const l = this.links[i];
      if (!Array.isArray(l.spine) || l.spine.length < 5) {
        const src = this.nodeMap.get(l.source);
        const dst = this.nodeMap.get(l.target);
        l.spine = computeSpineJoints(src, dst, l.id);
      }
    }
    this.vault.links = this.links;
  }

  saveToStorage() {
    try {
      this.vault.version = STORE_VERSION;
      this.vault.links = this.links;
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(this.vault));
    } catch (err) {
      console.warn('CXRPOS localStorage save warning:', err);
    }
  }

  canUndo() {
    return this.undoStack.length > 0;
  }

  canRedo() {
    return this.redoStack.length > 0;
  }

  pushHistory() {
    const snapshot = JSON.stringify({
      nodes: this.vault.nodes,
      links: this.links
    });
    this.undoStack.push(snapshot);
    if (this.undoStack.length > this.maxHistory) {
      this.undoStack.shift();
    }
    this.redoStack.length = 0;
  }

  undo() {
    if (!this.canUndo()) return false;
    this.redoStack.push(
      JSON.stringify({ nodes: this.vault.nodes, links: this.links })
    );
    const prev = JSON.parse(this.undoStack.pop());
    this.vault.nodes = prev.nodes || [];
    this.vault.links = prev.links || [];
    this.rebuildIndexes();
    this.saveToStorage();
    return true;
  }

  redo() {
    if (!this.canRedo()) return false;
    this.undoStack.push(
      JSON.stringify({ nodes: this.vault.nodes, links: this.links })
    );
    const next = JSON.parse(this.redoStack.pop());
    this.vault.nodes = next.nodes || [];
    this.vault.links = next.links || [];
    this.rebuildIndexes();
    this.saveToStorage();
    return true;
  }

  getNodeById(nodeId) {
    return this.nodeMap.get(nodeId) || null;
  }

  getNodeByTitle(title) {
    const key = String(title || '').trim().toLowerCase();
    return this.titleMap.get(key) || null;
  }

  getNeighbors(nodeId) {
    const outgoing = [];
    const incoming = [];
    const seenOut = new Set();
    const seenIn = new Set();

    for (let i = 0; i < this.links.length; i++) {
      const l = this.links[i];
      if (l.source === nodeId && !seenOut.has(l.target)) {
        const dst = this.nodeMap.get(l.target);
        if (dst) {
          seenOut.add(l.target);
          outgoing.push(dst);
        }
      } else if (l.target === nodeId && !seenIn.has(l.source)) {
        const src = this.nodeMap.get(l.source);
        if (src) {
          seenIn.add(l.source);
          incoming.push(src);
        }
      }
    }

    return {
      outgoing,
      incoming,
      all: [...outgoing, ...incoming]
    };
  }

  linkNodes(sourceId, targetId, isPrimary = true) {
    if (!sourceId || !targetId || sourceId === targetId) return null;
    const src = this.nodeMap.get(sourceId);
    const dst = this.nodeMap.get(targetId);
    if (!src || !dst) return null;

    const existing = this.links.find(
      (l) =>
        (l.source === sourceId && l.target === targetId) ||
        (l.source === targetId && l.target === sourceId)
    );
    if (existing) return existing;

    const linkId = sourceId + '__' + targetId;
    const link = {
      id: linkId,
      source: sourceId,
      target: targetId,
      isPrimary: Boolean(isPrimary),
      spine: computeSpineJoints(src, dst, linkId)
    };
    this.links.push(link);
    this.vault.links = this.links;
    return link;
  }

  createNode({
    title,
    parentId = null,
    archetype = 'SYS',
    status = 'Planned',
    engine = 'Custom / Web',
    tags = [],
    content = '',
    x = null,
    y = null,
    depth = null
  } = {}) {
    const cleanTitle = String(title || 'Untitled Node').trim();
    const existing = this.getNodeByTitle(cleanTitle);
    if (existing) return existing;

    const parent = parentId ? this.getNodeById(parentId) : this.vault.nodes[0];
    const resolvedDepth =
      typeof depth === 'number' ? depth : parent ? (parent.depth || 0) + 1 : 1;

    let posX = x;
    let posY = y;
    if (!Number.isFinite(posX) || !Number.isFinite(posY)) {
      const baseAngle = parent
        ? Math.atan2(parent.y || 0, parent.x || 0) + (Math.random() - 0.5) * 0.55
        : Math.random() * Math.PI * 2;
      const radius = 240 + Math.max(0, resolvedDepth - 1) * 220;
      posX = Math.round(Math.cos(baseAngle) * radius);
      posY = Math.round(Math.sin(baseAngle) * radius);
    }

    const id =
      'n_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 10000);
    const node = {
      id,
      title: cleanTitle,
      archetype: ARCHETYPES.includes(archetype) ? archetype : 'SYS',
      status: STATUS_OPTIONS.includes(status) ? status : 'Planned',
      engine: String(engine || ''),
      tags: Array.isArray(tags) ? tags : [],
      depth: resolvedDepth,
      trunkId: parent?.trunkId || 1,
      trunkColor: parent?.trunkColor || '#06b6d4',
      parentId: parent ? parent.id : null,
      x: posX,
      y: posY,
      pinned: false,
      content: String(content || '')
    };

    this.vault.nodes.push(node);
    this.nodeMap.set(node.id, node);
    this.titleMap.set(node.title.toLowerCase(), node);

    if (parent) {
      this.linkNodes(parent.id, node.id, true);
    }
    this.extractAndSyncNodeWikiLinks(node, true);
    this.saveToStorage();
    return node;
  }

  extractWikiTargets(markdownText) {
    const targets = [];
    const regex = /\[\[([^\[\]\r\n]+)\]\]/g;
    let match;
    while ((match = regex.exec(String(markdownText || ''))) !== null) {
      const raw = match[1].split('|')[0].trim();
      if (raw) targets.push(raw);
    }
    return targets;
  }

  extractAndSyncNodeWikiLinks(node, autoSpawnMissing = true) {
    if (!node) return;
    const targets = this.extractWikiTargets(node.content);
    for (let i = 0; i < targets.length; i++) {
      const targetTitle = targets[i];
      let targetNode = this.getNodeByTitle(targetTitle);
      if (!targetNode && autoSpawnMissing) {
        targetNode = this.createNode({
          title: targetTitle,
          parentId: node.id,
          archetype: node.archetype || 'SYS',
          status: 'Planned',
          engine: node.engine || '',
          content: '### ' + targetTitle + '\nSpawned from [[' + node.title + ']].'
        });
      }
      if (targetNode && targetNode.id !== node.id) {
        this.linkNodes(node.id, targetNode.id, false);
      }
    }
  }

  syncAllWikiLinks(autoSpawnMissing = false) {
    const snapshot = [...this.vault.nodes];
    for (let i = 0; i < snapshot.length; i++) {
      this.extractAndSyncNodeWikiLinks(snapshot[i], autoSpawnMissing);
    }
  }

  updateNode(
    nodeId,
    patch = {},
    { recordHistory = true, autoCreateWikiLinks = true } = {}
  ) {
    const node = this.getNodeById(nodeId);
    if (!node) return null;

    if (recordHistory) this.pushHistory();

    if (typeof patch.title === 'string') {
      const nextTitle = patch.title.trim();
      if (nextTitle && nextTitle !== node.title) {
        this.titleMap.delete(node.title.toLowerCase());
        node.title = nextTitle;
        this.titleMap.set(node.title.toLowerCase(), node);
      }
    }
    if (typeof patch.archetype === 'string' && ARCHETYPES.includes(patch.archetype)) {
      node.archetype = patch.archetype;
    }
    if (typeof patch.status === 'string' && STATUS_OPTIONS.includes(patch.status)) {
      node.status = patch.status;
    }
    if (typeof patch.engine === 'string') {
      node.engine = patch.engine;
    }
    if (Array.isArray(patch.tags)) {
      node.tags = patch.tags;
    }
    if (typeof patch.pinned === 'boolean') {
      node.pinned = patch.pinned;
    }
    if (typeof patch.content === 'string') {
      node.content = patch.content;
      this.extractAndSyncNodeWikiLinks(node, autoCreateWikiLinks);
    }

    this.saveToStorage();
    return node;
  }

  togglePinNode(nodeId) {
    const node = this.getNodeById(nodeId);
    if (!node) return false;
    this.pushHistory();
    node.pinned = !node.pinned;
    this.saveToStorage();
    return node.pinned;
  }

  deleteNode(nodeId) {
    const node = this.getNodeById(nodeId);
    if (!node || this.vault.nodes.length <= 1) return false;

    this.pushHistory();
    this.vault.nodes = this.vault.nodes.filter((n) => n.id !== nodeId);
    this.links = this.links.filter(
      (l) => l.source !== nodeId && l.target !== nodeId
    );
    this.vault.links = this.links;
    this.rebuildIndexes();
    this.saveToStorage();
    return true;
  }

  updateSettings(nextSettings = {}) {
    const defaults = this.createDefaultSettings();
    this.vault.settings = {
      ai: {
        ...defaults.ai,
        ...(this.vault.settings?.ai || {}),
        ...(nextSettings.ai || {})
      },
      optics: {
        ...defaults.optics,
        ...(this.vault.settings?.optics || {}),
        ...(nextSettings.optics || {})
      }
    };
    this.saveToStorage();
    return this.vault.settings;
  }

  compileMasterContext({ scope = 'full', focusNodeId = null } = {}) {
    const allNodes = this.vault.nodes || [];
    let selectedNodes = allNodes;

    if (scope === 'node' && focusNodeId) {
      const single = this.getNodeById(focusNodeId);
      selectedNodes = single ? [single] : allNodes.slice(0, 1);
    } else if (scope === 'branch' && focusNodeId) {
      const visited = new Set([focusNodeId]);
      const queue = [focusNodeId];
      while (queue.length > 0) {
        const cur = queue.shift();
        const { outgoing } = this.getNeighbors(cur);
        for (let i = 0; i < outgoing.length; i++) {
          const child = outgoing[i];
          if (!visited.has(child.id)) {
            visited.add(child.id);
            queue.push(child.id);
          }
        }
      }
      selectedNodes = allNodes.filter((n) => visited.has(n.id));
    }

    const header = [
      '# CXRPOS MASTER ARCHITECTURE & CURRICULUM CONTEXT (' + STORE_VERSION + ')',
      '- Scope: `' + scope.toUpperCase() + '`',
      '- Included Nodes: ' + selectedNodes.length,
      '- Generated: ' + new Date().toISOString(),
      ''
    ];

    const body = selectedNodes.map((n) => {
      const meta =
        '[' +
        (n.archetype || 'SYS') +
        ' | ' +
        (n.status || 'Active') +
        (n.engine ? ' | ' + n.engine : '') +
        ']';
      return '## ' + n.title + ' ' + meta + '\n' + (n.content || '');
    });

    const markdown = [...header, ...body].join('\n\n');
    return {
      markdown,
      estimatedTokens: Math.ceil(markdown.length / 4),
      nodeCount: selectedNodes.length
    };
  }

  exportVaultJson() {
    const sanitizedSettings = {
      ai: {
        ...(this.vault.settings?.ai || {}),
        apiKey: '' // Never leak BYOK API keys into exported JSON files
      },
      optics: { ...(this.vault.settings?.optics || {}) }
    };
    return JSON.stringify(
      {
        version: STORE_VERSION,
        exportedAt: new Date().toISOString(),
        nodes: this.vault.nodes,
        links: this.links,
        settings: sanitizedSettings
      },
      null,
      2
    );
  }

  importVaultJson(rawJson) {
    const parsed = JSON.parse(String(rawJson || ''));
    if (!parsed || !Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
      throw new Error('Vault JSON must contain a non-empty nodes array.');
    }

    this.pushHistory();
    this.vault.nodes = parsed.nodes.map((n, idx) => ({
      id: String(n.id || 'n_imp_' + idx),
      title: String(n.title || 'Imported Node ' + (idx + 1)),
      archetype: ARCHETYPES.includes(n.archetype) ? n.archetype : 'SYS',
      status: STATUS_OPTIONS.includes(n.status) ? n.status : 'Active',
      engine: String(n.engine || ''),
      tags: Array.isArray(n.tags) ? n.tags : [],
      depth: Number.isFinite(Number(n.depth)) ? Number(n.depth) : idx === 0 ? 0 : 1,
      trunkId: Number.isFinite(Number(n.trunkId)) ? Number(n.trunkId) : 1,
      trunkColor: typeof n.trunkColor === 'string' ? n.trunkColor : '#06b6d4',
      parentId: n.parentId || null,
      x: Number.isFinite(Number(n.x)) ? Number(n.x) : 0,
      y: Number.isFinite(Number(n.y)) ? Number(n.y) : 0,
      pinned: Boolean(n.pinned),
      content: String(n.content || '')
    }));

    this.vault.links = Array.isArray(parsed.links) ? parsed.links : [];
    this.rebuildIndexes();
    this.syncAllWikiLinks(false);
    this.saveToStorage();
    return this.vault.nodes.length;
  }

  wipeToRoot() {
    this.pushHistory();
    const root = {
      id: 'n_1',
      title: 'Cxrpos Core',
      archetype: 'SYS',
      status: 'Core',
      engine: 'Custom / Web',
      tags: ['soma', STORE_VERSION],
      depth: 0,
      trunkId: 0,
      trunkColor: '#f59e0b',
      parentId: null,
      x: 0,
      y: 0,
      pinned: false,
      content:
        '# Cxrpos Core\nClean Soma root node. Use `+ Node`, `[[WikiLinks]]`, or the AI Co-Designer to expand.'
    };
    this.vault.nodes = [root];
    this.vault.links = [];
    this.rebuildIndexes();
    this.saveToStorage();
  }
}

export default GraphStore;
