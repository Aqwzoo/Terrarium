export const VAULT_STORAGE_KEY = 'cxrpos_vault_v1';

export const ARCHETYPES = [
  'SYS',
  'CODE',
  'GFX',
  'PHYS',
  'UI',
  'LVL',
  'AI',
  'ART',
  'BUG',
  'TASK'
];

export const STATUS_OPTIONS = [
  'Planned',
  'In Progress',
  'Verified',
  'Bottleneck'
];

const DEFAULT_SETTINGS = {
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
    auraScale: 1.30,
    tendrilOpacity: 0.82,
    packetSpeed: 1.10,
    repulsionForce: 900
  }
};

function makeId(prefix = 'node') {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + '_' + Date.now().toString(36).slice(-4);
}

function buildBlueprintNodes() {
  const now = new Date().toISOString();

  // Sector angles aligned with renderer.js & physics.js 6-trunk dendritic geometry:
  // NW (-135 deg): Violet (#a855f7) -> Trunk 2: AAA C++ Engine & Low-Level Systems
  // NE (-45 deg) : Indigo (#818cf8) -> Trunk 3: AAA Rendering, Shaders & Graphics Pipelines
  // W  (180 deg) : Rose   (#f43f5e) -> Trunk 6: CS Educator & Google Apps Script Assignment Studio
  // SW (+135 deg): Emerald(#10b981) -> Trunk 5: AAA Audio, Netcode & Defensive Engineering
  // S  (+90 deg) : Cyan   (#06b6d4) -> Trunk 1: 100% Standalone HTML5 Web Games
  // SE (+45 deg) : Amber  (#f59e0b) -> Trunk 4: Gameplay Physics, AI & Procedural Worlds

  const rawDefs = [
    // =========================================================================
    // DEPTH 0: CENTRAL WHITE-GOLD SOMA ROOT
    // =========================================================================
    {
      id: 'node_cxrpos_core',
      title: 'Cxrpos Core',
      parentId: null,
      depth: 0,
      angle: 0,
      radius: 0,
      archetype: 'SYS',
      status: 'Verified',
      engine: '',
      tags: ['core', 'architecture', 'knowledge-graph', 'educator'],
      content: `## Architecture & Engineering Breakdown
**Cxrpos Core** is the central white-gold soma of this 54-node spatial engineering vault. It unifies six production and pedagogical disciplines into a single interconnected dependency graph so game developers and computer science educators can trace how high-level gameplay loops map down to deterministic physics, GPU shaders, low-level C++20 memory layouts, defensive multiplayer netcode, and classroom coding assignments.

In modern game architecture, isolated systems fail at integration boundaries: a platformer jump feels sluggish when [[Fixed-Timestep Delta Accumulator Loop]] desynchronizes from [[AAA Character Controller & Movement Feel]], or a browser classroom lab breaks when unescaped player names bypass [[Safe DOM Rendering & Input Sanitization]]. Navigating outward along the six primary trunks lets you inspect each subsystem from first principles to AAA studio standards.

## Runnable Starter Code Snippet
\`\`\`javascript
// Minimal deterministic spatial system registry pattern
class SystemKernel {
  constructor() {
    this.systems = new Map();
    this.executionOrder = [];
  }

  register(name, systemInstance) {
    if (this.systems.has(name)) {
      throw new Error('Duplicate system registration: ' + name);
    }
    this.systems.set(name, systemInstance);
    this.executionOrder.push(name);
  }

  tick(fixedDt, state) {
    for (let i = 0; i < this.executionOrder.length; i++) {
      const sys = this.systems.get(this.executionOrder[i]);
      if (typeof sys.update === 'function') {
        sys.update(fixedDt, state);
      }
    }
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Acyclic Initialization Order:** Resolve explicit dependency edges before the first frame so rendering never reads uninitialized physics transforms.
- **Zero-Allocation Hot Loops:** Pre-allocate state buffers during startup rather than instantiating closures or objects inside \`tick()\`.
- **Educator Workflow:** Select any node and click **Copy for Claude / Gemini** in the top bar to export its full branch contract into an AI coding assistant.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[AAA C++ Game Engine Core]]
- [[AAA Rendering & Graphics Pipeline]]
- [[Gameplay Physics & Collision Systems]]
- [[AAA Game Audio & Spatial Mixing]]
- [[CS & Game-Dev Assignment Factory]]`
    },

    // =========================================================================
    // DEPTH 1: SIX PRIMARY TRUNK HUBS (Ordered NW, NE, W, SW, S, SE)
    // =========================================================================
    {
      id: 'node_cpp_core',
      title: 'AAA C++ Game Engine Core',
      parentId: 'node_cxrpos_core',
      depth: 1,
      angle: (-3 * Math.PI) / 4,
      radius: 175,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['cpp20', 'engine-architecture', 'systems', 'aaa'],
      content: `## Architecture & Engineering Breakdown
**AAA C++ Game Engine Core** defines how production engines such as Unreal, idTech, and Frostbite structure runtime modules under strict 16.67 ms (60 FPS) or 8.33 ms (120 FPS) frame budgets. Unlike general-purpose enterprise software built around deep virtual inheritance trees, high-throughput game engines organize data contiguously in CPU cache lines, replace global \`new\`/\`delete\` heap calls with deterministic arena allocators, and schedule parallel workloads across all hardware threads.

At the foundation sits a layered module hierarchy: Platform Abstraction (OS windows, file I/O, SIMD intrinsics), Core Memory & Math, Resource Streaming, Simulation ECS, and RHI (Render Hardware Interface). Gameplay code communicates through explicit data handles and event ring buffers rather than raw pointers.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cstdint>
#include <chrono>
#include <cstdio>

struct EngineClock {
    using Clock = std::chrono::steady_clock;
    Clock::time_point previous = Clock::now();
    double accumulator = 0.0;
    static constexpr double kFixedStep = 1.0 / 60.0;

    uint32_t advanceFrame() {
        const auto now = Clock::now();
        double frameTime = std::chrono::duration<double>(now - previous).count();
        previous = now;
        if (frameTime > 0.25) frameTime = 0.25; // Spiral-of-death clamp
        accumulator += frameTime;

        uint32_t steps = 0;
        while (accumulator >= kFixedStep) {
            accumulator -= kFixedStep;
            ++steps;
        }
        return steps;
    }
};
\`\`\`

## Optimization & Edge-Case Notes
- **Disable RTTI & Exceptions in Hot Paths:** Production engines compile with \`-fno-rtti -fno-exceptions\` to eliminate binary bloat and unpredictable stack unwinding overhead.
- **False Sharing Prevention:** Align per-thread worker counters to \`alignas(64)\` cache lines so adjacent CPU cores do not invalidate each other's L1 cache.

## Connected Systems
- [[Cxrpos Core]]
- [[Data-Oriented ECS (Entity Component System)]]
- [[Custom Memory Allocators (Arena, Stack & Pool)]]
- [[Multithreaded Job System & Fiber Scheduler]]
- [[Modern CMake & Modular Engine Architecture]]`
    },

    {
      id: 'node_render_pipeline',
      title: 'AAA Rendering & Graphics Pipeline',
      parentId: 'node_cxrpos_core',
      depth: 1,
      angle: -Math.PI / 4,
      radius: 175,
      archetype: 'GFX',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['graphics', 'frame-graph', 'gpu', 'rendering'],
      content: `## Architecture & Engineering Breakdown
**AAA Rendering & Graphics Pipeline** orchestrates the transformation of 3D world geometry, materials, and lights into final tone-mapped pixels on screen. Modern engines implement a **Render Graph (Frame Graph)** that declares transient render targets, barrier transitions, and pass dependencies upfront—allowing the engine to alias GPU memory and cull unused passes automatically.

A typical frame executes in deterministic stages: CPU/GPU frustum and occlusion culling, depth pre-pass (Z-prepass) to eliminate pixel overdraw, shadow cascade rasterization, G-Buffer or Forward+ light clustering, physically based lighting evaluation, temporal anti-aliasing (TAA), bloom, and ACES filmic tone mapping.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cstdint>
#include <vector>
#include <string>

struct RenderPassDesc {
    std::string name;
    uint32_t readMask;
    uint32_t writeMask;
    bool hasSideEffects;
};

inline std::vector<RenderPassDesc> cullUnusedPasses(const std::vector<RenderPassDesc>& passes) {
    std::vector<RenderPassDesc> active;
    active.reserve(passes.size());
    for (const auto& pass : passes) {
        if (pass.hasSideEffects || pass.writeMask != 0u) {
            active.push_back(pass);
        }
    }
    return active;
}
\`\`\`

## Optimization & Edge-Case Notes
- **Reverse-Z Depth Buffer:** Map near plane to \`1.0\` and far plane to \`0.0\` using a 32-bit float depth buffer (\`D32_SFLOAT\`) to distribute floating-point precision evenly across distant terrain and eliminate Z-fighting.
- **Pipeline State Object (PSO) Pre-Warming:** Compile shaders and PSOs during loading screens to prevent mid-gameplay shader compilation stutters.

## Connected Systems
- [[Cxrpos Core]]
- [[PBR (Physically Based Rendering) & Metallic-Roughness]]
- [[Deferred vs Forward+ Clustered Shading]]
- [[GLSL & HLSL Custom Shader Authoring]]
- [[GPU Instancing & Indirect Draw Calls]]`
    },

    {
      id: 'node_assignment_factory',
      title: 'CS & Game-Dev Assignment Factory',
      parentId: 'node_cxrpos_core',
      depth: 1,
      angle: Math.PI,
      radius: 175,
      archetype: 'TASK',
      status: 'Verified',
      engine: '',
      tags: ['education', 'curriculum', 'classroom', 'labs'],
      content: `## Architecture & Engineering Breakdown
**CS & Game-Dev Assignment Factory** bridges real software engineering practices with classroom pedagogy. Game development is one of the highest-engagement vehicles for teaching computer science because students immediately see and feel the consequences of data structures, time complexity, vector math, state machines, and input validation at 60 frames per second.

Each lab in this trunk follows a three-tier instructional scaffold: (1) an architectural specification grounded in real engine patterns, (2) runnable starter code with explicit \`// TODO:\` milestones that compiles and renders on minute one, and (3) deterministic edge-case tests paired with a transparent 100-point rubric.

## Runnable Starter Code Snippet
\`\`\`javascript
// Classroom Assignment Spec Generator Helper
function createLabManifest({ title, courseLevel, durationMinutes, skills, todos }) {
  return {
    title,
    courseLevel,
    durationMinutes,
    learningObjectives: skills,
    milestones: todos.map((task, idx) => ({
      step: idx + 1,
      marker: '// TODO-' + (idx + 1) + ': ' + task,
      points: Math.round(100 / todos.length)
    }))
  };
}

const lab = createLabManifest({
  title: 'Fixed-Timestep Arcade Loop',
  courseLevel: 'CS1 / Intro Game Dev',
  durationMinutes: 50,
  skills: ['Delta-time clamping', 'AABB collision', 'Input buffering'],
  todos: ['Clamp frame dt to 0.05s', 'Implement resolveAABB()', 'Add jump buffer timer']
});
\`\`\`

## Optimization & Edge-Case Notes
- **Zero-Install Classroom Friction:** Use [[100% HTML Single-File Student Starter Lab]] or [[Google Apps Script (Code.gs + HtmlService) Lab Template]] when students work on locked-down school Chromebooks without local compilers.
- **Anti-Cheating & Mastery Checks:** Require students to explain one physics constant or memory trade-off in a brief code comment alongside their submission.

## Connected Systems
- [[Cxrpos Core]]
- [[100% HTML Single-File Student Starter Lab]]
- [[Google Apps Script (Code.gs + HtmlService) Lab Template]]
- [[Beginner Lab: Game Loop & Collisions]]
- [[Claude & Gemini Prompt Engineering for CS Teachers]]`
    },

    {
      id: 'node_audio_netcode_hub',
      title: 'AAA Game Audio & Spatial Mixing',
      parentId: 'node_cxrpos_core',
      depth: 1,
      angle: (3 * Math.PI) / 4,
      radius: 175,
      archetype: 'ART',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['audio', 'dsp', 'spatial', 'mixing'],
      content: `## Architecture & Engineering Breakdown
**AAA Game Audio & Spatial Mixing** governs how sound effects, dialogue, foley, and interactive music are routed, attenuated, and occluded in real time. Rather than firing raw audio clips globally, engines like Wwise and FMOD route virtual voices through hierarchical **DSP Buses** (Master -> SFX / Music / Voice) equipped with dynamic ducking compressors, parametric EQs, and convolution reverb zones.

For 3D spatialization, each emitter computes distance attenuation curves, stereo/binaural panning relative to the listener's forward/right vectors, Doppler pitch shift from relative velocity, and low-pass occlusion filtering when geometry blocks line-of-sight.

## Runnable Starter Code Snippet
\`\`\`javascript
// 3D Spatial Attenuation & Low-Pass Occlusion Calculator
function computeSpatialAudioParams(listenerPos, emitterPos, isOccluded, maxDist = 40) {
  const dx = emitterPos.x - listenerPos.x;
  const dy = emitterPos.y - listenerPos.y;
  const dz = emitterPos.z - listenerPos.z;
  const dist = Math.hypot(dx, dy, dz);

  const normalized = Math.min(1, dist / maxDist);
  const gain = Math.pow(1 - normalized, 2.0); // Inverse-square-like rolloff
  const cutoffHz = isOccluded ? 850 : Math.max(2200, 20000 * (1 - normalized * 0.65));

  return {
    gain: Number(gain.toFixed(4)),
    lowPassHz: Math.round(cutoffHz),
    shouldVirtualize: gain < 0.005
  };
}
\`\`\`

## Optimization & Edge-Case Notes
- **Voice Virtualization:** Cap active hardware DSP voices at 32–64 simultaneous channels; demote quiet distant emitters to lightweight position-only virtual voices until they re-enter audible range.
- **Pitch Randomization:** Vary repetitive footstep and impact pitches by \`±4%\` (\`0.96\` to \`1.04\`) to eliminate robotic "machine-gun" ear fatigue.

## Connected Systems
- [[Cxrpos Core]]
- [[Adaptive Music & Interactive Stems]]
- [[Client-Server Netcode & Snapshot Interpolation]]
- [[Procedural WebAudio API Synthesizer]]
- [[Camera Trauma, Hitstop & Juice Engineering]]`
    },

    {
      id: 'node_html5_stack',
      title: 'HTML5 Web Game Stack',
      parentId: 'node_cxrpos_core',
      depth: 1,
      angle: Math.PI / 2,
      radius: 175,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['html5', 'canvas', 'javascript', 'zero-dependency'],
      content: `## Architecture & Engineering Breakdown
**HTML5 Web Game Stack** demonstrates how to build crisp, 60–120 FPS browser games with zero external frameworks, zero build-step bundlers, and instant portability across desktops, tablets, and Chromebooks. By combining a hardware-accelerated \`<canvas>\` 2D or WebGL2 context, a deterministic \`requestAnimationFrame\` accumulator loop, WebAudio procedural synthesis, and \`localStorage\` persistence, an entire playable game ships inside a single self-contained file.

Structurally, clean web games separate **Simulation State** (plain numeric arrays and typed buffers) from **Canvas Presentation** (interpolated camera transforms and DPR-scaled draw calls). This separation prevents garbage-collection pauses and makes gameplay logic trivial to test or port to C++.

## Runnable Starter Code Snippet
\`\`\`javascript
// Zero-dependency HTML5 Game Engine Shell
class WebGameApp {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.fixedDt = 1 / 60;
    this.accumulator = 0;
    this.lastTime = performance.now();
    this.entities = [];
  }

  start() {
    const frame = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.accumulator += dt;

      while (this.accumulator >= this.fixedDt) {
        this.update(this.fixedDt);
        this.accumulator -= this.fixedDt;
      }
      this.render(this.accumulator / this.fixedDt);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  update(dt) { /* Deterministic physics & AI */ }
  render(alpha) { /* Interpolated 2D Canvas drawing */ }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Opaque Context Hint:** Pass \`{ alpha: false }\` to \`canvas.getContext('2d')\` when drawing full-screen opaque backgrounds so the browser compositor skips unnecessary alpha blending.
- **Avoid Object Churn in \`update()\`:** Reuse particle pools and mutate existing entity coordinates rather than allocating new objects every frame.

## Connected Systems
- [[Cxrpos Core]]
- [[Single-File 100% HTML Assignment Template]]
- [[Fixed-Timestep Delta Accumulator Loop]]
- [[2D Canvas Batching, Sprites & Tilemaps]]
- [[Procedural WebAudio API Synthesizer]]`
    },

    {
      id: 'node_physics_hub',
      title: 'Gameplay Physics & Collision Systems',
      parentId: 'node_cxrpos_core',
      depth: 1,
      angle: Math.PI / 4,
      radius: 175,
      archetype: 'PHYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['physics', 'collision', 'spatial-hash', 'simulation'],
      content: `## Architecture & Engineering Breakdown
**Gameplay Physics & Collision Systems** transform raw velocity and acceleration into tactile, predictable physical interactions. Production physics engines split every simulation step into two distinct phases: **Broadphase** (rapidly eliminating distant pairs in $O(N)$ using uniform spatial hash grids or dynamic bounding-volume trees) and **Narrowphase** (computing exact contact normals, penetration depths, and impulses via AABB, SAT, or GJK/EPA).

Crucially, **gameplay physics** differs from realistic rigid-body simulation: player controllers favor snappy asymmetric gravity, instant air control, and forgiving ledge grace periods over pure Newtonian inertia.

## Runnable Starter Code Snippet
\`\`\`javascript
// O(1) Spatial Hash Grid for Broadphase Candidate Queries
class SpatialHashGrid {
  constructor(cellSize = 64) {
    this.cellSize = cellSize;
    this.buckets = new Map();
  }

  clear() {
    this.buckets.clear();
  }

  insert(entity) {
    const minX = Math.floor(entity.x / this.cellSize);
    const maxX = Math.floor((entity.x + entity.w) / this.cellSize);
    const minY = Math.floor(entity.y / this.cellSize);
    const maxY = Math.floor((entity.y + entity.h) / this.cellSize);

    for (let cx = minX; cx <= maxX; cx++) {
      for (let cy = minY; cy <= maxY; cy++) {
        const key = cx + ':' + cy;
        let list = this.buckets.get(key);
        if (!list) {
          list = [];
          this.buckets.set(key, list);
        }
        list.push(entity);
      }
    }
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Deterministic Step Order:** Always integrate forces -> sweep/move -> detect collisions -> resolve penetrations -> update spatial grid in the exact same order every tick.
- **Sleep Thresholds:** Put stationary rigid bodies to sleep when linear and angular velocities stay below epsilon for 0.5 seconds to save CPU cycles.

## Connected Systems
- [[Cxrpos Core]]
- [[AABB, Circle, SAT & GJK Collision Math]]
- [[Continuous Collision Detection (CCD) & Raycasting]]
- [[AAA Character Controller & Movement Feel]]
- [[Hierarchical Finite State Machines (HFSM)]]`
    },

    // =========================================================================
    // TRUNK 1 CHILDREN — 100% STANDALONE HTML5 WEB GAMES (Cyan #06b6d4)
    // =========================================================================
    {
      id: 'node_html5_single_file',
      title: 'Single-File 100% HTML Assignment Template',
      parentId: 'node_html5_stack',
      depth: 2,
      angle: Math.PI / 2 - 0.34,
      radius: 320,
      archetype: 'CODE',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['html5', 'single-file', 'template', 'starter'],
      content: `## Architecture & Engineering Breakdown
**Single-File 100% HTML Assignment Template** packages styles, viewport layout, input listeners, fixed-timestep simulation, and 2D Canvas rendering inside one portable \`.html\` file. Students and indie developers can double-click the file offline in any browser without running \`npm install\`, configuring Vite/Webpack, or dealing with CORS file-origin errors.

To keep single-file code clean as projects scale past 500 lines, organize the \`<script>\` tag into four explicit sections: \`CONFIG\` constants, \`STATE\` data structures, \`UPDATE\` deterministic simulation functions, and \`RENDER\` pure drawing functions.

## Runnable Starter Code Snippet
\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Single-File HTML5 Arcade Starter</title>
  <style>
    html, body { margin: 0; height: 100%; background: #000; display: grid; place-items: center; }
    canvas { border: 1px solid #333; background: #050505; }
  </style>
</head>
<body>
  <canvas id="game" width="800" height="450"></canvas>
  <script>
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const keys = new Set();
    window.addEventListener('keydown', (e) => keys.add(e.code));
    window.addEventListener('keyup', (e) => keys.delete(e.code));

    const player = { x: 380, y: 205, w: 40, h: 40, speed: 320 };
    let last = performance.now();

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) player.x -= player.speed * dt;
      if (keys.has('ArrowRight') || keys.has('KeyD')) player.x += player.speed * dt;
      player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(player.x, player.y, player.w, player.h);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  </script>
</body>
</html>
\`\`\`

## Optimization & Edge-Case Notes
- **Prevent Arrow-Key Page Scrolling:** Call \`e.preventDefault()\` inside \`keydown\` for \`ArrowUp\`, \`ArrowDown\`, and \`Space\` when embedding inside scrollable classroom pages.
- **No External Asset URLs:** Synthesize audio via [[Procedural WebAudio API Synthesizer]] and draw sprites procedurally or via base64 data URIs so offline grading never breaks.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[Fixed-Timestep Delta Accumulator Loop]]
- [[100% HTML Single-File Student Starter Lab]]
- [[Responsive Viewport & High-DPI Scaling]]`
    },

    {
      id: 'node_html5_fixed_timestep',
      title: 'Fixed-Timestep Delta Accumulator Loop',
      parentId: 'node_html5_stack',
      depth: 2,
      angle: Math.PI / 2,
      radius: 325,
      archetype: 'PHYS',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['gameloop', 'timestep', 'determinism', 'fps'],
      content: `## Architecture & Engineering Breakdown
**Fixed-Timestep Delta Accumulator Loop** solves the classic browser bug where a player jumps higher on a 144 Hz gaming monitor than on a 60 Hz school Chromebook. Passing raw \`requestAnimationFrame\` \`deltaTime\` directly into Euler integration (\`y += vy * dt\`) causes non-deterministic trajectories and collision tunneling whenever a background tab briefly stalls.

Instead, we accumulate real elapsed wall-clock time into a bucket and drain it in constant \`FIXED_DT = 1 / 60\` increments. Any leftover fractional remainder \`alpha = accumulator / FIXED_DT\` is passed to the renderer to linearly interpolate positions between \`prevState\` and \`currState\`.

## Runnable Starter Code Snippet
\`\`\`javascript
const FIXED_DT = 1 / 60;
let accumulator = 0;
let prevTimestamp = performance.now();

function stepSimulation(dt) {
  // Store previous coordinates before integrating
  player.prevX = player.x;
  player.prevY = player.y;
  player.vy += 1400 * dt;
  player.x += player.vx * dt;
  player.y += player.vy * dt;
}

function renderInterpolated(ctx, alpha) {
  const drawX = player.prevX + (player.x - player.prevX) * alpha;
  const drawY = player.prevY + (player.y - player.prevY) * alpha;
  ctx.fillRect(Math.round(drawX), Math.round(drawY), player.w, player.h);
}

function mainLoop(now) {
  const frameDelta = Math.min(0.1, Math.max(0, (now - prevTimestamp) / 1000));
  prevTimestamp = now;
  accumulator += frameDelta;

  while (accumulator >= FIXED_DT) {
    stepSimulation(FIXED_DT);
    accumulator -= FIXED_DT;
  }
  renderInterpolated(ctx, accumulator / FIXED_DT);
  requestAnimationFrame(mainLoop);
}
\`\`\`

## Optimization & Edge-Case Notes
- **Tab-Switch Spiral of Death:** Always clamp \`frameDelta\` to \`<= 0.1\` seconds; otherwise returning after 30 seconds in another tab forces 1,800 synchronous physics ticks and freezes the browser.
- **Visibility Reset:** Listen to \`document.addEventListener('visibilitychange', ...)\` to reset \`prevTimestamp = performance.now()\` on tab focus.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[AAA C++ Game Engine Core]]
- [[Continuous Collision Detection (CCD) & Raycasting]]
- [[Beginner Lab: Game Loop & Collisions]]`
    },

    {
      id: 'node_html5_canvas_batching',
      title: '2D Canvas Batching, Sprites & Tilemaps',
      parentId: 'node_html5_stack',
      depth: 2,
      angle: Math.PI / 2 + 0.34,
      radius: 320,
      archetype: 'GFX',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['canvas2d', 'tilemap', 'offscreen-canvas', 'sprites'],
      content: `## Architecture & Engineering Breakdown
**2D Canvas Batching, Sprites & Tilemaps** eliminates per-frame draw-call bottlenecks in HTML5 games. Calling \`ctx.fillRect()\` or \`ctx.drawImage()\` 10,000 times per frame for a large scrolling level wastes CPU time inside browser state validation. By pre-rendering static tilemap chunks onto an offscreen buffer (\`OffscreenCanvas\` or hidden \`<canvas>\`) and culling tiles outside the active camera frustum, rendering drops to a single blitted image per screen.

For crisp pixel-art aesthetics, disable bilinear filtering via \`ctx.imageSmoothingEnabled = false\` and snap camera coordinates to integer pixels before drawing tiles to prevent sub-pixel seam bleeding.

## Runnable Starter Code Snippet
\`\`\`javascript
// Camera-Culled Tilemap & Offscreen Chunk Baker
function bakeTileChunk(tileGrid, tileSize, palette) {
  const rows = tileGrid.length;
  const cols = tileGrid[0].length;
  const off = document.createElement('canvas');
  off.width = cols * tileSize;
  off.height = rows * tileSize;
  const octx = off.getContext('2d');
  octx.imageSmoothingEnabled = false;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = tileGrid[r][c];
      if (id === 0) continue;
      octx.fillStyle = palette[id] || '#38bdf8';
      octx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
    }
  }
  return off;
}

function drawVisibleCameraSlice(ctx, bakedMap, camX, camY, viewW, viewH) {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bakedMap, Math.floor(camX), Math.floor(camY), viewW, viewH, 0, 0, viewW, viewH);
}
\`\`\`

## Optimization & Edge-Case Notes
- **Texture Atlas Packing:** Pack all character animation frames into one sprite sheet so the GPU never switches bound textures mid-frame.
- **State Change Grouping:** Group draws by \`globalAlpha\` and \`globalCompositeOperation\` rather than toggling \`ctx.save()\` / \`ctx.restore()\` inside tight entity loops.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[Responsive Viewport & High-DPI Scaling]]
- [[GPU Instancing & Indirect Draw Calls]]
- [[Procedural World & Wave Function Collapse]]`
    },

    {
      id: 'node_html5_webaudio',
      title: 'Procedural WebAudio API Synthesizer',
      parentId: 'node_html5_fixed_timestep',
      depth: 3,
      angle: Math.PI / 2 - 0.16,
      radius: 465,
      archetype: 'ART',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['webaudio', 'synth', 'sfx', 'procedural-audio'],
      content: `## Architecture & Engineering Breakdown
**Procedural WebAudio API Synthesizer** generates retro lasers, jump sweeps, coin arpeggios, and filtered noise explosions at runtime using native browser DSP nodes (\`OscillatorNode\`, \`GainNode\`, \`BiquadFilterNode\`) with zero external \`.mp3\` or \`.wav\` files. This guarantees instant loading, zero asset-path failures in single-file HTML builds, and dynamic pitch/filter modulation tied directly to gameplay velocity or combo streaks.

Every sound effect follows an **ADSR Envelope** (Attack, Decay, Sustain, Release) scheduled on the audio thread's sample-accurate clock (\`audioCtx.currentTime\`), preventing clicks and pops caused by abrupt amplitude jumps.

## Runnable Starter Code Snippet
\`\`\`javascript
class RetroSynth {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playLaser(baseFreq = 780) {
    this.ensureContext();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Browser Autoplay Policy:** Always lazily instantiate or call \`ctx.resume()\` inside a user-initiated \`pointerdown\` or \`keydown\` event handler.
- **Exponential Ramp Zero Guard:** Never pass \`0\` to \`exponentialRampToValueAtTime()\`—WebAudio throws a \`RangeError\`; use \`0.0001\` instead.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[AAA Game Audio & Spatial Mixing]]
- [[Adaptive Music & Interactive Stems]]
- [[Single-File 100% HTML Assignment Template]]`
    },

    {
      id: 'node_html5_input_buffer',
      title: 'Keyboard, Pointer & Input Buffering',
      parentId: 'node_html5_fixed_timestep',
      depth: 3,
      angle: Math.PI / 2 + 0.16,
      radius: 465,
      archetype: 'UI',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['input', 'ring-buffer', 'controls', 'ergonomics'],
      content: `## Architecture & Engineering Breakdown
**Keyboard, Pointer & Input Buffering** decouples asynchronous DOM input events from the deterministic simulation loop. Polling raw \`keydown\` booleans directly fails when a player taps and releases a button between two physics ticks, or presses Jump 80 milliseconds before touching the ground.

Professional input managers maintain three per-frame bitmasks or sets: \`held\` (currently down), \`pressed\` (transitioned down this tick), and \`released\` (transitioned up this tick), alongside timestamped **input buffer timers** so early jump or attack inputs execute on the exact frame they become legal.

## Runnable Starter Code Snippet
\`\`\`javascript
class InputController {
  constructor(target = window) {
    this.held = new Set();
    this.justPressed = new Set();
    this.bufferTimers = new Map();

    target.addEventListener('keydown', (e) => {
      if (!this.held.has(e.code)) {
        this.justPressed.add(e.code);
        this.bufferTimers.set(e.code, 0.12); // 120ms input buffer
      }
      this.held.add(e.code);
    });

    target.addEventListener('keyup', (e) => {
      this.held.delete(e.code);
    });
  }

  stepTimers(dt) {
    this.justPressed.clear();
    for (const [code, remaining] of this.bufferTimers.entries()) {
      if (remaining - dt <= 0) this.bufferTimers.delete(code);
      else this.bufferTimers.set(code, remaining - dt);
    }
  }

  consumeBuffered(code) {
    if (this.bufferTimers.has(code)) {
      this.bufferTimers.delete(code);
      return true;
    }
    return false;
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Stuck Keys on Window Blur:** Clear \`this.held.clear()\` on \`window.addEventListener('blur', ...)\` so switching windows while holding a movement key never leaves the character walking infinitely.
- **Physical Key Codes:** Use \`e.code\` (\`'KeyW'\`, \`'Space'\`) instead of \`e.key\` so WASD controls work identically across QWERTY, AZERTY, and CapsLock states.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[AAA Character Controller & Movement Feel]]
- [[Rollback Netcode for Fast Action Games]]`
    },

    {
      id: 'node_html5_storage',
      title: 'LocalStorage Save Serialization & Versioning',
      parentId: 'node_html5_canvas_batching',
      depth: 3,
      angle: Math.PI / 2 + 0.42,
      radius: 470,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['localstorage', 'serialization', 'migrations', 'saves'],
      content: `## Architecture & Engineering Breakdown
**LocalStorage Save Serialization & Versioning** ensures player progress, unlocked levels, and custom settings survive browser reloads without crashing when a game update adds new fields. Storing raw state objects without a \`schemaVersion\` field causes \`TypeError: Cannot read properties of undefined\` exceptions when older saves load into newer builds.

A resilient save pipeline wraps \`localStorage\` reads/writes in \`try/catch\` blocks (handling Safari Private Browsing quota errors), validates data types on load, and runs sequential pure migration functions (\`v1 -> v2 -> v3\`).

## Runnable Starter Code Snippet
\`\`\`javascript
const SAVE_KEY = 'cxrpos_arcade_save';
const CURRENT_SCHEMA = 2;

const MIGRATIONS = {
  1: (data) => ({
    ...data,
    schemaVersion: 2,
    settings: { musicVolume: 0.7, sfxVolume: 0.9 },
    unlockedStages: data.unlockedStages || ['stage_1']
  })
};

function loadSaveGame(defaultState) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredClone(defaultState);
    let parsed = JSON.parse(raw);
    while (parsed.schemaVersion && parsed.schemaVersion < CURRENT_SCHEMA) {
      const migrate = MIGRATIONS[parsed.schemaVersion];
      if (!migrate) break;
      parsed = migrate(parsed);
    }
    return { ...structuredClone(defaultState), ...parsed };
  } catch {
    return structuredClone(defaultState);
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Debounced Autosaves:** Never write to \`localStorage\` inside a 60 FPS loop—\`localStorage.setItem\` is synchronous disk I/O; trigger saves only on checkpoint triggers or level completion.
- **Tamper Detection:** Pair save serialization with [[Save-File Integrity & Schema Verification]] for competitive high-score leaderboards.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[Save-File Integrity & Schema Verification]]
- [[Data-Driven Inventory, Loot & Combat Tables]]`
    },

    {
      id: 'node_html5_hidpi',
      title: 'Responsive Viewport & High-DPI Scaling',
      parentId: 'node_html5_webaudio',
      depth: 4,
      angle: Math.PI / 2 - 0.12,
      radius: 595,
      archetype: 'UI',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['hidpi', 'dpr', 'viewport', 'aspect-ratio'],
      content: `## Architecture & Engineering Breakdown
**Responsive Viewport & High-DPI Scaling** prevents blurry upscaled canvas pixels on Retina, 4K, and mobile displays while preserving consistent gameplay field-of-view across arbitrary monitor aspect ratios. A \`<canvas>\` element has two distinct dimensions: its CSS layout size (\`clientWidth\`) and its internal backing pixel buffer (\`canvas.width\`).

Multiplying logical dimensions by \`Math.min(window.devicePixelRatio || 1, 2)\` and applying \`ctx.setTransform(dpr, 0, 0, dpr, 0, 0)\` delivers razor-sharp vector and text rendering while keeping all simulation coordinates in clean virtual units (e.g., \`1280x720\`).

## Runnable Starter Code Snippet
\`\`\`javascript
function resizeVirtualCanvas(canvas, ctx, virtualW = 1280, virtualH = 720) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(window.innerWidth / virtualW, window.innerHeight / virtualH);
  const cssW = Math.floor(virtualW * scale);
  const cssH = Math.floor(virtualH * scale);

  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);

  const totalScale = scale * dpr;
  ctx.setTransform(totalScale, 0, 0, totalScale, 0, 0);
}
\`\`\`

## Optimization & Edge-Case Notes
- **Cap DPR at 2.0:** Mobile devices with \`devicePixelRatio = 3\` or \`4\` push 9x–16x as many pixels; clamping \`dpr <= 2\` preserves smooth 60 FPS fill rate.
- **Pointer Coordinate Unprojection:** Always convert mouse \`clientX/clientY\` using \`canvas.getBoundingClientRect()\` divided by \`scale\` so clicks align accurately inside letterboxed viewports.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[2D Canvas Batching, Sprites & Tilemaps]]
- [[Single-File 100% HTML Assignment Template]]`
    },

    {
      id: 'node_html5_capillary_polish',
      title: 'Canvas Particle & Juice Micro-Engine',
      parentId: 'node_html5_input_buffer',
      depth: 4,
      angle: Math.PI / 2 + 0.14,
      radius: 595,
      archetype: 'GFX',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['particles', 'pooling', 'canvas', 'juice'],
      content: `## Architecture & Engineering Breakdown
**Canvas Particle & Juice Micro-Engine** adds responsive impact sparks, thruster trails, and floating damage numbers to HTML5 games using a zero-allocation ring-buffer pool. Pre-allocating flat \`Float32Array\` buffers for \`x, y, vx, vy, life, maxLife\` avoids garbage-collection stutters even when 2,000 additive particles burst simultaneously on screen.

## Runnable Starter Code Snippet
\`\`\`javascript
class ParticlePool {
  constructor(capacity = 512) {
    this.cap = capacity;
    this.cursor = 0;
    this.x = new Float32Array(capacity);
    this.y = new Float32Array(capacity);
    this.vx = new Float32Array(capacity);
    this.vy = new Float32Array(capacity);
    this.life = new Float32Array(capacity);
  }

  emit(px, py, vx, vy, duration = 0.35) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.cap;
    this.x[i] = px;
    this.y[i] = py;
    this.vx[i] = vx;
    this.vy[i] = vy;
    this.life[i] = duration;
  }

  updateAndDraw(ctx, dt) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#38bdf8';
    for (let i = 0; i < this.cap; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
      ctx.globalAlpha = Math.max(0, this.life[i] * 2.5);
      ctx.fillRect(this.x[i] - 2, this.y[i] - 2, 4, 4);
    }
    ctx.restore();
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Ring-Buffer Overwrite:** Wrapping \`cursor\` modulo \`capacity\` guarantees bounded memory usage and never drops new high-priority impact sparks.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[Camera Trauma, Hitstop & Juice Engineering]]`
    },

    // =========================================================================
    // TRUNK 2 CHILDREN — AAA C++ ENGINE & LOW-LEVEL SYSTEMS (Violet #a855f7)
    // =========================================================================
    {
      id: 'node_cpp_ecs',
      title: 'Data-Oriented ECS (Entity Component System)',
      parentId: 'node_cpp_core',
      depth: 2,
      angle: (-3 * Math.PI) / 4 - 0.32,
      radius: 320,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['ecs', 'dod', 'cache-locality', 'cpp20'],
      content: `## Architecture & Engineering Breakdown
**Data-Oriented ECS (Entity Component System)** replaces pointer-chasing object-oriented \`GameObject\` hierarchies with contiguous Structure-of-Arrays (SoA) component storage. When a movement system iterates over 50,000 entities, storing \`Position\` and \`Velocity\` components in tightly packed \`std::vector\` arrays ensures hardware prefetchers stream 64-byte cache lines at full memory bandwidth without L1/L2 cache misses.

Production ECS engines use either **Archetype tables** (grouping entities with identical component signatures, as in Unity DOTS and Flecs) or **Sparse Sets** (offering $O(1)$ component addition/removal without archetype table migrations, as in EnTT).

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cstdint>
#include <vector>
#include <span>

struct Transform2D { float x, y; };
struct Velocity2D  { float vx, vy; };

// Contiguous SoA batch update for maximum CPU cache line utilization
void integrateMovement(std::span<Transform2D> transforms,
                       std::span<const Velocity2D> velocities,
                       float dt) noexcept {
    const size_t count = transforms.size();
    for (size_t i = 0; i < count; ++i) {
        transforms[i].x += velocities[i].vx * dt;
        transforms[i].y += velocities[i].vy * dt;
    }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Keep Components Pure POD:** Store trivially copyable structs without virtual destructors or heap-allocated \`std::string\` members inside hot ECS arrays.
- **Deferred Structural Changes:** Queue entity creation and component removal inside a command buffer flushed at the end of the phase so active iterators are never invalidated.

## Connected Systems
- [[AAA C++ Game Engine Core]]
- [[Custom Memory Allocators (Arena, Stack & Pool)]]
- [[RAII, Smart Pointers & Generational Handles]]
- [[Advanced C++ Lab: Memory Allocators & ECS]]`
    },

    {
      id: 'node_cpp_allocators',
      title: 'Custom Memory Allocators (Arena, Stack & Pool)',
      parentId: 'node_cpp_core',
      depth: 2,
      angle: (-3 * Math.PI) / 4,
      radius: 325,
      archetype: 'CODE',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['memory', 'arena-allocator', 'cpp20', 'performance'],
      content: `## Architecture & Engineering Breakdown
**Custom Memory Allocators (Arena, Stack & Pool)** eliminate OS kernel syscalls, mutex contention, and heap fragmentation caused by general-purpose \`malloc\`/\`new\`. Game engines allocate memory by lifetime:
- **Per-Frame Linear (Arena) Allocator:** Bumps a single pointer forward in $O(1)$ nanoseconds for temporary pathfinding or render lists, then resets the offset to \`0\` in one instruction at frame end.
- **Pool Allocator:** Manages fixed-size free-list blocks for uniform objects like projectiles or particles with zero fragmentation.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cstddef>
#include <cstdint>
#include <new>

class FrameArena {
public:
    explicit FrameArena(size_t capacityBytes)
        : buffer_(static_cast<std::byte*>(::operator new(capacityBytes, std::align_val_t{64}))),
          capacity_(capacityBytes), offset_(0) {}

    ~FrameArena() {
        ::operator delete(buffer_, std::align_val_t{64});
    }

    void* allocate(size_t bytes, size_t alignment = 16) noexcept {
        const uintptr_t base = reinterpret_cast<uintptr_t>(buffer_ + offset_);
        const uintptr_t aligned = (base + (alignment - 1)) & ~(alignment - 1);
        const size_t nextOffset = static_cast<size_t>(aligned - reinterpret_cast<uintptr_t>(buffer_)) + bytes;
        if (nextOffset > capacity_) return nullptr;
        offset_ = nextOffset;
        return reinterpret_cast<void*>(aligned);
    }

    void reset() noexcept { offset_ = 0; }

private:
    std::byte* buffer_;
    size_t capacity_;
    size_t offset_;
};
\`\`\`

## Optimization & Edge-Case Notes
- **SIMD Alignment:** Always align arena allocations to 16 bytes (SSE) or 32 bytes (AVX2) so vectorized math instructions never fault.
- **Debug Watermarks:** Fill freed arena memory with \`0xDD\` in debug builds to catch use-after-reset bugs immediately.

## Connected Systems
- [[AAA C++ Game Engine Core]]
- [[Data-Oriented ECS (Entity Component System)]]
- [[C++ Memory Safety & Compiler Sanitizers]]
- [[Advanced C++ Lab: Memory Allocators & ECS]]`
    },

    {
      id: 'node_cpp_job_system',
      title: 'Multithreaded Job System & Fiber Scheduler',
      parentId: 'node_cpp_core',
      depth: 2,
      angle: (-3 * Math.PI) / 4 + 0.32,
      radius: 320,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['multithreading', 'job-system', 'concurrency', 'cpp20'],
      content: `## Architecture & Engineering Breakdown
**Multithreaded Job System & Fiber Scheduler** saturates 8 to 32+ CPU cores without spawning/destroying OS threads or locking coarse mutexes around individual subsystems. The engine creates \`N - 1\` worker threads pinned to physical cores; each worker pops small self-contained tasks (skinning batches, raycasts, particle updates) from a ring queue and steals work from busy neighbors when idle.

Synchronization relies on lightweight **atomic job counters** (\`std::atomic<uint32_t>\`): a parent system dispatches 64 parallel jobs incrementing a shared counter and yields until the counter reaches zero.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <atomic>
#include <functional>
#include <thread>
#include <vector>
#include <mutex>
#include <deque>
#include <condition_variable>

class JobSystem {
public:
    explicit JobSystem(unsigned threads = std::thread::hardware_concurrency()) {
        for (unsigned i = 0; i < threads; ++i) {
            workers_.emplace_back([this] { workerLoop(); });
        }
    }

    ~JobSystem() {
        stop_.store(true, std::memory_order_release);
        cv_.notify_all();
        for (auto& t : workers_) t.join();
    }

    void dispatch(std::function<void()> job, std::atomic<uint32_t>& counter) {
        counter.fetch_add(1, std::memory_order_relaxed);
        {
            std::lock_guard<std::mutex> lock(mtx_);
            queue_.push_back([job = std::move(job), &counter] {
                job();
                counter.fetch_sub(1, std::memory_order_release);
            });
        }
        cv_.notify_one();
    }

private:
    void workerLoop() {
        while (!stop_.load(std::memory_order_acquire)) {
            std::function<void()> task;
            {
                std::unique_lock<std::mutex> lock(mtx_);
                cv_.wait(lock, [this] { return stop_ || !queue_.empty(); });
                if (stop_ && queue_.empty()) return;
                task = std::move(queue_.front());
                queue_.pop_front();
            }
            task();
        }
    }

    std::vector<std::thread> workers_;
    std::deque<std::function<void()>> queue_;
    std::mutex mtx_;
    std::condition_variable cv_;
    std::atomic<bool> stop_{false};
};
\`\`\`

## Optimization & Edge-Case Notes
- **Job Granularity:** Target 50–200 microseconds per job; tiny 1-microsecond jobs waste time on queue synchronization, while huge 10 ms jobs leave other cores starving at frame end.

## Connected Systems
- [[AAA C++ Game Engine Core]]
- [[In-Engine Profiler & Frame Telemetry]]
- [[Binary Asset Cooking & Async Pak Streaming]]`
    },

    {
      id: 'node_cpp_handles',
      title: 'RAII, Smart Pointers & Generational Handles',
      parentId: 'node_cpp_ecs',
      depth: 3,
      angle: (-3 * Math.PI) / 4 - 0.18,
      radius: 465,
      archetype: 'CODE',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['raii', 'handles', 'smart-pointers', 'safety'],
      content: `## Architecture & Engineering Breakdown
**RAII, Smart Pointers & Generational Handles** eliminates dangling pointers and atomic reference-counting overhead in dynamic game worlds. While \`std::unique_ptr\` cleanly models exclusive ownership of subsystems, storing \`std::shared_ptr\` per entity introduces atomic control-block cache misses and circular reference leaks.

Instead, engines pack a **32-bit index** and a **32-bit generation counter** into a 64-bit \`Handle\`. When an entity or GPU texture slot is destroyed and recycled, its slot generation increments—causing any stale handle still held by an AI target tracker or UI widget to fail validation safely in $O(1)$.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cstdint>
#include <vector>

struct EntityHandle {
    uint32_t index = UINT32_MAX;
    uint32_t generation = 0;
    bool operator==(const EntityHandle&) const = default;
};

class HandleRegistry {
public:
    EntityHandle create() {
        if (!freeIndices_.empty()) {
            uint32_t idx = freeIndices_.back();
            freeIndices_.pop_back();
            return { idx, generations_[idx] };
        }
        uint32_t idx = static_cast<uint32_t>(generations_.size());
        generations_.push_back(1);
        return { idx, 1 };
    }

    void destroy(EntityHandle h) {
        if (isValid(h)) {
            ++generations_[h.index];
            freeIndices_.push_back(h.index);
        }
    }

    bool isValid(EntityHandle h) const noexcept {
        return h.index < generations_.size() && generations_[h.index] == h.generation;
    }

private:
    std::vector<uint32_t> generations_;
    std::vector<uint32_t> freeIndices_;
};
\`\`\`

## Optimization & Edge-Case Notes
- **Zero-Initialized Invalid Handle:** Starting generation counters at \`1\` ensures a zero-initialized \`EntityHandle{0, 0}\` never accidentally matches slot \`0\`.

## Connected Systems
- [[Data-Oriented ECS (Entity Component System)]]
- [[C++ Memory Safety & Compiler Sanitizers]]`
    },

    {
      id: 'node_cpp_cmake',
      title: 'Modern CMake & Modular Engine Architecture',
      parentId: 'node_cpp_allocators',
      depth: 3,
      angle: (-3 * Math.PI) / 4,
      radius: 470,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['cmake', 'hot-reload', 'dll', 'build-system'],
      content: `## Architecture & Engineering Breakdown
**Modern CMake & Modular Engine Architecture** splits an engine into a static **Core Runtime Executable** (owning OS windowing, GPU context, and persistent memory arenas) and a **Hot-Reloadable Gameplay Shared Library** (\`.dll\` / \`.so\` / \`.dylib\`). During iteration, recompiling gameplay C++ takes under 1.5 seconds and swaps new combat or UI logic into the running game without losing level state.

## Runnable Starter Code Snippet
\`\`\`cmake
cmake_minimum_required(VERSION 3.24)
project(CxrposNativeEngine LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_library(EngineCore STATIC
    src/core/arena.cpp
    src/core/job_system.cpp
)
target_include_directories(EngineCore PUBLIC include)

add_library(GameplayModule SHARED
    src/game/player_controller.cpp
)
target_link_libraries(GameplayModule PRIVATE EngineCore)
\`\`\`

## Optimization & Edge-Case Notes
- **Never Hold C++ Vtables Across Reloads:** Pass plain C-ABI function pointers and persistent \`GameMemory*\` arena structs across the DLL boundary so reloaded code never calls stale virtual method addresses.

## Connected Systems
- [[AAA C++ Game Engine Core]]
- [[Custom Memory Allocators (Arena, Stack & Pool)]]`
    },

    {
      id: 'node_cpp_simd',
      title: 'Deterministic Fixed-Point & SIMD Math',
      parentId: 'node_cpp_job_system',
      depth: 3,
      angle: (-3 * Math.PI) / 4 + 0.18,
      radius: 465,
      archetype: 'PHYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['simd', 'fixed-point', 'math', 'determinism'],
      content: `## Architecture & Engineering Breakdown
**Deterministic Fixed-Point & SIMD Math** serves two mission-critical goals: processing 4 or 8 float vectors simultaneously via SSE/AVX/NEON registers, and guaranteeing bit-identical simulation results across x86_64 Windows, ARM64 Apple Silicon, and consoles for lockstep replays and rollback netcode.

Standard IEEE-754 \`std::sin\` and FMA (fused multiply-add) contractions can differ by 1 ULP across compilers, causing desyncs after 3,000 frames. Integer **Q16.16 fixed-point** math eliminates cross-CPU floating-point drift completely.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cstdint>

struct Fixed16 {
    int32_t raw = 0;
    static constexpr int32_t kShift = 16;

    static constexpr Fixed16 fromInt(int32_t v) noexcept { return { v << kShift }; }
    constexpr Fixed16 operator+(Fixed16 rhs) const noexcept { return { raw + rhs.raw }; }
    constexpr Fixed16 operator-(Fixed16 rhs) const noexcept { return { raw - rhs.raw }; }
    constexpr Fixed16 operator*(Fixed16 rhs) const noexcept {
        return { static_cast<int32_t>((static_cast<int64_t>(raw) * rhs.raw) >> kShift) };
    }
};
\`\`\`

## Optimization & Edge-Case Notes
- **64-Bit Intermediate Product:** Always widen Q16.16 operands to \`int64_t\` before multiplying to prevent 32-bit overflow on values larger than \`±32,767\`.

## Connected Systems
- [[AAA C++ Game Engine Core]]
- [[Rollback Netcode for Fast Action Games]]`
    },

    {
      id: 'node_cpp_asset_streaming',
      title: 'Binary Asset Cooking & Async Pak Streaming',
      parentId: 'node_cpp_cmake',
      depth: 4,
      angle: (-3 * Math.PI) / 4 - 0.08,
      radius: 595,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['assets', 'streaming', 'binary', 'serialization'],
      content: `## Architecture & Engineering Breakdown
**Binary Asset Cooking & Async Pak Streaming** converts slow human-readable assets (OBJ/GLTF meshes, PNG textures, JSON tables) offline into hardware-ready binary \`.pak\` archives. At runtime, the engine reads contiguous byte blobs straight into pre-allocated memory using \`std::memcpy\` or memory-mapped I/O (\`mmap\` / \`CreateFileMapping\`) with zero text parsing overhead.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cstdint>

#pragma pack(push, 1)
struct PakHeader {
    uint32_t magic = 0x43585250; // 'CXRP'
    uint32_t version = 1;
    uint32_t entryCount = 0;
    uint64_t tocOffset = 0;
};
#pragma pack(pop)
\`\`\`

## Optimization & Edge-Case Notes
- **Mip-Tail First Streaming:** Store lowest-resolution texture mipmaps first in the archive so distant objects render immediately while 4K mip levels stream asynchronously in the background.

## Connected Systems
- [[AAA C++ Game Engine Core]]
- [[Multithreaded Job System & Fiber Scheduler]]`
    },

    {
      id: 'node_cpp_profiler',
      title: 'In-Engine Profiler & Frame Telemetry',
      parentId: 'node_cpp_simd',
      depth: 4,
      angle: (-3 * Math.PI) / 4 + 0.14,
      radius: 595,
      archetype: 'UI',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['profiler', 'telemetry', 'flamegraph', 'raii'],
      content: `## Architecture & Engineering Breakdown
**In-Engine Profiler & Frame Telemetry** instruments every engine subsystem with nanosecond-precision scoped RAII timers that export Chrome Tracing JSON or live in-game flamegraphs. You cannot optimize what you do not measure.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <chrono>
#include <cstdint>

struct ProfileSample {
    const char* name;
    uint64_t startNs;
    uint64_t endNs;
};

class ScopedZone {
public:
    ScopedZone(const char* name, ProfileSample& out) noexcept
        : out_(out), start_(std::chrono::steady_clock::now()) {
        out_.name = name;
    }
    ~ScopedZone() noexcept {
        const auto end = std::chrono::steady_clock::now();
        out_.startNs = std::chrono::duration_cast<std::chrono::nanoseconds>(start_.time_since_epoch()).count();
        out_.endNs = std::chrono::duration_cast<std::chrono::nanoseconds>(end.time_since_epoch()).count();
    }
private:
    ProfileSample& out_;
    std::chrono::steady_clock::time_point start_;
};
\`\`\`

## Optimization & Edge-Case Notes
- **Thread-Local Ring Buffers:** Write samples into lock-free thread-local arrays and merge them once per frame on the telemetry thread.

## Connected Systems
- [[AAA C++ Game Engine Core]]
- [[Multithreaded Job System & Fiber Scheduler]]`
    },

    // =========================================================================
    // TRUNK 3 CHILDREN — AAA RENDERING, SHADERS & GRAPHICS (Indigo #818cf8)
    // =========================================================================
    {
      id: 'node_gfx_pbr',
      title: 'PBR (Physically Based Rendering) & Metallic-Roughness',
      parentId: 'node_render_pipeline',
      depth: 2,
      angle: -Math.PI / 4 - 0.32,
      radius: 320,
      archetype: 'GFX',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['pbr', 'brdf', 'lighting', 'materials'],
      content: `## Architecture & Engineering Breakdown
**PBR (Physically Based Rendering) & Metallic-Roughness** models how light reflects off real-world surfaces using energy-conserving microfacet theory. Instead of arbitrary Phong specular exponents, artists author physically meaningful maps: **Albedo** (base color), **Metallic** (0.0 dielectric plastic/stone to 1.0 raw metal), **Roughness** (microsurface scatter), and **Normal** maps.

The shader evaluates the **Cook-Torrance Specular BRDF** combining Trowbridge-Reitz GGX normal distribution ($D$), Schlick-GGX geometric self-shadowing ($G$), and Fresnel-Schlick grazing reflectance ($F$).

## Runnable Starter Code Snippet
\`\`\`glsl
// GLSL Cook-Torrance Fresnel-Schlick & GGX Distribution
vec3 fresnelSchlick(float cosTheta, vec3 F0) {
    return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

float distributionGGX(vec3 N, vec3 H, float roughness) {
    float a = roughness * roughness;
    float a2 = a * a;
    float NdotH = max(dot(N, H), 0.0);
    float denom = (NdotH * NdotH * (a2 - 1.0) + 1.0);
    return a2 / (3.14159265 * denom * denom);
}
\`\`\`

## Optimization & Edge-Case Notes
- **Linear Color Space:** Always convert sRGB albedo textures to linear space (\`pow(color, 2.2)\` or hardware \`SRGB8_ALPHA8\`) before lighting math, then apply gamma/tone-mapping once at the end.
- **Minimum Roughness Clamp:** Clamp \`roughness >= 0.045\` so mirror-smooth surfaces still catch finite area-light highlights without NaN division.

## Connected Systems
- [[AAA Rendering & Graphics Pipeline]]
- [[Deferred vs Forward+ Clustered Shading]]
- [[GLSL & HLSL Custom Shader Authoring]]`
    },

    {
      id: 'node_gfx_deferred_forward',
      title: 'Deferred vs Forward+ Clustered Shading',
      parentId: 'node_render_pipeline',
      depth: 2,
      angle: -Math.PI / 4,
      radius: 325,
      archetype: 'GFX',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['deferred', 'forward-plus', 'clustered-shading', 'lighting'],
      content: `## Architecture & Engineering Breakdown
**Deferred vs Forward+ Clustered Shading** determines how a renderer evaluates hundreds of dynamic point and spot lights without $O(\\text{meshes} \\times \\text{lights})$ draw-call explosion.
- **Deferred Shading** decouples geometry from lighting by writing Albedo, World Normal, Roughness/Metallic, and Depth into a screen-space **G-Buffer**, then shading visible pixels in full-screen passes.
- **Forward+ (Clustered)** divides the 3D camera frustum into a 3D grid of clusters (e.g., \`16x9x24\`), culls lights into clusters on a compute shader, and shades opaque + transparent geometry natively with MSAA support.

## Runnable Starter Code Snippet
\`\`\`glsl
// Cluster Index Lookup in Fragment Shader (Forward+)
uint computeClusterIndex(vec2 fragCoord, float linearDepth, vec2 screenSize, float nearZ, float farZ) {
    uvec2 tileXY = uvec2(fragCoord / (screenSize / vec2(16.0, 9.0)));
    uint sliceZ = uint(floor(log(linearDepth / nearZ) / log(farZ / nearZ) * 24.0));
    return tileXY.x + tileXY.y * 16u + clamp(sliceZ, 0u, 23u) * 144u;
}
\`\`\`

## Optimization & Edge-Case Notes
- **Octahedral Normal Encoding:** Compress 3-float unit normals into two 16-bit floats (\`RG16F\`) in the G-Buffer to cut memory bandwidth by 50%.
- **Transparent Surfaces:** Even Deferred engines run a Forward+ pass for glass, water, and particle effects because G-Buffers store only the frontmost surface per pixel.

## Connected Systems
- [[AAA Rendering & Graphics Pipeline]]
- [[PBR (Physically Based Rendering) & Metallic-Roughness]]
- [[Cascaded Shadow Maps & Screen-Space AO]]`
    },

    {
      id: 'node_gfx_shaders',
      title: 'GLSL & HLSL Custom Shader Authoring',
      parentId: 'node_render_pipeline',
      depth: 2,
      angle: -Math.PI / 4 + 0.32,
      radius: 320,
      archetype: 'GFX',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['glsl', 'hlsl', 'shaders', 'fresnel', 'dissolve'],
      content: `## Architecture & Engineering Breakdown
**GLSL & HLSL Custom Shader Authoring** unlocks stylized outlines, energy shields, holographic scanlines, and procedural dissolve effects directly on massively parallel GPU shader cores. Mastering \`smoothstep()\`, \`dot()\`, \`mix()\`, and signed distance fields (SDFs) lets technical artists create rich visual feedback without heavy geometry.

## Runnable Starter Code Snippet
\`\`\`glsl
// GLSL Fresnel Rim Shield + Noise Dissolve Fragment Shader
uniform float uDissolveThreshold;
uniform vec3 uEdgeColor;
in vec3 vWorldNormal;
in vec3 vViewDir;
in float vNoiseVal;
out vec4 fragColor;

void main() {
    if (vNoiseVal < uDissolveThreshold) discard;
    float edgeBand = 1.0 - smoothstep(uDissolveThreshold, uDissolveThreshold + 0.06, vNoiseVal);
    float fresnel = pow(1.0 - max(dot(normalize(vWorldNormal), normalize(vViewDir)), 0.0), 3.0);
    vec3 finalGlow = uEdgeColor * (fresnel * 1.4 + edgeBand * 3.0);
    fragColor = vec4(finalGlow, 1.0);
}
\`\`\`

## Optimization & Edge-Case Notes
- **Minimize \`discard\` on Mobile TBDR GPUs:** Calling \`discard\` disables Early-Z depth rejection on tile-based mobile GPUs; reserve alpha-cutout passes for dedicated materials.

## Connected Systems
- [[AAA Rendering & Graphics Pipeline]]
- [[Post-Processing Stack (HDR, ACES Bloom & TAA)]]
- [[AAA Capstone Project: Shaders, Audio & Polish]]`
    },

    {
      id: 'node_gfx_shadows_ao',
      title: 'Cascaded Shadow Maps & Screen-Space AO',
      parentId: 'node_gfx_pbr',
      depth: 3,
      angle: -Math.PI / 4 - 0.18,
      radius: 465,
      archetype: 'GFX',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['shadows', 'csm', 'ssao', 'gtao'],
      content: `## Architecture & Engineering Breakdown
**Cascaded Shadow Maps & Screen-Space AO** ground objects visually in 3D space. **Cascaded Shadow Maps (CSM)** split the camera view frustum into 3–4 depth slices, rendering high-resolution shadow depth near the player and wider lower-resolution cascades toward the horizon. **Ground-Truth Ambient Occlusion (GTAO)** samples the depth buffer around each pixel to darken crevices and contact corners.

## Runnable Starter Code Snippet
\`\`\`glsl
// Slope-Scaled Shadow Bias + 4-Tap Rotated PCF Softening
float sampleShadowPCF(sampler2DShadow shadowMap, vec3 projCoords, vec3 normal, vec3 lightDir) {
    float bias = max(0.004 * (1.0 - dot(normal, lightDir)), 0.0008);
    vec2 texelSize = 1.0 / vec2(textureSize(shadowMap, 0));
    float shadow = 0.0;
    vec2 offsets[4] = vec2[](vec2(-0.5, -0.5), vec2(0.5, -0.5), vec2(-0.5, 0.5), vec2(0.5, 0.5));
    for (int i = 0; i < 4; ++i) {
        shadow += texture(shadowMap, vec3(projCoords.xy + offsets[i] * texelSize, projCoords.z - bias));
    }
    return shadow * 0.25;
}
\`\`\`

## Optimization & Edge-Case Notes
- **Texel-Snapped Cascade Bounds:** Snap orthographic shadow frustum centers to shadow-map texel increments so directional shadows never shimmer when the camera translates.

## Connected Systems
- [[AAA Rendering & Graphics Pipeline]]
- [[Deferred vs Forward+ Clustered Shading]]`
    },

    {
      id: 'node_gfx_post_fx',
      title: 'Post-Processing Stack (HDR, ACES Bloom & TAA)',
      parentId: 'node_gfx_deferred_forward',
      depth: 3,
      angle: -Math.PI / 4,
      radius: 470,
      archetype: 'GFX',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['post-processing', 'aces', 'bloom', 'taa', 'hdr'],
      content: `## Architecture & Engineering Breakdown
**Post-Processing Stack (HDR, ACES Bloom & TAA)** converts high-dynamic-range linear radiance values (\`0.0\` to \`100.0+\`) into display-ready \`[0, 1]\` colors while eliminating jagged sub-pixel aliasing. **Temporal Anti-Aliasing (TAA)** jitters the camera projection matrix by sub-pixel Halton offsets each frame and blends historical frames reprojected via per-pixel velocity vectors.

## Runnable Starter Code Snippet
\`\`\`glsl
// Krzysztof Narkowicz ACES Filmic Tone Mapping Curve
vec3 acesFilm(vec3 x) {
    float a = 2.51;
    float b = 0.03;
    float c = 2.43;
    float d = 0.59;
    float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}
\`\`\`

## Optimization & Edge-Case Notes
- **Neighborhood Color Clamping:** Clamp reprojected TAA history colors against the current frame's 3x3 neighborhood min/max AABB to eliminate ghosting trails behind fast-moving characters.

## Connected Systems
- [[AAA Rendering & Graphics Pipeline]]
- [[GLSL & HLSL Custom Shader Authoring]]`
    },

    {
      id: 'node_gfx_instancing',
      title: 'GPU Instancing & Indirect Draw Calls',
      parentId: 'node_gfx_shaders',
      depth: 3,
      angle: -Math.PI / 4 + 0.18,
      radius: 465,
      archetype: 'GFX',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['instancing', 'indirect-draw', 'gpu-driven', 'foliage'],
      content: `## Architecture & Engineering Breakdown
**GPU Instancing & Indirect Draw Calls** renders 100,000+ rocks, trees, bullets, or architectural modules in a single GPU submission. Instead of the CPU issuing one draw call per mesh, a compute shader performs frustum culling on the GPU and writes visible instance transforms and \`DrawElementsIndirectCommand\` structs straight into VRAM.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cstdint>

struct DrawElementsIndirectCommand {
    uint32_t count;         // Indices per mesh
    uint32_t instanceCount; // Written by GPU culling compute shader
    uint32_t firstIndex;
    int32_t  baseVertex;
    uint32_t baseInstance;
};
\`\`\`

## Optimization & Edge-Case Notes
- **Hi-Z Occlusion Culling:** Test instance bounding spheres against a hierarchical depth pyramid on the GPU to skip meshes hidden behind walls or hills.

## Connected Systems
- [[AAA Rendering & Graphics Pipeline]]
- [[2D Canvas Batching, Sprites & Tilemaps]]`
    },

    {
      id: 'node_gfx_skeletal_ik',
      title: 'Skeletal Animation & Inverse Kinematics',
      parentId: 'node_gfx_shadows_ao',
      depth: 4,
      angle: -Math.PI / 4 - 0.12,
      radius: 595,
      archetype: 'ART',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['animation', 'ik', 'skinning', 'quaternions'],
      content: `## Architecture & Engineering Breakdown
**Skeletal Animation & Inverse Kinematics** deforms character meshes across hierarchical bone transforms and adapts limbs dynamically to uneven terrain. Forward Kinematics (FK) blends sampled keyframe quaternions using spherical linear interpolation (\`slerp\`), while **Two-Bone Analytical IK** bends knees and elbows so feet plant flat on stairs and slopes.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cmath>
#include <algorithm>

// Law-of-Cosines Two-Bone IK Interior Angle Solver
inline float solveTwoBoneKneeAngle(float upperLen, float lowerLen, float targetDist) noexcept {
    const float clamped = std::clamp(targetDist, std::abs(upperLen - lowerLen) + 1e-4f, upperLen + lowerLen - 1e-4f);
    const float cosAngle = (upperLen * upperLen + lowerLen * lowerLen - clamped * clamped) / (2.0f * upperLen * lowerLen);
    return std::acos(std::clamp(cosAngle, -1.0f, 1.0f));
}
\`\`\`

## Optimization & Edge-Case Notes
- **Dual-Quaternion Skinning:** Use dual quaternions instead of linear blend skinning on twisting wrists and shoulders to prevent "candy-wrapper" volume collapse.

## Connected Systems
- [[AAA Rendering & Graphics Pipeline]]
- [[AAA Character Controller & Movement Feel]]`
    },

    {
      id: 'node_gfx_camera_juice',
      title: 'Camera Trauma, Hitstop & Juice Engineering',
      parentId: 'node_gfx_post_fx',
      depth: 4,
      angle: -Math.PI / 4 + 0.10,
      radius: 595,
      archetype: 'UI',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['game-feel', 'camera-shake', 'hitstop', 'juice'],
      content: `## Architecture & Engineering Breakdown
**Camera Trauma, Hitstop & Juice Engineering** transforms mechanically functional hits into visceral, weighty impacts. Instead of adding random offsets directly to camera coordinates, store a normalized scalar \`trauma\` in \`[0, 1]\` that decays linearly over time, and drive camera rotational/translational shake proportional to \`trauma * trauma\` (or \`trauma^3\`) sampled from smooth coherent noise.

Pairing camera trauma with a 35–65 ms **hitstop** (pausing attacker/target animation frames on heavy melee impact) and a brief FOV punch sells impact force instantly.

## Runnable Starter Code Snippet
\`\`\`javascript
class CameraJuice {
  constructor() {
    this.trauma = 0;
    this.hitstopTimer = 0;
    this.time = 0;
  }

  addImpact(amount = 0.45, hitstopSec = 0.045) {
    this.trauma = Math.min(1, this.trauma + amount);
    this.hitstopTimer = Math.max(this.hitstopTimer, hitstopSec);
  }

  update(dt) {
    this.time += dt * 28;
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
    }
    this.trauma = Math.max(0, this.trauma - dt * 1.6);
    const shake = this.trauma * this.trauma;
    return {
      offsetX: Math.sin(this.time * 1.7) * 14 * shake,
      offsetY: Math.cos(this.time * 2.3) * 14 * shake,
      isFrozen: this.hitstopTimer > 0
    };
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Accessibility Toggle:** Always expose a "Screen Shake Intensity" slider in settings so motion-sensitive players can reduce or disable camera oscillation while keeping hitstop and audio cues intact.

## Connected Systems
- [[AAA Rendering & Graphics Pipeline]]
- [[AAA Character Controller & Movement Feel]]
- [[AAA Game Audio & Spatial Mixing]]`
    },

    // =========================================================================
    // TRUNK 4 CHILDREN — GAMEPLAY PHYSICS, AI & PROCEDURAL WORLDS (Amber #f59e0b)
    // =========================================================================
    {
      id: 'node_phys_sat_gjk',
      title: 'AABB, Circle, SAT & GJK Collision Math',
      parentId: 'node_physics_hub',
      depth: 2,
      angle: Math.PI / 4 - 0.32,
      radius: 320,
      archetype: 'PHYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['aabb', 'sat', 'gjk', 'collision-math'],
      content: `## Architecture & Engineering Breakdown
**AABB, Circle, SAT & GJK Collision Math** covers the core narrowphase geometric intersection algorithms used across 2D and 3D games:
- **AABB (Axis-Aligned Bounding Box):** Ultra-fast 4-comparison overlap test yielding a Minimum Translation Vector (MTV) along the axis of least penetration.
- **SAT (Separating Axis Theorem):** Projects two convex polygons onto every edge normal; if any axis shows a gap, the shapes do not collide.
- **GJK (Gilbert-Johnson-Keerthi):** Iteratively builds a simplex inside the Minkowski difference $A \\ominus B$ around the origin in $O(1)$ average iterations for arbitrary convex shapes.

## Runnable Starter Code Snippet
\`\`\`javascript
// 2D AABB Overlap + Minimum Translation Vector (MTV) Solver
function resolveAABB(a, b) {
  const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  if (overlapX <= 0) return null;

  const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  if (overlapY <= 0) return null;

  if (overlapX < overlapY) {
    const sign = (a.x + a.w * 0.5) < (b.x + b.w * 0.5) ? -1 : 1;
    return { nx: sign, ny: 0, depth: overlapX };
  } else {
    const sign = (a.y + a.h * 0.5) < (b.y + b.h * 0.5) ? -1 : 1;
    return { nx: 0, ny: sign, depth: overlapY };
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Position Slop & Baumgarte Stabilization:** Subtract a tiny penetration slop (\`0.01px\`) before pushing resting bodies apart so stacked crates do not jitter vertically.

## Connected Systems
- [[Gameplay Physics & Collision Systems]]
- [[Continuous Collision Detection (CCD) & Raycasting]]
- [[Beginner Lab: Game Loop & Collisions]]`
    },

    {
      id: 'node_phys_ccd_raycast',
      title: 'Continuous Collision Detection (CCD) & Raycasting',
      parentId: 'node_physics_hub',
      depth: 2,
      angle: Math.PI / 4,
      radius: 325,
      archetype: 'PHYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['ccd', 'raycast', 'swept-aabb', 'tunneling'],
      content: `## Architecture & Engineering Breakdown
**Continuous Collision Detection (CCD) & Raycasting** prevents fast bullets, laser beams, and dashing characters from tunneling straight through thin walls between discrete physics ticks. If a projectile moves \`45px\` in a single \`1/60s\` frame across a \`16px\` wall, discrete overlap checks miss the wall completely.

**Swept AABB** expands the static obstacle by the moving box's half-extents (Minkowski sum) and computes the exact parametric **Time of Impact** $t_{\\text{entry}} \\in [0, 1]$ using the slab ray-intersection method.

## Runnable Starter Code Snippet
\`\`\`javascript
// Swept Ray-vs-AABB Slab Intersection returning Time of Impact [0..1]
function raycastAABB(originX, originY, deltaX, deltaY, box) {
  let tMin = 0;
  let tMax = 1;
  let hitNx = 0;
  let hitNy = 0;

  const axes = [
    { o: originX, d: deltaX, min: box.x, max: box.x + box.w, nx: 1, ny: 0 },
    { o: originY, d: deltaY, min: box.y, max: box.y + box.h, nx: 0, ny: 1 }
  ];

  for (const ax of axes) {
    if (Math.abs(ax.d) < 1e-8) {
      if (ax.o < ax.min || ax.o > ax.max) return null;
      continue;
    }
    let t1 = (ax.min - ax.o) / ax.d;
    let t2 = (ax.max - ax.o) / ax.d;
    let sign = -1;
    if (t1 > t2) {
      [t1, t2] = [t2, t1];
      sign = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      hitNx = ax.nx * sign;
      hitNy = ax.ny * sign;
    }
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  return { t: tMin, nx: hitNx, ny: hitNy };
}
\`\`\`

## Optimization & Edge-Case Notes
- **Skin Width Epsilon:** Stop swept motion at \`Math.max(0, hit.t - 0.001)\` so floating-point rounding never leaves the entity embedded \`0.00001px\` inside the wall on the next tick.

## Connected Systems
- [[Gameplay Physics & Collision Systems]]
- [[AABB, Circle, SAT & GJK Collision Math]]
- [[Fixed-Timestep Delta Accumulator Loop]]`
    },

    {
      id: 'node_phys_character_feel',
      title: 'AAA Character Controller & Movement Feel',
      parentId: 'node_physics_hub',
      depth: 2,
      angle: Math.PI / 4 + 0.32,
      radius: 320,
      archetype: 'PHYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['platformer', 'coyote-time', 'jump-buffer', 'controls'],
      content: `## Architecture & Engineering Breakdown
**AAA Character Controller & Movement Feel** implements the hidden ergonomic mechanics that make games like Celeste, Hollow Knight, and Mario feel effortless:
1. **Coyote Time (80–120 ms):** Allows jumping briefly *after* running off a ledge.
2. **Jump Buffering (100–130 ms):** Queues a jump pressed slightly *before* landing so it fires on the exact touchdown frame.
3. **Variable Jump Height & Apex Gravity:** Cuts upward velocity when the jump button is released early, and reduces gravity near the jump apex (\`|vy| < threshold\`) for crisp horizontal air control.

## Runnable Starter Code Snippet
\`\`\`javascript
class PlatformerController {
  constructor() {
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.vy = 0;
    this.grounded = false;
  }

  update(dt, jumpPressed, jumpHeld) {
    this.coyoteTimer = this.grounded ? 0.10 : Math.max(0, this.coyoteTimer - dt);
    this.jumpBufferTimer = jumpPressed ? 0.12 : Math.max(0, this.jumpBufferTimer - dt);

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -560;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }

    // Cut upward velocity early if button released
    if (!jumpHeld && this.vy < -180) {
      this.vy *= 0.55;
    }

    // Reduced gravity at jump apex for tighter aerial precision
    const apexFactor = Math.abs(this.vy) < 75 ? 0.55 : (this.vy > 0 ? 1.35 : 1.0);
    this.vy += 1550 * apexFactor * dt;
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Corner Correction Nudging:** If a jumping player clips the outer 4 pixels of an overhead platform corner, nudge them horizontally around the ledge rather than killing vertical momentum.

## Connected Systems
- [[Gameplay Physics & Collision Systems]]
- [[Keyboard, Pointer & Input Buffering]]
- [[Camera Trauma, Hitstop & Juice Engineering]]
- [[Intermediate Lab: Arcade Physics & Enemy FSM]]`
    },

    {
      id: 'node_ai_hfsm',
      title: 'Hierarchical Finite State Machines (HFSM)',
      parentId: 'node_phys_character_feel',
      depth: 3,
      angle: Math.PI / 4 + 0.18,
      radius: 465,
      archetype: 'AI',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['fsm', 'hfsm', 'state-machine', 'boss-ai'],
      content: `## Architecture & Engineering Breakdown
**Hierarchical Finite State Machines (HFSM)** eliminate unmanageable boolean flags (\`isJumping && !isDashing && isStunned\`) by modeling player abilities and enemy bosses as explicit states with \`enter()\`, \`update(dt)\`, and \`exit()\` lifecycle hooks. Nesting sub-states inside parent super-states (e.g., \`CombatSuperState -> [Windup, Strike, Recover]\`) lets shared transition rules like \`TakeDamage -> Staggered\` be written once at the parent level.

## Runnable Starter Code Snippet
\`\`\`javascript
class StateMachine {
  constructor(owner, initialState) {
    this.owner = owner;
    this.current = null;
    this.transitionTo(initialState);
  }

  transitionTo(nextState) {
    if (this.current && this.current.exit) this.current.exit(this.owner);
    this.current = nextState;
    if (this.current && this.current.enter) this.current.enter(this.owner);
  }

  update(dt) {
    if (this.current && this.current.update) {
      const next = this.current.update(this.owner, dt);
      if (next) this.transitionTo(next);
    }
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Guard Against Re-Entrant Loops:** Cap transitions per single tick to \`<= 4\` so two states with mutually true conditions cannot cause an infinite recursion stack overflow.

## Connected Systems
- [[Gameplay Physics & Collision Systems]]
- [[AAA Behavior Trees & Utility AI]]
- [[Intermediate Lab: Arcade Physics & Enemy FSM]]`
    },

    {
      id: 'node_ai_bt_utility',
      title: 'AAA Behavior Trees & Utility AI',
      parentId: 'node_ai_hfsm',
      depth: 4,
      angle: Math.PI / 4 + 0.14,
      radius: 595,
      archetype: 'AI',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['behavior-tree', 'utility-ai', 'blackboard', 'npc'],
      content: `## Architecture & Engineering Breakdown
**AAA Behavior Trees & Utility AI** power tactical squad combat and believable NPC decision-making. Behavior Trees compose modular \`Selector\` (fallback OR), \`Sequence\` (AND), and \`Decorator\` nodes reading from a shared **Blackboard**. Utility AI scores candidate actions via normalized response curves (e.g., \`CoverScore = f(LowHealth, AmmoCount, ThreatDist)\`) to avoid rigid robotic predictability.

## Runnable Starter Code Snippet
\`\`\`javascript
const BTStatus = { SUCCESS: 1, FAILURE: 2, RUNNING: 3 };

class SelectorNode {
  constructor(children) { this.children = children; }
  tick(bb) {
    for (const child of this.children) {
      const status = child.tick(bb);
      if (status !== BTStatus.FAILURE) return status;
    }
    return BTStatus.FAILURE;
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Staggered AI Think Ticks:** Budget AI perception and tree evaluations across frames (e.g., 10 Hz instead of 60 Hz) while keeping locomotion smooth every frame.

## Connected Systems
- [[Hierarchical Finite State Machines (HFSM)]]
- [[A* & NavMesh Pathfinding with Funnel Smoothing]]`
    },

    {
      id: 'node_ai_pathfinding',
      title: 'A* & NavMesh Pathfinding with Funnel Smoothing',
      parentId: 'node_phys_ccd_raycast',
      depth: 3,
      angle: Math.PI / 4,
      radius: 470,
      archetype: 'AI',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['astar', 'navmesh', 'pathfinding', 'funnel'],
      content: `## Architecture & Engineering Breakdown
**A* & NavMesh Pathfinding with Funnel Smoothing** navigates agents across complex environments without hugging grid stair-steps. After A* finds a sequence of connected convex NavMesh polygons, the **Simple Stupid Funnel Algorithm** pulls a taut string through polygon portals to generate natural shortest-line paths.

## Runnable Starter Code Snippet
\`\`\`javascript
// Octile Distance Heuristic for 8-Directional Grid A*
function octileHeuristic(ax, ay, bx, by) {
  const dx = Math.abs(ax - bx);
  const dy = Math.abs(ay - by);
  const D = 1.0;
  const D2 = 1.41421356;
  return D * (dx + dy) + (D2 - 2 * D) * Math.min(dx, dy);
}
\`\`\`

## Optimization & Edge-Case Notes
- **Binary Min-Heap Open Set:** Always back A*'s open list with a binary heap ($O(\\log V)$) rather than sorting an array every iteration.

## Connected Systems
- [[Gameplay Physics & Collision Systems]]
- [[AAA Behavior Trees & Utility AI]]`
    },

    {
      id: 'node_lvl_procedural_wfc',
      title: 'Procedural World & Wave Function Collapse',
      parentId: 'node_phys_sat_gjk',
      depth: 3,
      angle: Math.PI / 4 - 0.18,
      radius: 465,
      archetype: 'LVL',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['procedural', 'wfc', 'bsp', 'seed'],
      content: `## Architecture & Engineering Breakdown
**Procedural World & Wave Function Collapse** synthesizes replayable dungeons, biomes, and tile architectures from a deterministic PRNG seed. **Wave Function Collapse (WFC)** initializes every grid cell in a superposition of valid tile prototypes, repeatedly collapses the cell with the lowest Shannon entropy, and propagates socket adjacency constraints outward.

## Runnable Starter Code Snippet
\`\`\`javascript
// Mulberry32 Deterministic Seeded PRNG
function createSeededRng(seed) {
  let a = seed >>> 0;
  return function nextFloat() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
\`\`\`

## Optimization & Edge-Case Notes
- **Contradiction Backtracking:** When WFC reaches a zero-candidate cell contradiction, restore a snapshot from 4 steps earlier rather than restarting the entire map.

## Connected Systems
- [[Gameplay Physics & Collision Systems]]
- [[2D Canvas Batching, Sprites & Tilemaps]]`
    },

    {
      id: 'node_lvl_data_tables',
      title: 'Data-Driven Inventory, Loot & Combat Tables',
      parentId: 'node_lvl_procedural_wfc',
      depth: 4,
      angle: Math.PI / 4 - 0.12,
      radius: 595,
      archetype: 'LVL',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['data-driven', 'loot-tables', 'combat', 'balancing'],
      content: `## Architecture & Engineering Breakdown
**Data-Driven Inventory, Loot & Combat Tables** externalizes weapon frame data (startup, active hitbox, recovery frames), elemental damage multipliers, and weighted drop tables into declarative JSON/CSV schemas so designers tune balance without recompiling code.

## Runnable Starter Code Snippet
\`\`\`javascript
function rollWeightedLoot(table, rngFn = Math.random) {
  let totalWeight = 0;
  for (const entry of table) totalWeight += entry.weight;
  let roll = rngFn() * totalWeight;
  for (const entry of table) {
    roll -= entry.weight;
    if (roll <= 0) return entry.itemId;
  }
  return table[table.length - 1].itemId;
}
\`\`\`

## Optimization & Edge-Case Notes
- **Server-Side Drop Authority:** Never roll rare loot tables on untrusted clients in multiplayer games; see [[Server-Authoritative State & Input Validation]].

## Connected Systems
- [[Gameplay Physics & Collision Systems]]
- [[Server-Authoritative State & Input Validation]]
- [[LocalStorage Save Serialization & Versioning]]`
    },

    // =========================================================================
    // TRUNK 5 CHILDREN — AAA AUDIO, NETCODE & DEFENSIVE ENG (Emerald #10b981)
    // =========================================================================
    {
      id: 'node_audio_adaptive',
      title: 'Adaptive Music & Interactive Stems',
      parentId: 'node_audio_netcode_hub',
      depth: 2,
      angle: (3 * Math.PI) / 4 - 0.32,
      radius: 320,
      archetype: 'ART',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['adaptive-music', 'stems', 'beat-sync', 'audio'],
      content: `## Architecture & Engineering Breakdown
**Adaptive Music & Interactive Stems** seamlessly transitions game soundtracks between exploration, tension, and boss combat without jarring cuts. Two core techniques dominate AAA audio:
- **Vertical Layering:** Synchronized stems (Ambient Pad, Percussion, Brass Lead) play simultaneously in sample lockstep while gameplay intensity smoothly automates each stem's gain fader.
- **Horizontal Re-Sequencing:** Transitions schedule musical bridge bars quantized to the exact next musical measure boundary (\`4/4\` bar grid).

## Runnable Starter Code Snippet
\`\`\`javascript
// Beat-Quantized Next-Bar Transition Scheduler
function getNextBarTimestamp(currentAudioTime, bpm = 128, beatsPerBar = 4) {
  const secondsPerBeat = 60 / bpm;
  const secondsPerBar = secondsPerBeat * beatsPerBar;
  const currentBar = Math.floor(currentAudioTime / secondsPerBar);
  return (currentBar + 1) * secondsPerBar;
}
\`\`\`

## Optimization & Edge-Case Notes
- **Equal-Power Crossfades:** Crossfade stems using \`cos(t * PI/2)\` and \`sin(t * PI/2)\` curves instead of linear ramps to prevent a perceived -3 dB volume dip mid-transition.

## Connected Systems
- [[AAA Game Audio & Spatial Mixing]]
- [[Procedural WebAudio API Synthesizer]]`
    },

    {
      id: 'node_net_snapshot',
      title: 'Client-Server Netcode & Snapshot Interpolation',
      parentId: 'node_audio_netcode_hub',
      depth: 2,
      angle: (3 * Math.PI) / 4,
      radius: 325,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['netcode', 'udp', 'interpolation', 'multiplayer'],
      content: `## Architecture & Engineering Breakdown
**Client-Server Netcode & Snapshot Interpolation** renders smooth 60–144 FPS remote player motion even when the authoritative server broadcasts world snapshots at 20–30 Hz over unreliable UDP. Instead of rendering remote entities at the latest jagged packet position, the client buffers incoming snapshots and renders remote players ~100 ms in the past, interpolating smoothly between \`snapshot[t0]\` and \`snapshot[t1]\`.

## Runnable Starter Code Snippet
\`\`\`javascript
function interpolateEntityBuffer(snapshots, renderTimestamp) {
  if (snapshots.length < 2) return snapshots[0] || null;
  for (let i = 0; i < snapshots.length - 1; i++) {
    const a = snapshots[i];
    const b = snapshots[i + 1];
    if (renderTimestamp >= a.time && renderTimestamp <= b.time) {
      const span = Math.max(1, b.time - a.time);
      const t = (renderTimestamp - a.time) / span;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t
      };
    }
  }
  return snapshots[snapshots.length - 1];
}
\`\`\`

## Optimization & Edge-Case Notes
- **Bit-Packed Delta Compression:** Transmit only fields that changed since the client's last acknowledged tick, quantizing coordinates to 16-bit fixed-point bounds.

## Connected Systems
- [[AAA Game Audio & Spatial Mixing]]
- [[Client-Side Prediction & Server Reconciliation]]
- [[Server-Authoritative State & Input Validation]]`
    },

    {
      id: 'node_net_prediction',
      title: 'Client-Side Prediction & Server Reconciliation',
      parentId: 'node_audio_netcode_hub',
      depth: 2,
      angle: (3 * Math.PI) / 4 + 0.32,
      radius: 320,
      archetype: 'CODE',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['prediction', 'reconciliation', 'latency', 'netcode'],
      content: `## Architecture & Engineering Breakdown
**Client-Side Prediction & Server Reconciliation** eliminates perceptible input lag on the local player's character in server-authoritative games. When the player presses Move Right at 80 ms ping, the client immediately predicts the resulting movement locally while tagging the input packet with a monotonic \`sequenceNumber\`.

When the server later replies with its authoritative position for \`sequenceNumber = 42\`, the client snaps to the server state and **re-simulates** all unacknowledged local inputs \`43..N\` on top of it.

## Runnable Starter Code Snippet
\`\`\`javascript
function reconcileAuthoritativeState(serverState, pendingInputs, stepPhysicsFn) {
  let state = { x: serverState.x, y: serverState.y, vx: serverState.vx, vy: serverState.vy };
  const unacked = pendingInputs.filter((inp) => inp.seq > serverState.lastProcessedSeq);
  for (const inp of unacked) {
    state = stepPhysicsFn(state, inp);
  }
  return { state, remainingInputs: unacked };
}
\`\`\`

## Optimization & Edge-Case Notes
- **Visual Error Smoothing:** If reconciliation corrects a minor 2–4 px discrepancy, decay the visual offset exponentially over 60 ms rather than hard-snapping the camera.

## Connected Systems
- [[Client-Server Netcode & Snapshot Interpolation]]
- [[Rollback Netcode for Fast Action Games]]
- [[Server-Authoritative State & Input Validation]]`
    },

    {
      id: 'node_net_rollback',
      title: 'Rollback Netcode for Fast Action Games',
      parentId: 'node_net_prediction',
      depth: 3,
      angle: (3 * Math.PI) / 4 + 0.18,
      radius: 465,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['rollback', 'ggpo', 'fighting-games', 'determinism'],
      content: `## Architecture & Engineering Breakdown
**Rollback Netcode for Fast Action Games** (pioneered by GGPO) gives competitive fighters and twin-stick action games zero-delay local responsiveness without a central simulation server. Both peers simulate every frame immediately using predicted remote inputs (assuming the opponent continues holding their previous buttons).

When delayed remote inputs arrive for frame \`F - 4\`, the engine loads its serialized state snapshot from frame \`F - 4\`, applies the true inputs, and rapidly re-simulates frames \`F - 3\` through \`F\` within a single render frame.

## Runnable Starter Code Snippet
\`\`\`javascript
class RollbackRingBuffer {
  constructor(maxFrames = 12) {
    this.maxFrames = maxFrames;
    this.slots = new Array(maxFrames);
  }
  saveFrame(frameNum, stateSnapshot) {
    this.slots[frameNum % this.maxFrames] = structuredClone(stateSnapshot);
  }
  loadFrame(frameNum) {
    return structuredClone(this.slots[frameNum % this.maxFrames]);
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Strict Simulation Determinism:** Rollback requires 100% deterministic physics and PRNG seeds; see [[Deterministic Fixed-Point & SIMD Math]].

## Connected Systems
- [[Client-Side Prediction & Server Reconciliation]]
- [[Deterministic Fixed-Point & SIMD Math]]`
    },

    {
      id: 'node_sec_server_auth',
      title: 'Server-Authoritative State & Input Validation',
      parentId: 'node_net_snapshot',
      depth: 3,
      angle: (3 * Math.PI) / 4,
      radius: 470,
      archetype: 'BUG',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['security', 'authoritative', 'validation', 'multiplayer'],
      content: `## Architecture & Engineering Breakdown
**Server-Authoritative State & Input Validation** enforces the golden rule of multiplayer engineering: **never trust the client**. Clients transmit raw directional intent and action requests (\`{ moveX: 1, firePressed: true }\`), while the server independently computes velocity caps, collision boundaries, cooldown timers, and inventory transactions.

## Runnable Starter Code Snippet
\`\`\`javascript
function validatePlayerMovePacket(player, packet, dt, maxSpeed = 340) {
  if (!Number.isFinite(packet.dx) || !Number.isFinite(packet.dy)) return false;
  const mag = Math.hypot(packet.dx, packet.dy);
  const normX = mag > 1 ? packet.dx / mag : packet.dx;
  const normY = mag > 1 ? packet.dy / mag : packet.dy;

  player.x += normX * maxSpeed * dt;
  player.y += normY * maxSpeed * dt;
  return true;
}
\`\`\`

## Optimization & Edge-Case Notes
- **Rate-Limit Action Packets:** Enforce token-bucket rate limits per socket so burst packet floods cannot trigger duplicate item grants or cooldown resets.

## Connected Systems
- [[Client-Server Netcode & Snapshot Interpolation]]
- [[Data-Driven Inventory, Loot & Combat Tables]]`
    },

    {
      id: 'node_sec_dom_sanitization',
      title: 'Safe DOM Rendering & Input Sanitization',
      parentId: 'node_audio_adaptive',
      depth: 3,
      angle: (3 * Math.PI) / 4 - 0.18,
      radius: 465,
      archetype: 'BUG',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['xss', 'sanitization', 'dom', 'security'],
      content: `## Architecture & Engineering Breakdown
**Safe DOM Rendering & Input Sanitization** protects browser games, multiplayer lobbies, and Google Apps Script web apps from Cross-Site Scripting (XSS) when displaying user-generated guild names, chat messages, or high-score initials. Always prefer \`element.textContent\` over \`innerHTML\`, and escape HTML entities before interpolating untrusted strings into templates.

## Runnable Starter Code Snippet
\`\`\`javascript
function escapeHtmlEntities(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSafeLeaderboardRow(container, playerName, score) {
  const li = document.createElement('li');
  li.textContent = playerName + ' — ' + Math.max(0, Math.floor(Number(score) || 0));
  container.appendChild(li);
}
\`\`\`

## Optimization & Edge-Case Notes
- **Strict Content-Security-Policy:** Pair safe DOM APIs with \`script-src 'self'\` and \`object-src 'none'\` headers in \`index.html\`.

## Connected Systems
- [[HTML5 Web Game Stack]]
- [[Google Apps Script (Code.gs + HtmlService) Lab Template]]`
    },

    {
      id: 'node_sec_cpp_safety',
      title: 'C++ Memory Safety & Compiler Sanitizers',
      parentId: 'node_sec_server_auth',
      depth: 4,
      angle: (3 * Math.PI) / 4 + 0.06,
      radius: 595,
      archetype: 'BUG',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['asan', 'ubsan', 'cpp20', 'memory-safety'],
      content: `## Architecture & Engineering Breakdown
**C++ Memory Safety & Compiler Sanitizers** catches out-of-bounds buffer reads, use-after-free bugs, and signed integer overflows during development and CI testing. Modern C++20 replaces raw \`(T*, size_t)\` pointer pairs with bounds-aware \`std::span<T>\` views and compiles debug/CI targets with AddressSanitizer (\`ASan\`) and UndefinedBehaviorSanitizer (\`UBSan\`).

## Runnable Starter Code Snippet
\`\`\`cpp
#include <span>
#include <cstdint>
#include <cassert>

inline uint32_t readPacketU32(std::span<const uint8_t> packet, size_t offset) noexcept {
    assert(offset + 4 <= packet.size());
    if (offset + 4 > packet.size()) return 0;
    return (uint32_t(packet[offset]) << 24) |
           (uint32_t(packet[offset + 1]) << 16) |
           (uint32_t(packet[offset + 2]) << 8) |
            uint32_t(packet[offset + 3]);
}
\`\`\`

## Optimization & Edge-Case Notes
- **CI Compiler Flags:** Enable \`-fsanitize=address,undefined -fno-omit-frame-pointer -Wall -Wextra -Werror\` in debug builds.

## Connected Systems
- [[AAA C++ Game Engine Core]]
- [[RAII, Smart Pointers & Generational Handles]]`
    },

    {
      id: 'node_sec_save_integrity',
      title: 'Save-File Integrity & Schema Verification',
      parentId: 'node_sec_dom_sanitization',
      depth: 4,
      angle: (3 * Math.PI) / 4 - 0.14,
      radius: 595,
      archetype: 'BUG',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['sha256', 'webcrypto', 'schema', 'integrity'],
      content: `## Architecture & Engineering Breakdown
**Save-File Integrity & Schema Verification** uses the native browser **WebCrypto API** (\`crypto.subtle.digest\`) to attach a SHA-256 integrity signature alongside serialized save payloads and validate structural bounds before loading imported files.

## Runnable Starter Code Snippet
\`\`\`javascript
async function computePayloadSha256(payloadStr) {
  const bytes = new TextEncoder().encode(payloadStr);
  const hashBuf = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
\`\`\`

## Optimization & Edge-Case Notes
- **Clamp Numeric Ranges on Load:** Even when a checksum passes, clamp health, currency, and coordinates to legal game bounds to prevent corrupted file crashes.

## Connected Systems
- [[LocalStorage Save Serialization & Versioning]]
- [[Safe DOM Rendering & Input Sanitization]]`
    },

    // =========================================================================
    // TRUNK 6 CHILDREN — CS EDUCATOR & GOOGLE APPS SCRIPT STUDIO (Rose #f43f5e)
    // =========================================================================
    {
      id: 'node_edu_html_starter',
      title: '100% HTML Single-File Student Starter Lab',
      parentId: 'node_assignment_factory',
      depth: 2,
      angle: Math.PI - 0.32,
      radius: 320,
      archetype: 'CODE',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['starter-code', 'html5', 'students', 'todos'],
      content: `## Architecture & Engineering Breakdown
**100% HTML Single-File Student Starter Lab** gives teachers a ready-to-distribute single \`.html\` file that runs immediately on any student laptop or Chromebook. The starter scaffold handles Canvas setup, keyboard input, and HUD rendering out of the box so students focus 100% of their lab time on algorithmic \`// TODO:\` milestones.

## Runnable Starter Code Snippet
\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>CS Lab: Orbital Thruster Simulation</title>
  <style>
    body { margin: 0; background: #000; color: #fff; font-family: monospace; display: grid; place-items: center; height: 100vh; }
    canvas { border: 1px solid #444; background: #050505; }
  </style>
</head>
<body>
  <canvas id="sim" width="760" height="440"></canvas>
  <script>
    const ctx = document.getElementById('sim').getContext('2d');
    const ship = { x: 380, y: 220, vx: 0, vy: 0, angle: -Math.PI / 2 };
    const keys = new Set();
    window.addEventListener('keydown', (e) => keys.add(e.code));
    window.addEventListener('keyup', (e) => keys.delete(e.code));

    function update(dt) {
      if (keys.has('ArrowLeft')) ship.angle -= 3.5 * dt;
      if (keys.has('ArrowRight')) ship.angle += 3.5 * dt;
      // TODO-1: Apply thrust acceleration along (Math.cos(ship.angle), Math.sin(ship.angle)) when ArrowUp is held
      // TODO-2: Apply space drag damping (ship.vx *= 0.992) and wrap screen edges cleanly
      ship.x += ship.vx * dt;
      ship.y += ship.vy * dt;
    }

    function draw() {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, 760, 440);
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.angle);
      ctx.strokeStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(14, 0); ctx.lineTo(-10, -8); ctx.lineTo(-10, 8); ctx.closePath();
      ctx.stroke();
      ctx.restore();
      requestAnimationFrame(() => { update(1 / 60); draw(); });
    }
    draw();
  </script>
</body>
</html>
\`\`\`

## Optimization & Edge-Case Notes
- **Visual Debug Overlays:** Include a toggleable velocity vector arrow in the starter code so students can visually verify their trigonometry during debugging.

## Connected Systems
- [[CS & Game-Dev Assignment Factory]]
- [[Single-File 100% HTML Assignment Template]]
- [[Beginner Lab: Game Loop & Collisions]]`
    },

    {
      id: 'node_edu_gas_template',
      title: 'Google Apps Script (Code.gs + HtmlService) Lab Template',
      parentId: 'node_assignment_factory',
      depth: 2,
      angle: Math.PI,
      radius: 325,
      archetype: 'SYS',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['google-apps-script', 'code-gs', 'htmlservice', 'classroom'],
      content: `## Architecture & Engineering Breakdown
**Google Apps Script (Code.gs + HtmlService) Lab Template** enables teachers to deploy interactive web-based CS labs, live classroom leaderboards, and auto-submitted student projects inside Google Workspace with zero external servers. \`Code.gs\` serves the HTML5 Canvas client via \`HtmlService.createHtmlOutputFromFile('Index')\` and persists validated student scores into a bound Google Sheet.

## Runnable Starter Code Snippet
\`\`\`javascript
// === Code.gs (Server-Side Google Apps Script) ===
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('CXRPOS Classroom Game Lab')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function submitStudentScore(studentName, rawScore, stageReached) {
  const cleanName = String(studentName || 'Anonymous').replace(/[<>&"']/g, '').slice(0, 40);
  const safeScore = Math.max(0, Math.min(999999, Math.floor(Number(rawScore) || 0)));
  const safeStage = Math.max(1, Math.min(50, Math.floor(Number(stageReached) || 1)));

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  sheet.appendRow([new Date().toISOString(), cleanName, safeScore, safeStage]);
  return { ok: true, recordedScore: safeScore };
}
\`\`\`

## Optimization & Edge-Case Notes
- **LockService Concurrency Guard:** Wrap \`sheet.appendRow()\` in \`LockService.getScriptLock().waitLock(5000)\` when 30 students submit scores simultaneously at the end of class.
- **Sanitize Inputs Server-Side:** Always validate numeric ranges and strip HTML characters inside \`Code.gs\` before writing to Google Sheets.

## Connected Systems
- [[CS & Game-Dev Assignment Factory]]
- [[Safe DOM Rendering & Input Sanitization]]
- [[Automated Edge-Case & Rubric Grading Checklist]]`
    },

    {
      id: 'node_edu_beginner_lab',
      title: 'Beginner Lab: Game Loop & Collisions',
      parentId: 'node_assignment_factory',
      depth: 2,
      angle: Math.PI + 0.32,
      radius: 320,
      archetype: 'TASK',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['beginner', 'lab', 'collisions', 'rubric'],
      content: `## Architecture & Engineering Breakdown
**Beginner Lab: Game Loop & Collisions** introduces CS1/AP-CSP students to real-time simulation loops, coordinate systems, boundary clamping, and AABB collision detection by building a playable brick-breaker or dodge-arena game in 50 minutes.

### Learning Objectives & 100-Point Rubric
- **25 pts — Delta-Time Movement:** Entity speed remains identical across 60 Hz and 120 Hz displays.
- **35 pts — AABB Overlap Detection:** Accurately detects intersections between player, hazards, and collectibles.
- **25 pts — Screen Boundary Clamping:** Player cannot escape the left, right, top, or bottom canvas edges.
- **15 pts — Code Structure & Comments:** Clean constants, zero global leaks, and clear explanations.

## Runnable Starter Code Snippet
\`\`\`javascript
// Student Milestone Function: Complete the 4-way AABB overlap check
function intersectsAABB(a, b) {
  // TODO: Return true only if rectangles a and b overlap on both X and Y axes
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}
\`\`\`

## Optimization & Edge-Case Notes
- **Edge-Touch Boundary Case:** Clarify strict inequality (\`<\`) vs inclusive (\`<=\`) so touching edges without overlapping does not trigger false collision events.

## Connected Systems
- [[CS & Game-Dev Assignment Factory]]
- [[Fixed-Timestep Delta Accumulator Loop]]
- [[AABB, Circle, SAT & GJK Collision Math]]`
    },

    {
      id: 'node_edu_intermediate_lab',
      title: 'Intermediate Lab: Arcade Physics & Enemy FSM',
      parentId: 'node_edu_beginner_lab',
      depth: 3,
      angle: Math.PI + 0.18,
      radius: 465,
      archetype: 'TASK',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['intermediate', 'lab', 'fsm', 'platformer'],
      content: `## Architecture & Engineering Breakdown
**Intermediate Lab: Arcade Physics & Enemy FSM** challenges CS2 / Data Structures students to implement coyote-time platforming physics alongside an autonomous enemy patrol-chase-attack Finite State Machine.

### Milestone Breakdown
1. Implement gravity integration and ground platform landing resolution.
2. Add 100 ms coyote time and jump buffering from [[AAA Character Controller & Movement Feel]].
3. Build a 3-state enemy AI (\`PATROL\`, \`CHASE\`, \`COOLDOWN\`) using distance-squared line-of-sight checks.

## Runnable Starter Code Snippet
\`\`\`javascript
function updateEnemyFSM(enemy, player, dt) {
  const distSq = (player.x - enemy.x) ** 2 + (player.y - enemy.y) ** 2;
  if (enemy.state === 'PATROL') {
    enemy.x += enemy.dir * 90 * dt;
    if (distSq < 220 * 220) enemy.state = 'CHASE';
  } else if (enemy.state === 'CHASE') {
    const dir = player.x > enemy.x ? 1 : -1;
    enemy.x += dir * 165 * dt;
    if (distSq > 320 * 320) enemy.state = 'PATROL';
  }
}
\`\`\`

## Optimization & Edge-Case Notes
- **Compare Squared Distances:** Teaching students to compare \`distSq < radius * radius\` avoids expensive \`Math.sqrt()\` calls inside per-enemy loops.

## Connected Systems
- [[CS & Game-Dev Assignment Factory]]
- [[AAA Character Controller & Movement Feel]]
- [[Hierarchical Finite State Machines (HFSM)]]`
    },

    {
      id: 'node_edu_advanced_cpp_lab',
      title: 'Advanced C++ Lab: Memory Allocators & ECS',
      parentId: 'node_edu_html_starter',
      depth: 3,
      angle: Math.PI - 0.18,
      radius: 465,
      archetype: 'CODE',
      status: 'Verified',
      engine: 'Custom C++',
      tags: ['cpp20', 'systems-lab', 'allocators', 'benchmark'],
      content: `## Architecture & Engineering Breakdown
**Advanced C++ Lab: Memory Allocators & ECS** immerses upper-division Systems Programming students in cache-conscious C++20 design. Students implement an aligned \`LinearArena\` allocator and benchmark contiguous Structure-of-Arrays (SoA) entity iteration against heap-allocated \`std::vector<std::unique_ptr<Entity>>\` pointers across 250,000 entities.

## Runnable Starter Code Snippet
\`\`\`cpp
#include <cassert>
#include <cstdint>
#include <vector>

struct TestTransform { float x, y; };

int main() {
    std::vector<TestTransform> transforms(1000, { 1.0f, 2.0f });
    for (auto& t : transforms) {
        t.x += 0.5f;
    }
    assert(transforms[0].x == 1.5f);
    return 0;
}
\`\`\`

## Optimization & Edge-Case Notes
- **Mandatory Sanitizer Verification:** Grade submissions using \`-fsanitize=address,undefined\` from [[C++ Memory Safety & Compiler Sanitizers]] so alignment or buffer-overrun bugs fail automated tests immediately.

## Connected Systems
- [[CS & Game-Dev Assignment Factory]]
- [[Data-Oriented ECS (Entity Component System)]]
- [[Custom Memory Allocators (Arena, Stack & Pool)]]`
    },

    {
      id: 'node_edu_capstone',
      title: 'AAA Capstone Project: Shaders, Audio & Polish',
      parentId: 'node_edu_intermediate_lab',
      depth: 4,
      angle: Math.PI + 0.14,
      radius: 595,
      archetype: 'TASK',
      status: 'Verified',
      engine: 'WebGL / Canvas',
      tags: ['capstone', 'portfolio', 'polish', 'architecture'],
      content: `## Architecture & Engineering Breakdown
**AAA Capstone Project: Shaders, Audio & Polish** guides teams through a 3-week end-to-end game production milestone combining deterministic gameplay loops, custom GLSL/Canvas visual juice, procedural WebAudio soundscapes, and versioned save persistence.

## Runnable Starter Code Snippet
\`\`\`javascript
const CAPSTONE_GATES = [
  { gate: 'Vertical Slice', criteria: 'Playable core loop at locked 60 FPS with zero console errors' },
  { gate: 'Juice & Audio', criteria: 'Camera trauma, hitstop, particle bursts, and WebAudio SFX wired' },
  { gate: 'Release Candidate', criteria: 'Versioned save system, edge-case audit, and README architecture map' }
];
\`\`\`

## Optimization & Edge-Case Notes
- **Architecture Defense:** Require teams to export their CXRPOS knowledge graph via \`MASTER_CONTEXT.md\` as their final technical design document.

## Connected Systems
- [[CS & Game-Dev Assignment Factory]]
- [[Camera Trauma, Hitstop & Juice Engineering]]
- [[Procedural WebAudio API Synthesizer]]`
    },

    {
      id: 'node_edu_ai_prompting',
      title: 'Claude & Gemini Prompt Engineering for CS Teachers',
      parentId: 'node_edu_gas_template',
      depth: 3,
      angle: Math.PI,
      radius: 470,
      archetype: 'AI',
      status: 'Verified',
      engine: '',
      tags: ['claude', 'gemini', 'prompt-engineering', 'educator'],
      content: `## Architecture & Engineering Breakdown
**Claude & Gemini Prompt Engineering for CS Teachers** provides structured prompt blueprints for turning any node in CXRPOS into differentiated student labs, Socratic debugging hints (that guide students without handing over full solutions), and automated edge-case unit tests.

Use the top-bar **Copy for Claude / Gemini** button or the 4 one-click educator buttons inside the **AI Co-Designer** drawer to feed exact branch architecture directly into your model.

## Runnable Starter Code Snippet
\`\`\`text
Role: Senior CS & Game Systems Educator.
Context: [Paste CXRPOS Branch Export]
Task: Create a 60-minute student coding lab based on the specification above.
Constraints:
1. Output 100% runnable single-file starter code with 4 numbered // TODO: markers.
2. Do NOT solve the TODOs; leave clear input/output contracts above each marker.
3. Include a 100-point grading rubric table and 5 edge-case test inputs.
\`\`\`

## Optimization & Edge-Case Notes
- **Socratic Hint Mode:** Instruct Claude or Gemini to respond to student code pastes with at most two targeted questions pointing to the faulty invariant rather than rewriting the function.

## Connected Systems
- [[CS & Game-Dev Assignment Factory]]
- [[Automated Edge-Case & Rubric Grading Checklist]]`
    },

    {
      id: 'node_edu_rubric_checklist',
      title: 'Automated Edge-Case & Rubric Grading Checklist',
      parentId: 'node_edu_ai_prompting',
      depth: 4,
      angle: Math.PI - 0.06,
      radius: 595,
      archetype: 'TASK',
      status: 'Verified',
      engine: '',
      tags: ['rubric', 'grading', 'edge-cases', 'qa'],
      content: `## Architecture & Engineering Breakdown
**Automated Edge-Case & Rubric Grading Checklist** standardizes evaluation across HTML5, C++, and Google Apps Script submissions so grading is objective, fast, and focused on engineering robustness:
1. **Frame-Rate Independence (20 pts):** Does movement behave identically when \`dt\` varies between \`0.008s\` and \`0.05s\`?
2. **Boundary & Null Safety (25 pts):** Are screen edges, division-by-zero vectors, and empty inputs handled gracefully?
3. **Architectural Separation (25 pts):** Is simulation state cleanly separated from rendering and DOM manipulation?
4. **Security & Persistence (15 pts):** Are user strings escaped and save schemas validated?
5. **Code Clarity & Documentation (15 pts):** Are magic numbers extracted into named constants?

## Runnable Starter Code Snippet
\`\`\`javascript
function evaluateSubmissionMetrics({ fpsVariancePct, unhandledExceptions, escapedDom, separatedLoop }) {
  let score = 100;
  if (fpsVariancePct > 5) score -= 20;
  if (unhandledExceptions > 0) score -= 25;
  if (!escapedDom) score -= 15;
  if (!separatedLoop) score -= 25;
  return Math.max(0, score);
}
\`\`\`

## Optimization & Edge-Case Notes
- **Test Frame-Spike Resilience:** Always test student browser games by throttling CPU 4x in Chrome DevTools Performance tab to verify delta-time clamping.

## Connected Systems
- [[CS & Game-Dev Assignment Factory]]
- [[Claude & Gemini Prompt Engineering for CS Teachers]]
- [[Google Apps Script (Code.gs + HtmlService) Lab Template]]`
    }
  ];

  const nodes = rawDefs.map((def) => {
    const x = def.depth === 0 ? 0 : Math.round(Math.cos(def.angle) * def.radius);
    const y = def.depth === 0 ? 0 : Math.round(Math.sin(def.angle) * def.radius);
    return {
      id: def.id,
      title: def.title,
      parentId: def.parentId,
      depth: def.depth,
      x,
      y,
      pinned: false,
      archetype: def.archetype,
      status: def.status,
      engine: def.engine || '',
      tags: Array.isArray(def.tags) ? [...def.tags] : [],
      content: def.content,
      updatedAt: now
    };
  });

  return {
    version: 'v1.0.3',
    nodes,
    settings: structuredClone(DEFAULT_SETTINGS)
  };
}

export class GraphStore {
  constructor() {
    this.nodeMap = new Map();
    this.titleMap = new Map();
    this.links = [];
    this.undoStack = [];
    this.redoStack = [];
    this.maxHistory = 40;

    this.vault = this.loadFromStorage();
    this.rebuildIndexes();
  }

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(VAULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.nodes) && parsed.nodes.length > 0) {
          const mergedSettings = {
            ai: { ...DEFAULT_SETTINGS.ai, ...(parsed.settings?.ai || {}) },
            optics: { ...DEFAULT_SETTINGS.optics, ...(parsed.settings?.optics || {}) }
          };
          const cleanNodes = parsed.nodes.map((n, idx) => ({
            id: String(n.id || makeId('node_' + idx)),
            title: String(n.title || 'Untitled System'),
            parentId: n.parentId || null,
            depth: typeof n.depth === 'number' ? n.depth : idx === 0 ? 0 : 1,
            x: Number.isFinite(n.x) ? n.x : 0,
            y: Number.isFinite(n.y) ? n.y : 0,
            pinned: Boolean(n.pinned),
            archetype: ARCHETYPES.includes(n.archetype) ? n.archetype : 'SYS',
            status: STATUS_OPTIONS.includes(n.status) ? n.status : 'Planned',
            engine: typeof n.engine === 'string' ? n.engine : '',
            tags: Array.isArray(n.tags) ? n.tags.map(String) : [],
            content: typeof n.content === 'string' ? n.content : '',
            updatedAt: n.updatedAt || new Date().toISOString()
          }));
          return {
            version: 'v1.0.3',
            nodes: cleanNodes,
            settings: mergedSettings
          };
        }
      }
    } catch {
      // Fallback to 54-node blueprint on corrupt storage
    }
    const fresh = buildBlueprintNodes();
    this.persistRaw(fresh);
    return fresh;
  }

  persistRaw(vaultObj) {
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vaultObj));
    } catch {
      // Ignore storage quota errors in restricted private windows
    }
  }

  saveToStorage() {
    this.vault.version = 'v1.0.3';
    this.persistRaw(this.vault);
  }

  pushHistory() {
    const snapshot = JSON.stringify({
      nodes: this.vault.nodes,
      settings: this.vault.settings
    });
    if (this.undoStack.length > 0 && this.undoStack[this.undoStack.length - 1] === snapshot) {
      return;
    }
    this.undoStack.push(snapshot);
    if (this.undoStack.length > this.maxHistory) {
      this.undoStack.shift();
    }
    this.redoStack.length = 0;
  }

  canUndo() {
    return this.undoStack.length > 0;
  }

  canRedo() {
    return this.redoStack.length > 0;
  }

  undo() {
    if (!this.canUndo()) return false;
    const currentSnapshot = JSON.stringify({
      nodes: this.vault.nodes,
      settings: this.vault.settings
    });
    this.redoStack.push(currentSnapshot);
    const prev = JSON.parse(this.undoStack.pop());
    this.vault.nodes = prev.nodes;
    this.vault.settings = prev.settings;
    this.rebuildIndexes();
    this.saveToStorage();
    return true;
  }

  redo() {
    if (!this.canRedo()) return false;
    const currentSnapshot = JSON.stringify({
      nodes: this.vault.nodes,
      settings: this.vault.settings
    });
    this.undoStack.push(currentSnapshot);
    const next = JSON.parse(this.redoStack.pop());
    this.vault.nodes = next.nodes;
    this.vault.settings = next.settings;
    this.rebuildIndexes();
    this.saveToStorage();
    return true;
  }

  extractWikiLinks(markdownText) {
    if (!markdownText) return [];
    const results = [];
    const seen = new Set();
    const regex = /\[\[([^\[\]\r\n]+)\]\]/g;
    let match;
    while ((match = regex.exec(markdownText)) !== null) {
      const label = match[1].split('|')[0].trim();
      const key = label.toLowerCase();
      if (label && !seen.has(key)) {
        seen.add(key);
        results.push(label);
      }
    }
    return results;
  }

  rebuildIndexes() {
    this.nodeMap.clear();
    this.titleMap.clear();
    this.links = [];

    this.vault.nodes.forEach((node) => {
      this.nodeMap.set(node.id, node);
      this.titleMap.set(node.title.trim().toLowerCase(), node);
    });

    const edgeKeys = new Set();

    // 1. Primary Dendritic Parent -> Child Trunk Links
    this.vault.nodes.forEach((node) => {
      if (node.parentId && this.nodeMap.has(node.parentId) && node.parentId !== node.id) {
        const pairKey = [node.parentId, node.id].sort().join('::');
        if (!edgeKeys.has(pairKey)) {
          edgeKeys.add(pairKey);
          this.links.push({
            id: 'link_' + node.parentId + '_' + node.id,
            source: node.parentId,
            target: node.id,
            isPrimary: true
          });
        }
      }
    });

    // 2. Bidirectional [[WikiLink]] Synapses
    this.vault.nodes.forEach((node) => {
      const targets = this.extractWikiLinks(node.content);
      targets.forEach((targetTitle) => {
        const targetNode = this.titleMap.get(targetTitle.toLowerCase());
        if (targetNode && targetNode.id !== node.id) {
          const pairKey = [node.id, targetNode.id].sort().join('::');
          if (!edgeKeys.has(pairKey)) {
            edgeKeys.add(pairKey);
            this.links.push({
              id: 'syn_' + node.id + '_' + targetNode.id,
              source: node.id,
              target: targetNode.id,
              isPrimary: false
            });
          }
        }
      });
    });
  }

  getNodeById(id) {
    return this.nodeMap.get(id) || null;
  }

  getNodeByTitle(title) {
    if (!title) return null;
    return this.titleMap.get(String(title).trim().toLowerCase()) || null;
  }

  getNeighbors(nodeId) {
    const outgoing = [];
    const incoming = [];
    const outgoingIds = new Set();
    const incomingIds = new Set();

    const node = this.nodeMap.get(nodeId);
    if (!node) return { outgoing, incoming, all: [] };

    // Outgoing: explicit [[WikiLinks]] + direct children
    this.extractWikiLinks(node.content).forEach((title) => {
      const target = this.getNodeByTitle(title);
      if (target && target.id !== nodeId && !outgoingIds.has(target.id)) {
        outgoingIds.add(target.id);
        outgoing.push(target);
      }
    });

    this.vault.nodes.forEach((candidate) => {
      if (candidate.parentId === nodeId && !outgoingIds.has(candidate.id)) {
        outgoingIds.add(candidate.id);
        outgoing.push(candidate);
      }
    });

    // Incoming: parent + any node whose content links to this node
    if (node.parentId && this.nodeMap.has(node.parentId)) {
      incomingIds.add(node.parentId);
      incoming.push(this.nodeMap.get(node.parentId));
    }

    const myKey = node.title.trim().toLowerCase();
    this.vault.nodes.forEach((other) => {
      if (other.id === nodeId) return;
      const refs = this.extractWikiLinks(other.content).map((t) => t.toLowerCase());
      if (refs.includes(myKey) && !incomingIds.has(other.id)) {
        incomingIds.add(other.id);
        incoming.push(other);
      }
    });

    const allMap = new Map();
    [...outgoing, ...incoming].forEach((n) => allMap.set(n.id, n));
    return { outgoing, incoming, all: Array.from(allMap.values()) };
  }

  getConnectedSubgraph(startNodeId, maxHops = 2) {
    const start = this.nodeMap.get(startNodeId) || this.vault.nodes[0];
    if (!start) return [];

    const visited = new Set([start.id]);
    const queue = [{ id: start.id, hop: 0 }];
    const result = [start];

    while (queue.length > 0) {
      const { id, hop } = queue.shift();
      if (hop >= maxHops) continue;
      const { all } = this.getNeighbors(id);
      for (const nb of all) {
        if (!visited.has(nb.id)) {
          visited.add(nb.id);
          result.push(nb);
          queue.push({ id: nb.id, hop: hop + 1 });
        }
      }
    }
    return result;
  }

  createNode({
    title,
    parentId = null,
    archetype = 'SYS',
    status = 'Planned',
    engine = '',
    tags = [],
    content = '',
    x = null,
    y = null,
    pinned = false
  } = {}) {
    const cleanTitle = String(title || 'New System Node').trim();
    const existing = this.getNodeByTitle(cleanTitle);
    if (existing) return existing;

    const root = this.getNodeByTitle('Cxrpos Core') || this.vault.nodes[0] || null;
    const parent = (parentId && this.nodeMap.get(parentId)) || root;
    const depth = parent ? Math.min(4, (parent.depth || 0) + 1) : 0;

    let spawnX = x;
    let spawnY = y;
    if (!Number.isFinite(spawnX) || !Number.isFinite(spawnY)) {
      if (parent) {
        const baseAngle =
          (parent.depth || 0) === 0
            ? Math.random() * Math.PI * 2
            : Math.atan2(parent.y, parent.x) + (Math.random() - 0.5) * 0.45;
        const stepDist = depth === 1 ? 175 : 128;
        spawnX = Math.round(parent.x + Math.cos(baseAngle) * stepDist);
        spawnY = Math.round(parent.y + Math.sin(baseAngle) * stepDist);
      } else {
        spawnX = 0;
        spawnY = 0;
      }
    }

    const defaultBody =
      content ||
      [
        '## Architecture & Engineering Breakdown',
        'Connected subsystem extending [[' + (parent ? parent.title : 'Cxrpos Core') + ']]. Document core invariants, data structures, and runtime frame budgets here.',
        '',
        '## Runnable Starter Code Snippet',
        '```javascript',
        '// Starter implementation scaffold',
        'export function stepSystem(dt, state) {',
        '  return state;',
        '}',
        '```',
        '',
        '## Optimization & Edge-Case Notes',
        '- Keep hot-loop allocations at zero.',
        '',
        '## Connected Systems',
        '- [[' + (parent ? parent.title : 'Cxrpos Core') + ']]'
      ].join('\n');

    const newNode = {
      id: makeId('node'),
      title: cleanTitle,
      parentId: parent ? parent.id : null,
      depth,
      x: spawnX,
      y: spawnY,
      pinned: Boolean(pinned),
      archetype: ARCHETYPES.includes(archetype) ? archetype : 'SYS',
      status: STATUS_OPTIONS.includes(status) ? status : 'Planned',
      engine: String(engine || ''),
      tags: Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : [],
      content: defaultBody,
      updatedAt: new Date().toISOString()
    };

    this.vault.nodes.push(newNode);
    this.rebuildIndexes();
    this.saveToStorage();
    return newNode;
  }

  updateNode(nodeId, patch, { recordHistory = true, autoCreateWikiLinks = true } = {}) {
    const node = this.nodeMap.get(nodeId);
    if (!node) return null;

    if (recordHistory) {
      this.pushHistory();
    }

    const oldTitle = node.title;
    if (typeof patch.title === 'string' && patch.title.trim()) {
      node.title = patch.title.trim();
    }
    if (patch.archetype && ARCHETYPES.includes(patch.archetype)) {
      node.archetype = patch.archetype;
    }
    if (patch.status && STATUS_OPTIONS.includes(patch.status)) {
      node.status = patch.status;
    }
    if (typeof patch.engine === 'string') {
      node.engine = patch.engine;
    }
    if (Array.isArray(patch.tags)) {
      node.tags = patch.tags.map((t) => String(t).trim()).filter(Boolean);
    }
    if (typeof patch.content === 'string') {
      node.content = patch.content;
    }
    if (typeof patch.pinned === 'boolean') {
      node.pinned = patch.pinned;
    }
    if (Number.isFinite(patch.x)) node.x = patch.x;
    if (Number.isFinite(patch.y)) node.y = patch.y;
    node.updatedAt = new Date().toISOString();

    // Update inbound [[Old Title]] references across graph if renamed
    if (oldTitle !== node.title) {
      const escapedOld = oldTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const renameRegex = new RegExp('\\[\\[' + escapedOld + '\\]\\]', 'gi');
      this.vault.nodes.forEach((other) => {
        if (other.id !== node.id && renameRegex.test(other.content)) {
          other.content = other.content.replace(renameRegex, '[[' + node.title + ']]');
        }
      });
    }

    // Bidirectional [[WikiLink]] Auto-Spawning for brand-new bracketed references
    if (autoCreateWikiLinks && typeof patch.content === 'string') {
      const referencedTitles = this.extractWikiLinks(patch.content);
      referencedTitles.forEach((refTitle) => {
        if (!this.getNodeByTitle(refTitle)) {
          this.createNode({
            title: refTitle,
            parentId: node.id,
            archetype: node.archetype,
            status: 'Planned',
            engine: node.engine,
            tags: ['auto-spawned'],
            content:
              '## Architecture & Engineering Breakdown\nAuto-spawned subsystem referenced from [[' +
              node.title +
              ']].\n\n## Connected Systems\n- [[' +
              node.title +
              ']]'
          });
        }
      });
    }

    this.rebuildIndexes();
    this.saveToStorage();
    return node;
  }

  togglePinNode(nodeId) {
    const node = this.nodeMap.get(nodeId);
    if (!node) return false;
    this.pushHistory();
    node.pinned = !node.pinned;
    node.updatedAt = new Date().toISOString();
    this.saveToStorage();
    return node.pinned;
  }

  deleteNode(nodeId) {
    if (this.vault.nodes.length <= 1) return false;
    const target = this.nodeMap.get(nodeId);
    if (!target) return false;

    this.pushHistory();
    const fallbackParentId = target.parentId || this.vault.nodes[0].id;

    this.vault.nodes.forEach((n) => {
      if (n.parentId === nodeId) {
        n.parentId = fallbackParentId === n.id ? null : fallbackParentId;
      }
    });

    this.vault.nodes = this.vault.nodes.filter((n) => n.id !== nodeId);
    this.rebuildIndexes();
    this.saveToStorage();
    return true;
  }

  linkNodes(sourceTitleOrId, targetTitleOrId) {
    const src = this.getNodeById(sourceTitleOrId) || this.getNodeByTitle(sourceTitleOrId);
    const dst = this.getNodeById(targetTitleOrId) || this.getNodeByTitle(targetTitleOrId);
    if (!src || !dst || src.id === dst.id) return false;

    const existing = this.extractWikiLinks(src.content).map((t) => t.toLowerCase());
    if (!existing.includes(dst.title.toLowerCase())) {
      src.content = (src.content || '').trim() + '\n- [[' + dst.title + ']]';
      src.updatedAt = new Date().toISOString();
      this.rebuildIndexes();
      this.saveToStorage();
    }
    return true;
  }

  applyAiActions(actions, fallbackParentId = null) {
    const summary = { created: [], updated: [], linked: [] };
    if (!Array.isArray(actions) || actions.length === 0) return summary;

    this.pushHistory();

    actions.forEach((act) => {
      if (!act || typeof act !== 'object') return;
      const type = String(act.type || '').toLowerCase();

      if (type === 'create_note' && act.title) {
        const parent =
          (act.parentTitle && this.getNodeByTitle(act.parentTitle)) ||
          (fallbackParentId && this.getNodeById(fallbackParentId)) ||
          this.vault.nodes[0];

        const created = this.createNode({
          title: act.title,
          parentId: parent ? parent.id : null,
          archetype: act.archetype || 'CODE',
          status: act.status || 'In Progress',
          engine: act.engine || (parent ? parent.engine : ''),
          tags: Array.isArray(act.tags) ? act.tags : ['ai-generated'],
          content: act.content || ''
        });
        if (parent) {
          this.linkNodes(parent.id, created.id);
        }
        summary.created.push(created);
      } else if (type === 'append_note' && act.targetTitle && act.appendContent) {
        const target = this.getNodeByTitle(act.targetTitle);
        if (target) {
          target.content = (target.content || '').trim() + '\n\n' + String(act.appendContent).trim();
          target.updatedAt = new Date().toISOString();
          summary.updated.push(target);
        }
      } else if (type === 'link_notes' && act.sourceTitle && act.targetTitle) {
        if (this.linkNodes(act.sourceTitle, act.targetTitle)) {
          summary.linked.push(act.sourceTitle + ' -> ' + act.targetTitle);
        }
      }
    });

    this.rebuildIndexes();
    this.saveToStorage();
    return summary;
  }

  updateSettings(partial) {
    if (!partial) return;
    if (partial.ai) {
      this.vault.settings.ai = { ...this.vault.settings.ai, ...partial.ai };
    }
    if (partial.optics) {
      this.vault.settings.optics = { ...this.vault.settings.optics, ...partial.optics };
    }
    this.saveToStorage();
  }

  exportVaultJson() {
    return JSON.stringify(
      {
        app: 'CXRPOS',
        version: 'v1.0.3',
        exportedAt: new Date().toISOString(),
        nodes: this.vault.nodes,
        settings: {
          optics: this.vault.settings.optics
        }
      },
      null,
      2
    );
  }

  importVaultJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
      throw new Error('Invalid CXRPOS vault JSON: missing nodes array.');
    }

    this.pushHistory();
    this.vault.nodes = parsed.nodes.map((n, idx) => ({
      id: String(n.id || makeId('imp_' + idx)),
      title: String(n.title || 'Imported Node ' + (idx + 1)),
      parentId: n.parentId || null,
      depth: typeof n.depth === 'number' ? n.depth : idx === 0 ? 0 : 1,
      x: Number.isFinite(n.x) ? n.x : 0,
      y: Number.isFinite(n.y) ? n.y : 0,
      pinned: Boolean(n.pinned),
      archetype: ARCHETYPES.includes(n.archetype) ? n.archetype : 'SYS',
      status: STATUS_OPTIONS.includes(n.status) ? n.status : 'Planned',
      engine: typeof n.engine === 'string' ? n.engine : '',
      tags: Array.isArray(n.tags) ? n.tags.map(String) : [],
      content: typeof n.content === 'string' ? n.content : '',
      updatedAt: n.updatedAt || new Date().toISOString()
    }));

    if (parsed.settings?.optics) {
      this.vault.settings.optics = {
        ...this.vault.settings.optics,
        ...parsed.settings.optics
      };
    }

    this.rebuildIndexes();
    this.saveToStorage();
    return this.vault.nodes.length;
  }

  resetToBlueprint() {
    this.pushHistory();
    const preservedAi = structuredClone(this.vault.settings.ai);
    const fresh = buildBlueprintNodes();
    fresh.settings.ai = preservedAi;
    this.vault = fresh;
    this.rebuildIndexes();
    this.saveToStorage();
  }

  wipeToRoot() {
    this.pushHistory();
    const root = buildBlueprintNodes().nodes[0];
    this.vault.nodes = [root];
    this.rebuildIndexes();
    this.saveToStorage();
  }

  compileMasterContext({ scope = 'full', focusNodeId = null } = {}) {
    const selectedNodes =
      scope === 'branch' && focusNodeId
        ? this.getConnectedSubgraph(focusNodeId, 2)
        : this.vault.nodes;

    const lines = [
      '# MASTER_CONTEXT.md — CXRPOS Spatial Architecture & CS Educator Vault',
      '- **Engine Version:** v1.0.3',
      '- **Export Scope:** ' + (scope === 'branch' ? 'Active Branch Subgraph' : 'Full Knowledge Graph'),
      '- **Included Systems:** ' + selectedNodes.length + ' nodes / ' + this.links.length + ' total graph synapses',
      '',
      '## System Topology Index'
    ];

    selectedNodes.forEach((n) => {
      const deps = this.extractWikiLinks(n.content);
      lines.push(
        '- **[[' + n.title + ']]** (`' + n.archetype + '` | ' + n.status +
        (n.engine ? ' | ' + n.engine : '') + ')' +
        (deps.length > 0 ? ' -> Links: ' + deps.map((d) => '[[' + d + ']]').join(', ') : '')
      );
    });

    lines.push('', '---', '');

    selectedNodes.forEach((n) => {
      lines.push('## [[' + n.title + ']]');
      lines.push(
        '**Archetype:** `' + n.archetype + '` | **Status:** `' + n.status + '`' +
        (n.tags && n.tags.length > 0 ? ' | **Tags:** ' + n.tags.join(', ') : '')
      );
      lines.push('');
      lines.push((n.content || '').trim());
      lines.push('', '---', '');
    });

    const markdown = lines.join('\n');
    const estimatedTokens = Math.ceil(markdown.length / 4);
    return { markdown, estimatedTokens, nodeCount: selectedNodes.length };
  }
}
