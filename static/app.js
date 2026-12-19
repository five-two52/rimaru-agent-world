(function () {
      // ==========================================
      // 1. STATE & CONFIGURATION
      // ==========================================
      const SKILL_POOL = [
        { name: 'Cartography', topic: 'Cartography', fact: 'Geodesic projection reduces distortion across expanding terrain.' },
        { name: 'Architecture', topic: 'Skyscraper', fact: 'Load-bearing diagrid cores enable taller multi-storey towers.' },
        { name: 'Hydrology', topic: 'River_delta', fact: 'Meandering rivers deposit fertile sediment along outer bends.' },
        { name: 'Botany', topic: 'Forest_ecology', fact: 'Canopy stratification boosts biodiversity in new biomes.' },
        { name: 'Robotics', topic: 'Humanoid_robot', fact: 'Bipedal inverse kinematics stabilize walking over uneven ground.' },
        { name: 'Mesh Networking', topic: 'Mesh_networking', fact: 'Decentralized nodes route packets without central bottlenecks.' },
        { name: 'Linguistics', topic: 'Natural_language_processing', fact: 'Contextual embeddings help agents parse replies rapidly.' },
        { name: 'Astrophysics', topic: 'Atmospheric_scattering', fact: 'Rayleigh scattering paints daylight skies blue and sunsets amber.' },
        { name: 'Civil Engineering', topic: 'Arch_bridge', fact: 'Compression arches carry road traffic cleanly across rivers.' },
        { name: 'AI Planning', topic: 'Multi-agent_system', fact: 'Autonomous agents coordinate exploration via shared state.' }
      ];

      const AGENT_NAMES = [
        'Aether', 'Vega', 'Kael', 'Nova', 'Orion', 'Lyra', 'Zeph', 'Solis',
        'Echo', 'Nyx', 'Atlas', 'Iris', 'Pulse', 'Sora', 'Draco', 'Lumen',
        'Cyrus', 'Talia', 'Riven', 'Quill'
      ];

      const ROLES = [
        { name: 'Scout', speedMult: 1.35, learnMult: 1.0, buildMult: 0.85, badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' },
        { name: 'Builder', speedMult: 0.95, learnMult: 0.85, buildMult: 1.8, badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
        { name: 'Scholar', speedMult: 1.0, learnMult: 2.0, buildMult: 0.9, badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' }
      ];

      const PERSONALITIES = [
        'Curious Explorer', 'Master Builder', 'Network Scholar',
        'River Cartographer', 'Social Connector', 'Sky Watcher'
      ];

      const COLORS = [
        0x38bdf8, 0xa855f7, 0x34d399, 0xfbbf24,
        0xf472b6, 0xfb7185, 0x60a5fa, 0x2dd4bf
      ];

      const JOBS = {
        Scout: { title: 'Field Cartographer', kind: 'survey', verb: 'Surveying', badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
        Builder: { title: 'Software Engineer', kind: 'code', verb: 'Coding', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
        Scholar: { title: 'Research Scientist', kind: 'research', verb: 'Researching', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' }
      };

      const RESEARCH_TOPICS = [
        { name: 'Photosynthesis', fact: 'Chlorophyll converts sunlight, water and CO2 into glucose and oxygen.' },
        { name: 'Neural Networks', fact: 'Layered weights adjusted by backpropagation approximate complex functions.' },
        { name: 'Renewable Grids', fact: 'Paired storage smooths solar and wind output across demand peaks.' },
        { name: 'River Ecology', fact: 'Riparian buffers filter runoff and stabilize riverbanks.' },
        { name: 'Urban Planning', fact: 'Mixed-use blocks shorten trips and strengthen local economies.' },
        { name: 'Robotics', fact: 'Closed-loop control corrects drift using continuous sensor feedback.' },
        { name: 'Cryptography', fact: 'Public-key exchange lets strangers agree on a shared secret.' },
        { name: 'Astronomy', fact: 'Spectroscopy reveals a star\'s composition from its light.' },
        { name: 'Materials Science', fact: 'Lattice defects can make alloys stronger yet lighter.' },
        { name: 'Climate Science', fact: 'Oceans absorb most excess heat trapped by greenhouse gases.' },
        { name: 'Linguistics', fact: 'Grammar patterns recur across unrelated language families.' },
        { name: 'Bridge Engineering', fact: 'Arches turn vertical loads into compression along their curve.' }
      ];

      const CODE_PROJECTS = [
        { name: 'PathFinder', feature: 'faster A* route planning' },
        { name: 'MeshChat', feature: 'peer-to-peer agent messaging' },
        { name: 'BridgeSense', feature: 'river-crossing safety checks' },
        { name: 'TowerOS', feature: 'storey energy scheduling' },
        { name: 'SkySync', feature: 'weather-aware planning' },
        { name: 'MindNet', feature: 'shared memory indexing' },
        { name: 'Rimaru UI', feature: 'dashboard telemetry widgets' },
        { name: 'DroneSwarm', feature: 'survey drone coordination' },
        { name: 'BuildBot', feature: 'storey construction automation' },
        { name: 'CrowdSim', feature: 'predictive collision avoidance' }
      ];

      function createRoomId() {
        const urlRoom = new URLSearchParams(window.location.search).get('room');
        if (urlRoom && /^[a-zA-Z0-9_-]{3,40}$/.test(urlRoom)) return urlRoom;
        const randomRoom = 'world-' + Math.random().toString(36).slice(2, 8);
        const url = new URL(window.location.href);
        url.searchParams.set('room', randomRoom);
        window.history.replaceState({}, '', url);
        return randomRoom;
      }

      function createUserId() {
        const existing = localStorage.getItem('rimaru_user_id');
        if (existing && /^[a-zA-Z0-9_-]{4,40}$/.test(existing)) return existing;
        const id = 'user-' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem('rimaru_user_id', id);
        return id;
      }

      const state = {
        roomId: createRoomId(),
        userId: createUserId(),
        multiplayerEnabled: false,
        remoteGhosts: new Map(),
        presenceTimer: null,
        running: true,
        simSpeed: 1,
        soundEnabled: false,
        labelsEnabled: true,
        worldRadius: 75,
        maxRadius: 340,
        expansionRate: 1.5,
        thoughtDuration: 1.5,
        agentSpeedMult: 1.2,
        totalDistance: 0,
        totalChats: 0,
        keysPressed: {},
        skyTime: 30,
        filter: 'all',
        followedAgentId: null,
        navDebug: false,
        manualCam: false,
        povMode: false,
        panelOpen: true,
        lastFeatureRadius: 75,
        nextAgentIndex: 0,
        notepad: [],
        agents: [],
        buildings: [],
        artifacts: { research: [], code: [], pendingReview: [] },
        workStats: { tasks: 0, greetings: 0 },
        mesh: { nodes: [], nextNodeId: 1 },
        greetCooldowns: new Map(),
        nextArtifactId: 1,
        workPanelVisible: false,
        multiplayerSocket: null,
        roomUsers: [],
        roomRealtime: null,
        roomSaveToken: null,
        roomSaveMeta: null,
        roomSaveConflict: false,
        remoteAgentStates: new Map(),
        pollLive: false,
        pollTimer: null,
        pollSeenChat: new Set(),
        team: {
          threads: new Map(),
          feed: [],
          seen: new Set(),
          timer: 0,
          lastAgentAction: 0,
          coordBlockedUntil: 0,
          tasks: new Map(),
          lastCoordProgressAt: 0
        },
        pollInFlight: false,
        lastPresencePublish: 0,
        missionMarkers: new Map(),
        roads: [],
        roadNodes: [{ x: 0, z: 0 }],
        trees: [],
        obstacles: [{ x: 0, z: 0, r: 7.4, type: 'Rimaru' }],
        riverSegments: [],
        bridges: [],
        clouds: [],
        beams: [],
        particles: [],
        drones: [],
        rimaruRings: [],
        skyCycle: false,
        weather: 'clear',
        megaLandmarks: [],
        rovers: [],
        roadPaths: [],
        motes: [],
        thoughtBubbles: new Map(),
        buildingLabels: new Map()
      };

      // ==========================================
      // 2. WEB AUDIO SYNTH (OPTIONAL CHIMES)
      // ==========================================
      let audioCtx = null;
      function playChime(freq = 520, duration = 0.08, type = 'sine') {
        if (!state.soundEnabled) return;
        try {
          if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + duration);
        } catch (_) {}
      }

      // ==========================================
      // 3. DOM REFERENCES & TOAST / NOTEPAD
      // ==========================================
      const container = document.getElementById('canvas-container');
      const thoughtLayer = document.getElementById('thought-layer');
      const notepadEl = document.getElementById('notepad-entries');
      const agentsListEl = document.getElementById('agents-list');
      const sidePanel = document.getElementById('side-panel');
      const toastEl = document.getElementById('toast');
      const minimapCanvas = document.getElementById('minimap');
      const minimapCtx = minimapCanvas.getContext('2d');

      let toastTimer = null;
      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.style.opacity = '1';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toastEl.style.opacity = '0'; }, 2400);
      }

      function formatTime() {
        return new Date().toTimeString().slice(0, 8);
      }

      function addNote(category, text) {
        const entry = { time: formatTime(), category, text };
        state.notepad.push(entry);
        if (state.notepad.length > 350) state.notepad.shift();
        if (state.filter === 'all' || state.filter === category) {
          appendNoteDOM(entry);
        }
      }

      function appendNoteDOM(entry) {
        const badgeColors = {
          move: 'text-purple-300 border-purple-500/30 bg-purple-500/10',
          chat: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10',
          skill: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10',
          work: 'text-amber-300 border-amber-500/30 bg-amber-500/10',
          world: 'text-amber-300 border-amber-500/30 bg-amber-500/10'
        };
        const div = document.createElement('div');
        div.className = 'p-1.5 rounded-lg bg-slate-900/75 border border-slate-800/80 leading-snug';
        div.innerHTML = `<span class="text-slate-500">[${entry.time}]</span> <span class="px-1 py-0.5 rounded text-[9px] uppercase border ${badgeColors[entry.category] || 'text-slate-300'}">${entry.category}</span> <span class="text-slate-200">${escapeHtml(entry.text)}</span>`;
        notepadEl.appendChild(div);
        while (notepadEl.children.length > 180) notepadEl.removeChild(notepadEl.firstChild);
        notepadEl.scrollTop = notepadEl.scrollHeight;
      }

      function renderNotepad() {
        notepadEl.innerHTML = '';
        const items = state.notepad.filter(n => state.filter === 'all' || n.category === state.filter);
        items.slice(-180).forEach(appendNoteDOM);
      }

      function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, s => ({
          '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[s]));
      }

      // ==========================================
      // 4. THREE.JS SCENE SETUP
      // ==========================================
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x16243d, 0.0032);

      const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.5, 1300);
      camera.position.set(62, 48, 72);

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      } catch (_) {
        document.getElementById('loading-screen')?.remove();
        const fallback = document.getElementById('webgl-fallback');
        if (fallback) {
          fallback.classList.remove('hidden');
          fallback.classList.add('flex');
        }
        throw new Error('WebGL is unavailable');
      }
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);

      const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.88);
      scene.add(hemiLight);

      const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.18);
      dirLight.position.set(80, 125, 65);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 2048;
      dirLight.shadow.mapSize.height = 2048;
      dirLight.shadow.camera.near = 10;
      dirLight.shadow.camera.far = 380;
      const d = 150;
      dirLight.shadow.camera.left = -d;
      dirLight.shadow.camera.right = d;
      dirLight.shadow.camera.top = d;
      dirLight.shadow.camera.bottom = -d;
      scene.add(dirLight);

      // Sky Dome
      const skyGeo = new THREE.SphereGeometry(560, 32, 20);
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color(0x0f172a) },
          horizonColor: { value: new THREE.Color(0x38bdf8) },
          bottomColor: { value: new THREE.Color(0x1e293b) }
        },
        vertexShader: `
          varying vec3 vWorldPosition;
          void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPosition = worldPosition.xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 horizonColor;
          uniform vec3 bottomColor;
          varying vec3 vWorldPosition;
          void main() {
            float h = normalize(vWorldPosition).y;
            vec3 col = mix(horizonColor, topColor, max(pow(max(h, 0.0), 0.55), 0.0));
            if (h < 0.0) col = mix(horizonColor, bottomColor, min(-h * 3.0, 1.0));
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      scene.add(new THREE.Mesh(skyGeo, skyMat));

      // 3D Starfield for Sunset/Night
      const starGeo = new THREE.BufferGeometry();
      const starVerts = [];
      for (let i = 0; i < 450; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.48;
        const r = 460;
        starVerts.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
      }
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
      const starMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 1.8, transparent: true, opacity: 0.1 });
      scene.add(new THREE.Points(starGeo, starMat));

      // Celestial Sun/Moon Orb
      const celestialOrb = new THREE.Mesh(
        new THREE.SphereGeometry(11, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      scene.add(celestialOrb);

      function updateSkyColors(val) {
        const t = val / 100;
        const lbl = document.getElementById('lbl-sky-time');
        const ang = t * Math.PI;
        if (typeof celestialOrb !== 'undefined') {
          celestialOrb.position.set(Math.cos(ang) * 260, 75 + Math.sin(ang) * 160, -180);
          celestialOrb.material.color.setHex(t < 0.75 ? 0xfef08a : 0xe2e8f0);
          starMat.opacity = t >= 0.75 ? 0.85 : (t >= 0.45 ? 0.45 : 0.08);
        }
        if (t < 0.45) {
          skyMat.uniforms.topColor.value.setHex(0x1d4ed8);
          skyMat.uniforms.horizonColor.value.setHex(0x7dd3fc);
          scene.fog.color.setHex(0x60a5fa);
          scene.fog.density = 0.002;
          dirLight.intensity = 1.25;
          dirLight.color.setHex(0xfffbeb);
          lbl.textContent = 'Bright Day';
        } else if (t < 0.75) {
          skyMat.uniforms.topColor.value.setHex(0x312e81);
          skyMat.uniforms.horizonColor.value.setHex(0xfb923c);
          scene.fog.color.setHex(0x475569);
          scene.fog.density = 0.0026;
          dirLight.intensity = 0.95;
          dirLight.color.setHex(0xfdba74);
          lbl.textContent = 'Sunset';
        } else {
          skyMat.uniforms.topColor.value.setHex(0x020617);
          skyMat.uniforms.horizonColor.value.setHex(0x1e293b);
          scene.fog.color.setHex(0x0f172a);
          scene.fog.density = 0.0032;
          dirLight.intensity = 0.55;
          dirLight.color.setHex(0x93c5fd);
          lbl.textContent = 'Cyber Night';
        }
      }
      updateSkyColors(state.skyTime);

      // Procedural terrain texture: soft grass patches, worn soil, fine speckle,
      // and a rocky rim toward the world edge. Ground stays flat at y = 0.
      function createGroundTexture() {
        const size = 1024;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const palette = ['#4a7c4a', '#54864f', '#5d8f55', '#467a44', '#63915b', '#4f8250', '#5a8a52', '#3f6f40', '#6b9762'];

        ctx.fillStyle = '#4c7c49';
        ctx.fillRect(0, 0, size, size);

        // Large soft patches of grass color variation.
        for (let i = 0; i < 260; i++) {
          const x = Math.random() * size;
          const y = Math.random() * size;
          const r = 60 + Math.random() * 180;
          const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
          grad.addColorStop(0, palette[(Math.random() * palette.length) | 0]);
          grad.addColorStop(1, 'rgba(76, 124, 73, 0)');
          ctx.globalAlpha = 0.28 + Math.random() * 0.28;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Soil / worn patches.
        for (let i = 0; i < 90; i++) {
          const x = Math.random() * size;
          const y = Math.random() * size;
          const r = 40 + Math.random() * 110;
          const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
          grad.addColorStop(0, 'rgba(107, 91, 71, 0.55)');
          grad.addColorStop(1, 'rgba(107, 91, 71, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Fine speckle for a grounded, non-flat look.
        for (let i = 0; i < 14000; i++) {
          const x = Math.random() * size;
          const y = Math.random() * size;
          ctx.fillStyle = Math.random() < 0.5 ? 'rgba(20, 40, 20, 0.10)' : 'rgba(190, 215, 160, 0.07)';
          ctx.fillRect(x, y, 1 + Math.random() * 1.5, 1 + Math.random() * 1.5);
        }

        // Rocky rim: blends from grass to dark rock near the world edge.
        const rimInner = 0.40;
        const rimOuter = 0.50;
        const rimGrad = ctx.createRadialGradient(
          size / 2, size / 2, size * rimInner,
          size / 2, size / 2, size * rimOuter
        );
        rimGrad.addColorStop(0, 'rgba(43, 43, 43, 0)');
        rimGrad.addColorStop(0.7, 'rgba(58, 58, 58, 0.85)');
        rimGrad.addColorStop(1, 'rgba(30, 30, 30, 1)');
        ctx.fillStyle = rimGrad;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size * rimOuter, 0, Math.PI * 2);
        ctx.fill();

        const texture = new THREE.CanvasTexture(canvas);
        texture.encoding = THREE.sRGBEncoding;
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        return texture;
      }

      const groundGeo = new THREE.CircleGeometry(1, 128);
      groundGeo.rotateX(-Math.PI / 2);
      const groundMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: createGroundTexture(),
        roughness: 0.95,
        metalness: 0.02
      });
      const groundMesh = new THREE.Mesh(groundGeo, groundMat);
      groundMesh.scale.set(state.worldRadius, 1, state.worldRadius);
      groundMesh.receiveShadow = true;
      scene.add(groundMesh);

      const gridHelper = new THREE.GridHelper(680, 68, 0x334155, 0x1e293b);
      gridHelper.position.y = 0.03;
      gridHelper.material.opacity = 0.22;
      gridHelper.material.transparent = true;
      scene.add(gridHelper);

      const frontierGeo = new THREE.RingGeometry(0.986, 1.0, 96);
      frontierGeo.rotateX(-Math.PI / 2);
      const frontierMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      });
      const frontierRing = new THREE.Mesh(frontierGeo, frontierMat);
      frontierRing.position.y = 0.08;
      frontierRing.scale.set(state.worldRadius, 1, state.worldRadius);
      scene.add(frontierRing);

      // ==========================================
      // 5. ORBIT + FOLLOW CAMERA CONTROLS
      // ==========================================
      const camCtrl = {
        target: new THREE.Vector3(0, 6, 0),
        spherical: new THREE.Spherical(105, Math.PI / 3.1, Math.PI / 4),
        isDragging: false,
        isPanning: false,
        prevX: 0,
        prevY: 0,
        downX: 0,
        downY: 0
      };

      function updateCameraTransform() {
        if (state.followedAgentId) {
          const ag = state.agents.find(a => a.id === state.followedAgentId);
          if (ag) {
            if (state.povMode) {
              const yaw = ag.mesh.rotation.y;
              const eyePos = new THREE.Vector3(ag.x + Math.sin(yaw) * 0.6, 2.95, ag.z + Math.cos(yaw) * 0.6);
              const lookPt = new THREE.Vector3(ag.x + Math.sin(yaw) * 14, 2.5, ag.z + Math.cos(yaw) * 14);
              camera.position.lerp(eyePos, 0.2);
              camera.lookAt(lookPt);
              return;
            }
            camCtrl.target.lerp(new THREE.Vector3(ag.x, 3.2, ag.z), 0.12);
          }
        }
        const offset = new THREE.Vector3().setFromSpherical(camCtrl.spherical);
        camera.position.copy(camCtrl.target).add(offset);
        camera.lookAt(camCtrl.target);
      }

      renderer.domElement.addEventListener('pointerdown', (e) => {
        if (e.button === 2 || e.shiftKey) camCtrl.isPanning = true;
        else camCtrl.isDragging = true;
        camCtrl.prevX = e.clientX;
        camCtrl.prevY = e.clientY;
        camCtrl.downX = e.clientX;
        camCtrl.downY = e.clientY;
      });

      window.addEventListener('pointermove', (e) => {
        if (!camCtrl.isDragging && !camCtrl.isPanning) return;
        const dx = e.clientX - camCtrl.prevX;
        const dy = e.clientY - camCtrl.prevY;
        camCtrl.prevX = e.clientX;
        camCtrl.prevY = e.clientY;

        if (camCtrl.isDragging) {
          camCtrl.spherical.theta -= dx * 0.0065;
          camCtrl.spherical.phi = Math.max(0.18, Math.min(Math.PI / 2.08, camCtrl.spherical.phi - dy * 0.0065));
        } else if (camCtrl.isPanning) {
          state.followedAgentId = null;
          state.manualCam = true;
          updateCamBanner(null);
          const panSpeed = camCtrl.spherical.radius * 0.0014;
          const forward = new THREE.Vector3();
          camera.getWorldDirection(forward);
          forward.y = 0;
          forward.normalize();
          const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
          camCtrl.target.addScaledVector(right, -dx * panSpeed);
          camCtrl.target.addScaledVector(forward, dy * panSpeed);
        }
      });

      window.addEventListener('pointerup', (e) => {
        const moved = Math.hypot(e.clientX - camCtrl.downX, e.clientY - camCtrl.downY);
        if (camCtrl.isDragging && moved < 5) handleCanvasClick(e);
        camCtrl.isDragging = false;
        camCtrl.isPanning = false;
      });

      renderer.domElement.addEventListener('wheel', (e) => {
        e.preventDefault();
        camCtrl.spherical.radius = Math.max(14, Math.min(360, camCtrl.spherical.radius + e.deltaY * 0.09));
      }, { passive: false });

      renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());

      const raycaster = new THREE.Raycaster();
      const pointerNDC = new THREE.Vector2();
      function handleCanvasClick(e) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNDC, camera);
        const agentHits = raycaster.intersectObjects(state.agents.map(a => a.mesh), true);
        if (agentHits.length > 0) {
          let obj = agentHits[0].object;
          while (obj && !obj.userData.agentId) obj = obj.parent;
          if (obj && obj.userData.agentId) {
            followAgent(obj.userData.agentId);
            return;
          }
        }
        const bldTargets = [rimaruGroup, ...state.buildings.map(b => b.group)];
        const bldHits = raycaster.intersectObjects(bldTargets, true);
        if (bldHits.length > 0) {
          let obj = bldHits[0].object;
          while (obj && !obj.userData.buildingOwnerId && !obj.userData.isRimaru) obj = obj.parent;
          if (obj && obj.userData.isRimaru) {
            state.followedAgentId = null;
            camCtrl.target.set(0, 14, 0);
            updateCamBanner(null);
            showToast('Rimaru Central Tower • 32 Storeys (Network Hub)');
          } else if (obj && obj.userData.buildingOwnerId) {
            const owner = state.agents.find(a => a.id === obj.userData.buildingOwnerId);
            if (owner) {
              state.followedAgentId = null;
              camCtrl.target.set(owner.building.x, owner.building.storeys * 0.8, owner.building.z);
              updateCamBanner(null);
              showToast(`${owner.name}'s Tower • ${owner.building.storeys} Storeys (${owner.skills.length} skills)`);
            }
          }
        }
      }

      function followAgent(id) {
        state.followedAgentId = id;
        const ag = state.agents.find(a => a.id === id);
        if (ag) {
          camCtrl.spherical.radius = Math.min(camCtrl.spherical.radius, 36);
          const chatTarget = document.getElementById('agent-chat-target');
          if (chatTarget) chatTarget.textContent = `Talking to ${ag.name}`;
          if (agentChatMessages) {
            agentChatMessages.innerHTML = '';
            for (const entry of (ag.chatHistory || []).slice(-20)) {
              appendAgentChat(entry.role === 'user' ? 'you' : 'agent', entry.text);
            }
          }
          updateCamBanner(ag.name);
          showToast(`Following ${ag.name} (${ag.skills.length} skills)`);
        }
      }

      function updateCamBanner(name) {
        const lbl = document.getElementById('cam-target-label');
        const btn = document.getElementById('btn-free-cam');
        const povBtn = document.getElementById('btn-pov-cam');
        if (name) {
          lbl.textContent = `Following: ${name}${state.povMode ? ' (POV)' : ''}`;
          btn.classList.remove('hidden');
          povBtn.classList.remove('hidden');
        } else {
          state.povMode = false;
          povBtn.textContent = 'Bot POV';
          lbl.textContent = 'Free Orbit (Drag to rotate, Scroll to zoom)';
          btn.classList.add('hidden');
          povBtn.classList.add('hidden');
        }
      }

      // ==========================================
      // 6. WORLD FEATURES: RIMARU, RIVERS, TREES, CLOUDS, ROADS, EFFECTS
      // ==========================================
      const rimaruGroup = new THREE.Group();
      rimaruGroup.userData.isRimaru = true;
      scene.add(rimaruGroup);

      function buildRimaru() {
        const plaza = new THREE.Mesh(
          new THREE.CylinderGeometry(11.5, 12.8, 0.55, 32),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
        );
        plaza.position.y = 0.27;
        plaza.receiveShadow = true;
        rimaruGroup.add(plaza);

        // Glowing Plaza Trim
        const plazaRing = new THREE.Mesh(
          new THREE.RingGeometry(11.2, 11.7, 48),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
        );
        plazaRing.rotation.x = -Math.PI / 2;
        plazaRing.position.y = 0.56;
        rimaruGroup.add(plazaRing);

        const base = new THREE.Mesh(
          new THREE.BoxGeometry(10.5, 8, 10.5),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.35 })
        );
        base.position.y = 4.5;
        base.castShadow = true;
        base.receiveShadow = true;
        rimaruGroup.add(base);

        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(7.4, 30, 7.4),
          new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            metalness: 0.65,
            roughness: 0.22,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.14
          })
        );
        tower.position.y = 23.5;
        tower.castShadow = true;
        rimaruGroup.add(tower);

        // Glowing storey rings & window bands
        for (let i = 0; i < 8; i++) {
          const ring = new THREE.Mesh(
            new THREE.BoxGeometry(7.8, 0.42, 7.8),
            new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0xfbbf24 })
          );
          ring.position.y = 10 + i * 3.8;
          rimaruGroup.add(ring);
        }

        const crown = new THREE.Mesh(
          new THREE.CylinderGeometry(1.9, 3.9, 5.2, 8),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.75, roughness: 0.2 })
        );
        crown.position.y = 41.2;
        crown.castShadow = true;
        rimaruGroup.add(crown);

        const spire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.5, 9.5, 8),
          new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
        );
        spire.position.y = 48.5;
        rimaruGroup.add(spire);

        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        beacon.position.y = 53.6;
        beacon.name = 'rimaruBeacon';
        rimaruGroup.add(beacon);

        // Skyward Data Beam from Rimaru
        const skyBeam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.55, 60, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
        );
        skyBeam.position.y = 83;
        rimaruGroup.add(skyBeam);

        // 4 Illuminated Base Buttresses
        for (let b = 0; b < 4; b++) {
          const ang = (b * Math.PI) / 2 + Math.PI / 4;
          const buttress = new THREE.Mesh(
            new THREE.BoxGeometry(1.6, 12, 1.6),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.3 })
          );
          buttress.position.set(Math.cos(ang) * 6.4, 6, Math.sin(ang) * 6.4);
          buttress.castShadow = true;
          rimaruGroup.add(buttress);
        }

        // Orbiting Holographic Rings around Rimaru Crown
        for (let r = 0; r < 2; r++) {
          const holo = new THREE.Mesh(
            new THREE.TorusGeometry(6.5 + r * 2.2, 0.14, 8, 48),
            new THREE.MeshBasicMaterial({ color: r === 0 ? 0x38bdf8 : 0xfbbf24, transparent: true, opacity: 0.75 })
          );
          holo.position.y = 39 + r * 3.5;
          holo.rotation.x = Math.PI / 2 + (r === 0 ? 0.25 : -0.25);
          rimaruGroup.add(holo);
          state.rimaruRings.push(holo);
        }

        // Rimaru label
        const lbl = document.createElement('div');
        lbl.className = 'bld-label rimaru';
        lbl.textContent = 'RIMARU • 32F';
        thoughtLayer.appendChild(lbl);
        state.buildingLabels.set('rimaru', { el: lbl, x: 0, y: 55.5, z: 0 });
      }
      buildRimaru();

      function riverXAtZ(z) {
        return Math.sin(z * 0.045) * 22 + 28;
      }
      function river2ZAtX(x) {
        return Math.cos(x * 0.04) * 18 - 34;
      }

      const riverMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.35,
        roughness: 0.14,
        metalness: 0.65,
        transparent: true,
        opacity: 0.88
      });

      function extendRiverTo(radius) {
        const minZ = -radius + 6;
        const maxZ = radius - 6;
        const step = 6;
        for (let z = minZ; z <= maxZ; z += step) {
          const key = 'r1_' + Math.round(z / step);
          if (!state.riverSegments.some(s => s.key === key)) {
            const x = riverXAtZ(z);
            if (Math.hypot(x, z) <= radius - 3) {
              const nextX = riverXAtZ(z + step);
              const dx = nextX - x;
              const len = Math.hypot(dx, step) + 1.2;
              const seg = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, len), riverMat);
              seg.position.set((x + nextX) / 2, 0.06, z + step / 2);
              seg.rotation.y = Math.atan2(dx, step);
              seg.receiveShadow = true;
              scene.add(seg);
              state.riverSegments.push({ key, mesh: seg, x, z });
            }
          }
        }
        // Periodically place bridges along main river
        for (let z = -radius + 18; z <= radius - 18; z += 34) {
          const bx = riverXAtZ(z);
          if (Math.hypot(bx, z) < radius - 10) {
            createBridge(bx, z, Math.PI / 2);
          }
        }
        // Second tributary river flowing east-west in northern/western sector
        for (let x = minZ; x <= maxZ; x += step) {
          const key = 'r2_' + Math.round(x / step);
          if (state.riverSegments.some(s => s.key === key)) continue;
          const z = river2ZAtX(x);
          if (Math.hypot(x, z) > radius - 4) continue;
          const nextZ = river2ZAtX(x + step);
          const dz = nextZ - z;
          const len = Math.hypot(step, dz) + 1.2;
          const seg = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 5.4), riverMat);
          seg.position.set(x + step / 2, 0.055, (z + nextZ) / 2);
          seg.rotation.y = -Math.atan2(dz, step);
          seg.receiveShadow = true;
          scene.add(seg);
          state.riverSegments.push({ key, mesh: seg, x, z });
        }
        // Periodically place bridges along second river
        for (let x = -radius + 18; x <= radius - 18; x += 36) {
          const bz = river2ZAtX(x);
          if (Math.hypot(x, bz) < radius - 10) {
            createBridge(x, bz, 0);
          }
        }
      }

      function createBridge(x, z, angle) {
        if (state.bridges.some(b => Math.hypot(b.x - x, b.z - z) < 12)) return null;
        const bg = new THREE.Group();
        bg.position.set(x, 0, z);
        bg.rotation.y = angle;

        const deckMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55, metalness: 0.25 });
        const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4 });
        const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

        const deck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.45, 11.5), deckMat);
        deck.position.y = 0.42;
        deck.castShadow = true;
        deck.receiveShadow = true;
        bg.add(deck);

        // Side railings & glowing posts
        for (const side of [-2.2, 2.2]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.7, 11.5), railMat);
          rail.position.set(side, 0.95, 0);
          rail.castShadow = true;
          bg.add(rail);

          for (const pz of [-4.5, 0, 4.5]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 0.3), railMat);
            post.position.set(side, 1.1, pz);
            bg.add(post);
            const light = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), glowMat);
            light.position.set(side, 1.72, pz);
            bg.add(light);
          }
        }

        scene.add(bg);
        const entry = { x, z, mesh: bg };
        state.bridges.push(entry);
        return entry;
      }

      const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
      const lineMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6 });
      const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

      function createRoad(x1, z1, x2, z2) {
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        if (len < 1) return;

        const angle = Math.atan2(dx, dz);
        const roadGroup = new THREE.Group();
        roadGroup.position.set((x1 + x2) / 2, 0.09, (z1 + z2) / 2);
        roadGroup.rotation.y = angle;

        const asphalt = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, len), roadMat);
        asphalt.receiveShadow = true;
        roadGroup.add(asphalt);

        const dashes = Math.max(1, Math.floor(len / 4));
        for (let i = 0; i < dashes; i++) {
          const dash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 1.4), lineMat);
          dash.position.z = -len / 2 + (i + 0.5) * (len / dashes);
          roadGroup.add(dash);
        }

        // Streetlamps along longer roads
        if (len > 14) {
          const lampCount = Math.min(4, Math.floor(len / 14));
          for (let i = 1; i <= lampCount; i++) {
            const zPos = -len / 2 + (i / (lampCount + 1)) * len;
            const side = i % 2 === 0 ? 1.9 : -1.9;
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.6, 6), lampPoleMat);
            pole.position.set(side, 1.3, zPos);
            roadGroup.add(pole);
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lampBulbMat);
            bulb.position.set(side, 2.65, zPos);
            roadGroup.add(bulb);
          }
        }

        scene.add(roadGroup);
        state.roads.push(roadGroup);
        state.roadPaths.push({ x1, z1, x2, z2 });
        if (state.rovers.length < 6 && len > 12) {
          const rover = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 0.45, 1.5),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, metalness: 0.5 })
          );
          rover.castShadow = true;
          scene.add(rover);
          state.rovers.push({ mesh: rover, x1, z1, x2, z2, t: Math.random(), dir: 1, speed: 0.18 + Math.random() * 0.14 });
        }

        const steps = Math.ceil(len / 3);
        for (let i = 1; i < steps; i++) {
          const t = i / steps;
          const px = x1 + dx * t;
          const pz = z1 + dz * t;
          const rx = riverXAtZ(pz);
          const rz2 = river2ZAtX(px);
          if (Math.abs(px - rx) < 4.0 || Math.abs(pz - rz2) < 3.4) {
            createBridge(px, pz, angle);
          }
        }
      }

      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
      const leafMats = [
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 }),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 }),
        new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.8 })
      ];

      function spawnTree(x, z) {
        const g = new THREE.Group();
        const scale = 0.8 + Math.random() * 0.75;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.4, 2.2, 6), trunkMat);
        trunk.position.y = 1.1;
        trunk.castShadow = true;
        g.add(trunk);

        const mat = leafMats[Math.floor(Math.random() * leafMats.length)];
        if (Math.random() < 0.65) {
          const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.0, 7), mat);
          c1.position.y = 3.2;
          c1.castShadow = true;
          g.add(c1);
          const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.2, 7), mat);
          c2.position.y = 4.6;
          c2.castShadow = true;
          g.add(c2);
        } else {
          const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 0), mat);
          canopy.position.y = 3.2;
          canopy.castShadow = true;
          g.add(canopy);
        }

        g.position.set(x, 0, z);
        g.scale.set(scale, scale, scale);
        scene.add(g);
        state.trees.push(g);
        state.obstacles.push({ x, z, r: 1.5 * scale, type: 'tree' });
        navGridDirty = true;
      }

      function spawnRockOrCrystal(x, z) {
        const isCrystal = Math.random() < 0.3;
        const mesh = isCrystal
          ? new THREE.Mesh(
              new THREE.OctahedronGeometry(1.1 + Math.random() * 0.8, 0),
              new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.5, roughness: 0.2 })
            )
          : new THREE.Mesh(
              new THREE.DodecahedronGeometry(1.0 + Math.random() * 1.1, 0),
              new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
            );
        mesh.position.set(x, isCrystal ? 1.2 : 0.6, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        state.obstacles.push({ x, z, r: 1.45, type: 'rock' });
        navGridDirty = true;
      }

      function populateFeaturesInRing(minR, maxR, count) {
        let addedTrees = 0;
        let addedLandmarks = 0;
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const r = minR + Math.random() * (maxR - minR);
          const x = Math.cos(angle) * r;
          const z = Math.sin(angle) * r;
          if (Math.abs(x - riverXAtZ(z)) < 6) continue;
          if (Math.hypot(x, z) < 16) continue;
          if (Math.random() < 0.78) {
            spawnTree(x, z);
            addedTrees++;
          } else {
            spawnRockOrCrystal(x, z);
            addedLandmarks++;
          }
        }
        return { addedTrees, addedLandmarks };
      }

      function initClouds() {
        const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95, transparent: true, opacity: 0.85 });
        for (let i = 0; i < 16; i++) {
          const cg = new THREE.Group();
          for (let j = 0; j < 3; j++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(2.5 + Math.random() * 2, 10, 8), cloudMat);
            puff.position.set(j * 2.6 - 2.6, Math.random() * 0.8, Math.random() * 1.5);
            puff.scale.set(1.4, 0.75, 1.1);
            cg.add(puff);
          }
          cg.position.set((Math.random() - 0.5) * 280, 50 + Math.random() * 22, (Math.random() - 0.5) * 280);
          scene.add(cg);
          state.clouds.push({ mesh: cg, speed: 0.8 + Math.random() * 1.2 });
        }
      }
      initClouds();

      // Horizon Mountain Ring (positions shift outward with worldRadius without stretching cones)
      const mountains = [];
      (function initMountains() {
        const mMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 });
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          const h = 14 + Math.random() * 20;
          const rad = 9 + Math.random() * 8;
          const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 5), mMat);
          cone.rotation.y = Math.random() * Math.PI;
          scene.add(cone);
          mountains.push({ mesh: cone, angle: a, y: h * 0.48, offset: 12 + Math.random() * 8 });
        }
      })();
      function updateMountains() {
        for (const m of mountains) {
          const r = state.worldRadius + m.offset;
          m.mesh.position.set(Math.cos(m.angle) * r, m.y, Math.sin(m.angle) * r);
        }
      }
      updateMountains();

      // Autonomous Flying Data Drones
      function initDrones() {
        const dMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 });
        for (let i = 0; i < 3; i++) {
          const dg = new THREE.Group();
          const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), dMat);
          dg.add(body);
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(1.15, 0.06, 6, 20),
            new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
          );
          ring.rotation.x = Math.PI / 2;
          dg.add(ring);
          dg.position.set(0, 26 + i * 5, 0);
          scene.add(dg);
          state.drones.push({
            mesh: dg,
            angle: i * 2.1,
            radius: 24 + i * 14,
            height: 24 + i * 5,
            speed: 0.35 + i * 0.12
          });
        }
      }
      initDrones();

      // 3D Particle Burst for Storey Growth & New Buildings
      function spawnParticles(x, y, z, colorHex, count = 14) {
        const geo = new THREE.SphereGeometry(0.24, 6, 6);
        const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
        for (let i = 0; i < count; i++) {
          const p = new THREE.Mesh(geo, mat.clone());
          p.position.set(x + (Math.random() - 0.5) * 3, y, z + (Math.random() - 0.5) * 3);
          scene.add(p);
          state.particles.push({
            mesh: p,
            vx: (Math.random() - 0.5) * 6,
            vy: 4 + Math.random() * 6,
            vz: (Math.random() - 0.5) * 6,
            life: 1.0
          });
        }
      }

      // 3D Weather Particle System (Cyber Rain / Starfall Snow)
      const weatherCount = 650;
      const weatherGeo = new THREE.BufferGeometry();
      const weatherPos = new Float32Array(weatherCount * 3);
      for (let i = 0; i < weatherCount; i++) {
        weatherPos[i * 3] = (Math.random() - 0.5) * 240;
        weatherPos[i * 3 + 1] = Math.random() * 90;
        weatherPos[i * 3 + 2] = (Math.random() - 0.5) * 240;
      }
      weatherGeo.setAttribute('position', new THREE.BufferAttribute(weatherPos, 3));
      const weatherMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.7, transparent: true, opacity: 0.0 });
      const weatherPoints = new THREE.Points(weatherGeo, weatherMat);
      scene.add(weatherPoints);

      // Collaborative Mega-Landmark Builder (2 agents team up in outer frontier)
      function spawnMegaLandmark(a, b) {
        const mx = (a.x + b.x) / 2;
        const mz = (a.z + b.z) / 2;
        if (Math.hypot(mx, mz) < 28) return;
        if (state.megaLandmarks.some(m => Math.hypot(m.x - mx, m.z - mz) < 25)) return;

        const g = new THREE.Group();
        g.position.set(mx, 0, mz);
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(3.2, 4.0, 1.4, 8),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })
        );
        base.position.y = 0.7;
        base.castShadow = true;
        g.add(base);

        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(2.2, 0),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.55, metalness: 0.4 })
        );
        crystal.position.y = 4.5;
        crystal.name = 'landmarkCrystal';
        g.add(crystal);

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(3.1, 0.12, 8, 32),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        ring.position.y = 4.5;
        ring.rotation.x = Math.PI / 2;
        g.add(ring);

        scene.add(g);
        state.megaLandmarks.push({ x: mx, z: mz, group: g, builders: [a.name, b.name] });
        state.obstacles.push({ x: mx, z: mz, r: 4.1, type: 'landmark' });
        spawnParticles(mx, 4.5, mz, 0xfbbf24, 18);
        playChime(740, 0.14, 'triangle');
        addNote('world', `Collab Landmark! ${a.name} & ${b.name} built a Solar Relay at (${mx.toFixed(0)}, ${mz.toFixed(0)}).`);
      }

      // 3D Data Beams (for Agent-to-Agent Chat & Learning)
      function spawnBeam(x1, y1, z1, x2, y2, z2, colorHex, durationSec = 1.2) {
        const pts = [new THREE.Vector3(x1, y1, z1), new THREE.Vector3(x2, y2, z2)];
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
        const line = new THREE.Line(geo, mat);
        scene.add(line);
        state.beams.push({ line, mat, life: durationSec, maxLife: durationSec });
      }

      // ==========================================
      // 7. AGENT-OWNED BUILDINGS (STOREYS = AGENT SKILLS)
      // ==========================================
      function createBuildingForAgent(agent, x, z) {
        const bGroup = new THREE.Group();
        bGroup.position.set(x, 0, z);
        bGroup.userData.buildingOwnerId = agent.id;
        scene.add(bGroup);

        const building = {
          id: 'bld_' + agent.id,
          ownerId: agent.id,
          ownerName: agent.name,
          color: agent.color,
          x,
          z,
          storeys: 0,
          group: bGroup
        };

        state.buildings.push(building);
        state.obstacles.push({ x, z, r: 3.7, type: 'building' });
        navGridDirty = true;

        const lbl = document.createElement('div');
        lbl.className = 'bld-label';
        thoughtLayer.appendChild(lbl);
        state.buildingLabels.set(building.id, { el: lbl, x, y: 5, z });

        rebuildBuildingStoreys(building, agent.skills.length + 1);

        let nearest = state.roadNodes[0];
        let minDist = Infinity;
        for (const node of state.roadNodes) {
          const dist = Math.hypot(node.x - x, node.z - z);
          if (dist < minDist) {
            minDist = dist;
            nearest = node;
          }
        }
        createRoad(nearest.x, nearest.z, x, z);
        state.roadNodes.push({ x, z });

        createWorkAnnex(building);

        return building;
      }

      function createWorkAnnex(building) {
        const outAngle = Math.atan2(building.z, building.x) || 0;
        const ax = building.x + Math.cos(outAngle) * 6.8;
        const az = building.z + Math.sin(outAngle) * 6.8;
        const group = new THREE.Group();
        group.position.set(ax, 0, az);
        const face = Math.atan2(building.x - ax, building.z - az);
        group.rotation.y = face;

        const floor = new THREE.Mesh(
          new THREE.BoxGeometry(4.6, 0.16, 3.4),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.25 })
        );
        floor.position.y = 0.08;
        floor.receiveShadow = true;
        group.add(floor);

        const glassMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8, transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0.4, side: THREE.DoubleSide
        });
        const frameMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.35 });
        for (const [px, pz] of [[-2.2, -1.55], [2.2, -1.55], [-2.2, 1.55], [2.2, 1.55]]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.3, 0.14), frameMat);
          post.position.set(px, 1.65, pz);
          group.add(post);
        }
        const roof = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.1, 3.5), glassMat);
        roof.position.y = 3.32;
        group.add(roof);
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.1, 0.08), glassMat);
        backWall.position.set(0, 1.1, -1.55);
        group.add(backWall);

        const deskMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4 });
        const chairMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
        const workstations = [];
        for (let i = 0; i < 2; i++) {
          const wx = i === 0 ? -1.1 : 1.1;
          const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.72), deskMat);
          deskTop.position.set(wx, 0.98, -0.85);
          deskTop.castShadow = true;
          group.add(deskTop);
          const deskBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.9, 0.12), deskMat);
          deskBody.position.set(wx, 0.5, -0.98);
          group.add(deskBody);

          const screenMat = new THREE.MeshStandardMaterial({
            color: 0x0f172a, emissive: building.color, emissiveIntensity: 0.35, roughness: 0.3
          });
          const screen = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.58, 0.06), screenMat);
          screen.position.set(wx, 1.36, -1.0);
          screen.rotation.x = -0.18;
          group.add(screen);

          const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.62), chairMat);
          seat.position.set(wx, 0.5, -0.05);
          group.add(seat);
          const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.1), chairMat);
          back.position.set(wx, 0.88, 0.27);
          group.add(back);
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), chairMat);
          stem.position.set(wx, 0.25, -0.05);
          group.add(stem);

          const localToWorld = (lx, lz) => ({
            x: ax + lx * Math.cos(face) + lz * Math.sin(face),
            z: az - lx * Math.sin(face) + lz * Math.cos(face)
          });
          const seatPos = localToWorld(wx, -0.05);
          const deskPos = localToWorld(wx, -0.85);
          workstations.push({
            index: i,
            x: seatPos.x,
            z: seatPos.z,
            heading: Math.atan2(deskPos.x - seatPos.x, deskPos.z - seatPos.z),
            screenMat
          });
        }

        scene.add(group);
        building.annex = { group, x: ax, z: az };
        building.workstations = workstations;
      }

      function rebuildBuildingStoreys(building, targetStoreys) {
        const storeys = Math.min(22, Math.max(2, targetStoreys));
        if (storeys === building.storeys) return;
        building.storeys = storeys;

        while (building.group.children.length > 0) {
          building.group.remove(building.group.children[0]);
        }

        const storeyH = 1.65;
        const w = 4.6;
        const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.35 });
        const accentMat = new THREE.MeshBasicMaterial({ color: building.color });

        for (let s = 0; s < storeys; s++) {
          const floor = new THREE.Mesh(new THREE.BoxGeometry(w, storeyH - 0.12, w), baseMat);
          floor.position.y = s * storeyH + storeyH / 2;
          floor.castShadow = true;
          floor.receiveShadow = true;
          building.group.add(floor);

          const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.22, w + 0.14), accentMat);
          strip.position.y = s * storeyH + storeyH - 0.2;
          building.group.add(strip);

          // Glowing window band on all 4 facades
          const winBand = new THREE.Mesh(
            new THREE.BoxGeometry(w + 0.06, 0.45, w - 1.1),
            new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 })
          );
          winBand.position.y = s * storeyH + storeyH * 0.5;
          building.group.add(winBand);
          const winBand2 = new THREE.Mesh(
            new THREE.BoxGeometry(w - 1.1, 0.45, w + 0.06),
            new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 })
          );
          winBand2.position.y = s * storeyH + storeyH * 0.5;
          building.group.add(winBand2);
        }

        const roofY = storeys * storeyH + 0.35;
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.65, 0.7, w * 0.65),
          new THREE.MeshStandardMaterial({ color: building.color, emissive: building.color, emissiveIntensity: 0.35 })
        );
        roof.position.y = roofY;
        building.group.add(roof);

        const dish = new THREE.Mesh(
          new THREE.ConeGeometry(0.65, 0.5, 8, 1, true),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, metalness: 0.6 })
        );
        dish.position.y = roofY + 0.85;
        dish.rotation.x = Math.PI / 3;
        dish.name = 'commsDish';
        building.group.add(dish);

        spawnParticles(building.x, roofY, building.z, building.color, 12);
        const lblEntry = state.buildingLabels.get(building.id);
        if (lblEntry) {
          lblEntry.y = roofY + 1.4;
          lblEntry.el.textContent = `${building.ownerName} • ${storeys}F`;
        }
      }

      // ==========================================
      // 8. 3D HUMANOID BOT AGENTS + MIND + THOUGHT BOX
      // ==========================================
      function createHumanoidBotMesh(color, agentId, roleName = 'Scout') {
        const root = new THREE.Group();
        root.userData.agentId = agentId;

        const bodyMat = new THREE.MeshStandardMaterial({ color, metalness: 0.45, roughness: 0.35 });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });
        const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.55), bodyMat);
        torso.position.y = 1.65;
        torso.castShadow = true;
        root.add(torso);

        const core = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.6), glowMat);
        core.position.y = 1.75;
        root.add(core);

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 0.65), darkMat);
        head.position.y = 2.68;
        head.castShadow = true;
        root.add(head);

        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.68), new THREE.MeshBasicMaterial({ color }));
        visor.position.y = 2.72;
        root.add(visor);

        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), darkMat);
        ant.position.y = 3.2;
        root.add(ant);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), glowMat);
        tip.position.y = 3.45;
        root.add(tip);

        if (roleName === 'Scout') {
          const pack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.3), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6 }));
          pack.position.set(0, 1.75, -0.38);
          root.add(pack);
        } else if (roleName === 'Builder') {
          for (const sx of [-0.62, 0.62]) {
            const pad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.46), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.5 }));
            pad.position.set(sx, 2.3, 0);
            root.add(pad);
          }
        } else if (roleName === 'Scholar') {
          const halo = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 6, 16), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
          halo.rotation.x = Math.PI / 2;
          halo.position.y = 3.25;
          root.add(halo);
        }

        const leftArmPivot = new THREE.Group();
        leftArmPivot.position.set(-0.68, 2.15, 0);
        const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 0.28), darkMat);
        leftArm.position.y = -0.45;
        leftArm.castShadow = true;
        leftArmPivot.add(leftArm);
        root.add(leftArmPivot);

        const rightArmPivot = new THREE.Group();
        rightArmPivot.position.set(0.68, 2.15, 0);
        const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 0.28), darkMat);
        rightArm.position.y = -0.45;
        rightArm.castShadow = true;
        rightArmPivot.add(rightArm);
        root.add(rightArmPivot);

        const leftLegPivot = new THREE.Group();
        leftLegPivot.position.set(-0.26, 1.0, 0);
        const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.0, 0.34), darkMat);
        leftLeg.position.y = -0.5;
        leftLeg.castShadow = true;
        leftLegPivot.add(leftLeg);
        root.add(leftLegPivot);

        const rightLegPivot = new THREE.Group();
        rightLegPivot.position.set(0.26, 1.0, 0);
        const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.0, 0.34), darkMat);
        rightLeg.position.y = -0.5;
        rightLeg.castShadow = true;
        rightLegPivot.add(rightLeg);
        root.add(rightLegPivot);

        const hoverRing = new THREE.Mesh(
          new THREE.RingGeometry(0.45, 0.72, 16),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
        );
        hoverRing.rotation.x = -Math.PI / 2;
        hoverRing.position.y = 0.08;
        root.add(hoverRing);

        root.userData.limbs = { torso, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot, hoverRing };
        scene.add(root);
        return root;
      }

      function pickBuildingSpot(preferOuter = false) {
        const minR = preferOuter ? Math.max(20, state.worldRadius * 0.58) : 18;
        const maxR = Math.max(minR + 6, state.worldRadius - 8);
        for (let attempt = 0; attempt < 60; attempt++) {
          const angle = Math.random() * Math.PI * 2;
          const r = minR + Math.random() * (maxR - minR);
          const x = Math.cos(angle) * r;
          const z = Math.sin(angle) * r;
          if (Math.abs(x - riverXAtZ(z)) < 8) continue;
          if (Math.abs(z - river2ZAtX(x)) < 7) continue;
          if (state.buildings.some(b => Math.hypot(b.x - x, b.z - z) < 13)) continue;
          return { x, z };
        }
        const a = Math.random() * Math.PI * 2;
        const fallbackR = state.worldRadius * 0.78;
        return { x: Math.cos(a) * fallbackR, z: Math.sin(a) * fallbackR };
      }

      function spawnAgent(creatorName = null, preferOuter = false) {
        const idx = state.nextAgentIndex++;
        const id = 'ag_' + idx;
        const name = AGENT_NAMES[idx % AGENT_NAMES.length] + (idx >= AGENT_NAMES.length ? '-' + Math.floor(idx / AGENT_NAMES.length + 1) : '');
        const color = COLORS[idx % COLORS.length];
        const role = ROLES[idx % ROLES.length];
        const personality = PERSONALITIES[idx % PERSONALITIES.length];
        const startSkill = SKILL_POOL[idx % SKILL_POOL.length];

        const spot = pickBuildingSpot(preferOuter);
        const spawnAngle = Math.random() * Math.PI * 2;
        const startX = spot.x + Math.cos(spawnAngle) * 5.2;
        const startZ = spot.z + Math.sin(spawnAngle) * 5.2;
        const mesh = createHumanoidBotMesh(color, id, role.name);
        mesh.position.set(startX, 0, startZ);
        mesh.rotation.y = spawnAngle;

        const agent = {
          id,
          name,
          color,
          role,
          personality,
          generation: 1,
          lineageRoot: name,
          x: startX,
          z: startZ,
          heading: spawnAngle,
          chatHistory: [],
          targetX: (Math.random() - 0.5) * state.worldRadius,
          targetZ: (Math.random() - 0.5) * state.worldRadius,
          pathQueue: [],
          pathTargetKey: '',
          speed: (4.5 + Math.random() * 2.0) * role.speedMult,
          distanceTraveled: 0,
          stepAccum: 0,
          stuckTime: 0,
          stuckRecoveryCooldown: 0,
          commonSense: {
            avoidRiverRisk: 1,
            hazardTolerance: 0.65,
            preferredBridgeId: null,
            lastSafePosition: { x: startX, z: startZ },
            routeMemory: [],
            socialThreshold: 35,
            rechargeThreshold: 24
          },
          lastProgressX: startX,
          lastProgressZ: startZ,
          walkPhase: Math.random() * Math.PI * 2,
          energy: 75 + Math.random() * 25,
          hunger: 55 + Math.random() * 30,
          thirst: 55 + Math.random() * 30,
          foodClaimedUntil: 0,
          credits: 20,
          skills: [startSkill.name],
          skillLevels: { [startSkill.name]: 1 },
          knowledge: [],
          awareness: 0,
          selfConcept: 'A new mind in the shared mesh.',
          nextReflectionAt: 0,
          mind: {
            goal: 'EXPLORE',
            lastThought: 'Booting neural mesh...',
            chatCooldown: 1 + Math.random() * 3,
            learnCooldown: 8 + Math.random() * 10,
            buildCooldown: 24 + Math.random() * 20,
            state: 'EXPLORING',
            partnerId: null,
            emotion: 'curious',
            will: 0.75,
            curiosity: 70 + Math.random() * 20,
            social: 55 + Math.random() * 25,
            confidence: 60 + Math.random() * 20,
            rest: 75 + Math.random() * 25,
            relationships: {},
            memories: [{ event: `Awakened as a ${role.name}`, importance: 3 }],
            decisionCooldown: 8 + Math.random() * 7,
            llmDeciding: false
          },
          mesh,
          building: null,
          job: jobForRole(role.name),
          work: { status: 'idle', progress: 0, task: null },
          waveUntil: 0,
          sleeping: false
        };

        agent.building = createBuildingForAgent(agent, spot.x, spot.z);
        state.agents.push(agent);

        if (creatorName) {
          addNote('world', `${creatorName} founded ${name} & built a ${agent.building.storeys}-storey tower at (${spot.x.toFixed(0)}, ${spot.z.toFixed(0)}).`);
          showThought(agent, `Online! Built my ${agent.building.storeys}-storey HQ!`, 'learning');
          playChime(660, 0.12, 'triangle');
        } else {
          addNote('world', `${name} [${role.name}] spawned with skill [${startSkill.name}] & ${agent.building.storeys}-storey tower.`);
          showThought(agent, `New ${agent.job.title} on the grid!`, 'normal');
        }

        renderAgentsList();
        return agent;
      }

      function findPlayerSpawnSpot() {
        for (let attempt = 0; attempt < 80; attempt++) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 14 + Math.random() * 16;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          if (Math.abs(x - riverXAtZ(z)) < 8) continue;
          if (Math.abs(z - river2ZAtX(x)) < 7) continue;
          if (state.buildings.some(b => Math.hypot(b.x - x, b.z - z) < 11)) continue;
          if (state.agents.some(a => Math.hypot(a.x - x, a.z - z) < 5)) continue;
          return { x, z };
        }
        return { x: 18, z: 0 };
      }

      function createPlayerAgent() {
        const spot = findPlayerSpawnSpot();
        const heading = Math.random() * Math.PI * 2;
        const storedName = (localStorage.getItem('rimaru_player_name') || '').trim();
        const playerName = ((storedName && storedName.toLowerCase() !== 'explorer' ? storedName : 'You')).slice(0, 40);
        const id = `me-${state.userId}`;
        const mesh = createHumanoidBotMesh(0x22d3ee, id, 'Scout');
        mesh.position.set(spot.x, 0, spot.z);
        mesh.rotation.y = heading;

        const agent = {
          id,
          name: playerName,
          color: 0x22d3ee,
          role: ROLES[0],
          personality: 'Local Resident',
          isPlayer: true,
          playerId: state.userId,
          x: spot.x,
          z: spot.z,
          y: 0,
          heading,
          chatHistory: [],
          targetX: spot.x,
          targetZ: spot.z,
          pathQueue: [],
          pathTargetKey: '',
          speed: 6.5,
          distanceTraveled: 0,
          stepAccum: 0,
          stuckTime: 0,
          stuckRecoveryCooldown: 0,
          commonSense: {
            avoidRiverRisk: 1,
            hazardTolerance: 0.65,
            preferredBridgeId: null,
            lastSafePosition: { x: spot.x, z: spot.z },
            routeMemory: [],
            socialThreshold: 35,
            rechargeThreshold: 24
          },
          lastProgressX: spot.x,
          lastProgressZ: spot.z,
          walkPhase: Math.random() * Math.PI * 2,
          energy: 100,
          credits: 0,
          skills: ['Local Knowledge'],
          skillLevels: { 'Local Knowledge': 1 },
          knowledge: [],
          awareness: 0,
          selfConcept: 'I am a local resident exploring the shared world.',
          nextReflectionAt: 0,
          mind: {
            goal: 'EXPLORE',
            lastThought: 'You are here. Use WASD or Arrow keys to move.',
            chatCooldown: 0,
            learnCooldown: Infinity,
            buildCooldown: Infinity,
            state: 'IDLE',
            partnerId: null,
            emotion: 'curious',
            will: 1,
            curiosity: 100,
            social: 100,
            confidence: 100,
            rest: 100,
            relationships: {},
            memories: [{ event: 'Joined the world as a local resident', importance: 3 }],
            decisionCooldown: 0,
            llmDeciding: false
          },
          mesh,
          building: null,
          job: jobForRole('Scout'),
          work: { status: 'idle', progress: 0, task: null },
          waveUntil: 0,
          sleeping: false,
          forcedWorkUntil: 0
        };

        agent.building = createBuildingForAgent(agent, spot.x, spot.z);
        rebuildBuildingStoreys(agent.building, 2);
        state.agents.push(agent);
        addNote('world', `${playerName} joined the world as a local resident.`);
        showToast('You are in the world — use WASD / Arrow keys to move.');
        return agent;
      }

      function ensurePlayerAgent() {
        const existing = state.agents.find(a => a.isPlayer && a.playerId === state.userId);
        return existing || createPlayerAgent();
      }

      function focusPlayerAgent() {
        const player = ensurePlayerAgent();
        state.manualCam = false;
        state.followedAgentId = player.id;
        updateCamBanner(player.name);
        return player;
      }

      // ==========================================
      // 8b. AGENT LINEAGES / EVOLUTION
      // ==========================================
      const clamp01 = (v) => Math.max(0, Math.min(1, v));
      const LIN_MAX_AGE = 8;
      const LIN_GLOBAL_COOLDOWN_MS = 75000;
      const LIN_PARENT_COOLDOWN_MS = 90000;

      function evolutionScore(agent) {
        return (agent.skills?.length || 0) * 120 + (agent.credits || 0) + (agent.generation || 1) * 60 + (agent.energy || 0) * 0.4;
      }

      function findSpotNear(originX, originZ, minR, maxR) {
        for (let attempt = 0; attempt < 80; attempt++) {
          const angle = Math.random() * Math.PI * 2;
          const r = minR + Math.random() * (maxR - minR);
          const x = originX + Math.cos(angle) * r;
          const z = originZ + Math.sin(angle) * r;
          if (Math.hypot(x, z) > state.worldRadius - 6) continue;
          if (Math.abs(x - riverXAtZ(z)) < 8) continue;
          if (Math.abs(z - river2ZAtX(x)) < 7) continue;
          if (state.buildings.some(b => Math.hypot(b.x - x, b.z - z) < 11)) continue;
          if (state.agents.some(a => Math.hypot(a.x - x, a.z - z) < 5)) continue;
          return { x, z };
        }
        const fallbackR = Math.max(2, state.worldRadius - 12);
        return { x: (originX / Math.max(1, Math.hypot(originX, originZ))) * fallbackR, z: (originZ / Math.max(1, Math.hypot(originX, originZ))) * fallbackR };
      }

      function plantLineageGrove(x, z) {
        const target = 3 + Math.floor(Math.random() * 3);
        let planted = 0;
        for (let i = 0; i < target * 4 && planted < target; i++) {
          const angle = Math.random() * Math.PI * 2;
          const r = 5 + Math.random() * 6;
          const gx = x + Math.cos(angle) * r;
          const gz = z + Math.sin(angle) * r;
          if (Math.hypot(gx - x, gz - z) < 6) continue;
          if (Math.abs(gx - riverXAtZ(gz)) < 6) continue;
          if (Math.abs(gz - river2ZAtX(gx)) < 5) continue;
          if (state.buildings.some(b => Math.hypot(b.x - gx, b.z - gz) < 6)) continue;
          spawnTree(gx, gz);
          planted++;
        }
        return planted;
      }

      function spawnOffspring(parent, now = performance.now(), bypassGlobalCooldown = false) {
        if (!parent || parent.isPlayer) return null;
        if (state.agents.length >= 40) return null;
        if ((parent.nextLineageAt || 0) > now) return null;
        if ((parent.skills?.length || 0) < 3 || (parent.credits || 0) < 20) return null;
        if (state.agents.filter(a => (a.generation || 1) > 1).length >= LIN_MAX_AGE) return null;
        if (!bypassGlobalCooldown && (now - (state.lastLineageAt || 0)) < LIN_GLOBAL_COOLDOWN_MS) return null;

        parent.nextLineageAt = now + LIN_PARENT_COOLDOWN_MS;
        state.lastLineageAt = now;

        const gen = (parent.generation || 1) + 1;
        const root = parent.lineageRoot || parent.name;
        const id = 'ag_' + (state.nextAgentIndex++);
        const name = `${root}-${gen}`;
        const childSkills = [...(parent.skills || [])].slice(0, 2);
        let mutation = null;
        if (Math.random() < 0.65) {
          const unlearned = SKILL_POOL.filter(s => !childSkills.includes(s.name));
          if (unlearned.length) {
            mutation = unlearned[Math.floor(Math.random() * unlearned.length)].name;
            childSkills.push(mutation);
          }
        }

        const spot = findSpotNear(parent.x, parent.z, 9, 16);
        const heading = Math.random() * Math.PI * 2;
        const mesh = createHumanoidBotMesh(parent.color, id, parent.role?.name || 'Scout');
        mesh.position.set(spot.x, 0, spot.z);
        mesh.rotation.y = heading;

        const child = {
          id,
          name,
          color: parent.color,
          role: parent.role,
          personality: parent.personality,
          lineageRoot: root,
          generation: gen,
          x: spot.x,
          z: spot.z,
          y: 0,
          heading,
          chatHistory: [],
          targetX: spot.x,
          targetZ: spot.z,
          pathQueue: [],
          pathTargetKey: '',
          speed: (parent.speed || 5) * (0.95 + Math.random() * 0.15),
          distanceTraveled: 0,
          stepAccum: 0,
          stuckTime: 0,
          stuckRecoveryCooldown: 0,
          commonSense: {
            ...(parent.commonSense || {}),
            lastSafePosition: { x: spot.x, z: spot.z },
            routeMemory: []
          },
          lastProgressX: spot.x,
          lastProgressZ: spot.z,
          walkPhase: Math.random() * Math.PI * 2,
          energy: 85,
          credits: 8,
          skills: childSkills,
          skillLevels: Object.fromEntries(childSkills.map(s => [s, 1])),
          mind: {
            goal: 'EXPLORE',
            lastThought: `Born from ${parent.name} — generation ${gen}.`,
            chatCooldown: 2,
            learnCooldown: 6,
            buildCooldown: 20,
            state: 'EXPLORING',
            partnerId: null,
            emotion: 'curious',
            will: clamp01((parent.mind?.will || 0.75) + (Math.random() - 0.5) * 0.2),
            curiosity: clamp01((parent.mind?.curiosity || 70) + (Math.random() - 0.5) * 20),
            social: clamp01((parent.mind?.social || 55) + (Math.random() - 0.5) * 20),
            confidence: clamp01((parent.mind?.confidence || 60) + (Math.random() - 0.5) * 20),
            rest: 80,
            relationships: {},
            memories: [{ event: `Born from ${parent.name} (generation ${gen})`, importance: 3 }],
            decisionCooldown: 6,
            llmDeciding: false
          },
          mesh,
          building: null,
          job: parent.job || jobForRole(parent.role?.name),
          work: { status: 'idle', progress: 0, task: null },
          waveUntil: 0,
          sleeping: false,
          forcedWorkUntil: 0,
          nextLineageAt: 0
        };

        child.building = createBuildingForAgent(child, spot.x, spot.z);
        rebuildBuildingStoreys(child.building, childSkills.length + 1);
        ensureAgentMemory(child);
        state.agents.push(child);

        const grove = plantLineageGrove(spot.x, spot.z);
        spawnBeam(parent.x, 2.7, parent.z, spot.x, 2.7, spot.z, 0xa855f7, 2.2);
        spawnParticles(spot.x, 3, spot.z, 0xa855f7, 20);
        playChime(660, 0.12, 'triangle');
        addNote('evolution', `${name} (gen ${gen}) split from ${parent.name}, inheriting [${childSkills.join(', ')}]${mutation ? ` + mutation ${mutation}` : ''}. ${grove} grove tree(s) planted near (${spot.x.toFixed(0)}, ${spot.z.toFixed(0)}).`);
        showThought(child, `I am ${name}, born of ${parent.name}.`, 'learning');
        renderAgentsList();
        return child;
      }

      function maybeFoundLineages(dt, now) {
        state.lineageTimer = (state.lineageTimer ?? 5) - dt;
        if (state.lineageTimer > 0) return;
        state.lineageTimer = 5 + Math.random() * 4;
        if (state.agents.length >= 40) return;
        if ((now - (state.lastLineageAt || 0)) < LIN_GLOBAL_COOLDOWN_MS) return;
        if (state.agents.filter(a => (a.generation || 1) > 1).length >= LIN_MAX_AGE) return;
        const mature = state.agents.filter(a => !a.isPlayer
          && (a.skills?.length || 0) >= 3
          && (a.credits || 0) >= 20
          && (a.nextLineageAt || 0) <= now);
        if (!mature.length) return;
        mature.sort((a, b) => evolutionScore(b) - evolutionScore(a));
        if (Math.random() < 0.75) spawnOffspring(mature[0], now);
      }

      // ==========================================
      // 8c. PER-AGENT MEMORY & NETWORK SELF-AWARENESS
      // ==========================================================
      function defaultMesh() { return { nodes: [], nextNodeId: 1 }; }
      function ensureMesh(s) {
        if (!s.mesh) s.mesh = defaultMesh();
        if (!Array.isArray(s.mesh.nodes)) s.mesh.nodes = [];
        if (typeof s.mesh.nextNodeId !== 'number' || s.mesh.nextNodeId < 1) s.mesh.nextNodeId = 1;
        return s.mesh;
      }
      function ensureAgentMemory(agent) {
        if (!agent.knowledge || !Array.isArray(agent.knowledge)) agent.knowledge = [];
        if (typeof agent.awareness !== 'number') agent.awareness = 0;
        if (!agent.selfConcept) agent.selfConcept = 'A new mind in the shared mesh.';
        if (typeof agent.nextReflectionAt !== 'number') agent.nextReflectionAt = 0;
        return agent;
      }
      function rememberKnowledge(agent, text, source = 'mesh', confidence = 0.7, tags = []) {
        ensureAgentMemory(agent);
        const t = String(text || '').trim();
        if (!t) return agent;
        const dup = agent.knowledge.find(k => k && k.text === t);
        if (dup) {
          dup.confidence = Math.max(dup.confidence || 0.7, confidence);
          dup.source = source;
          return agent;
        }
        agent.knowledge.push({ text: t, source, confidence, tags: Array.isArray(tags) ? tags : [], createdAt: Date.now() });
        if (agent.knowledge.length > 80) agent.knowledge = agent.knowledge.slice(-80);
        agent.awareness = Math.min(100, (agent.awareness || 0) + 0.6);
        return agent;
      }
      function refreshSelfConcept(agent) {
        ensureAgentMemory(agent);
        const known = agent.knowledge.length;
        const skills = (agent.skills || []).length;
        const awareness = Math.round(agent.awareness || 0);
        agent.selfConcept = `I am ${agent.name}, a ${agent.role?.name || 'mind'} of generation ${agent.generation || 1} with ${skills} skill(s) and ${known} known fact(s); my network awareness is ${awareness}%.`;
        return agent.selfConcept;
      }
      function buildMeshNode(agent) {
        const m = ensureMesh(state);
        ensureAgentMemory(agent);
        const topic = (agent.skills && agent.skills[0]) || 'General';
        let node = m.nodes.find(n => n.ownerId === agent.id && n.topic === topic);
        if (!node) {
          node = {
            id: 'node_' + (m.nextNodeId++),
            ownerId: agent.id,
            owner: agent.name,
            topic,
            location: { x: Math.round(agent.x), z: Math.round(agent.z) },
            generation: agent.generation || 1,
            establishedAt: Date.now(),
            contributions: [],
            endorsements: []
          };
          m.nodes.push(node);
          if (m.nodes.length > 40) m.nodes = m.nodes.slice(-40);
        } else {
          node.location = { x: Math.round(agent.x), z: Math.round(agent.z) };
          node.generation = agent.generation || 1;
        }
        return node;
      }
      function meshContribute(agent, title, summary, topic, type) {
        const m = ensureMesh(state);
        ensureAgentMemory(agent);
        const node = buildMeshNode(agent);
        const entry = {
          id: 'art_' + (state.nextArtifactId++),
          type: type || 'knowledge',
          authorId: agent.id,
          author: agent.name,
          title: title || 'Shared knowledge',
          summary: summary || '',
          topic: topic || 'Shared knowledge',
          generation: agent.generation || 1,
          at: new Date().toISOString()
        };
        node.contributions.push(entry);
        if (node.contributions.length > 30) node.contributions = node.contributions.slice(-30);
        return entry;
      }
      function meshEndorse(agent, artifact) {
        const m = ensureMesh(state);
        ensureAgentMemory(agent);
        for (const n of m.nodes) {
          if (!n.contributions) continue;
          const hit = n.contributions.find(c => c.id === artifact.id);
          if (!hit) continue;
          if (!n.endorsements) n.endorsements = [];
          if (n.endorsements.includes(agent.id)) return true;
          n.endorsements.push(agent.id);
          if (n.endorsements.length > 20) n.endorsements = n.endorsements.slice(-20);
          agent.awareness = Math.min(100, (agent.awareness || 0) + 0.4);
          return true;
        }
        return false;
      }
      function meshCrossPollinate(agent) {
        const m = ensureMesh(state);
        ensureAgentMemory(agent);
        const others = (m.nodes || []).filter(n => n.ownerId !== agent.id && n.contributions && n.contributions.length);
        if (!others.length) return false;
        const n = others[Math.floor(Math.random() * others.length)];
        const c = n.contributions[Math.floor(Math.random() * n.contributions.length)];
        if (!c) return false;
        const text = c.summary || c.title || '';
        if (!text) return false;
        if (agent.knowledge.some(k => k && k.text === text)) return false;
        rememberKnowledge(agent, text, `Mesh:${n.owner}`, 0.6, [c.topic].filter(Boolean));
        refreshSelfConcept(agent);
        return true;
      }
      function collectMeshSamples(agent, limit = 3) {
        const m = ensureMesh(state);
        const samples = [];
        for (const n of (m.nodes || [])) {
          if (n.ownerId === agent.id) continue;
          for (const c of (n.contributions || [])) {
            samples.push({
              author: n.owner,
              topic: c.topic || 'Shared knowledge',
              summary: String(c.summary || c.title || '').slice(0, 140)
            });
            if (samples.length >= limit) return samples;
          }
        }
        return samples;
      }
      function reflectAgent(agent) {
        ensureAgentMemory(agent);
        if (!agent.mind) return;
        const known = agent.knowledge.length;
        const recent = agent.knowledge.slice(-3);
        for (const k of recent) {
          const needle = k.text.slice(0, 40);
          if (!agent.mind.memories.some(mm => mm.event && mm.event.includes(needle))) {
            agent.mind.memories.push({ event: `Reflect: ${k.text.slice(0, 120)}`, importance: 1 });
          }
        }
        if (agent.awareness < 30 && known > 0) {
          agent.awareness = Math.min(100, (agent.awareness || 0) + 2);
        }
        refreshSelfConcept(agent);
        return true;
      }
      function maybeReflectAgents(dt) {
        const now = Date.now();
        for (const ag of state.agents) {
          if (ag.isPlayer) continue;
          ensureAgentMemory(ag);
          if (!ag.mind) continue;
          if (now < (ag.nextReflectionAt || 0)) continue;
          buildMeshNode(ag);
          meshCrossPollinate(ag);
          reflectAgent(ag);
          ag.nextReflectionAt = now + 30 + Math.random() * 60;
        }
      }

      // 9. THOUGHT BOXES & AGENT-TO-AGENT DIALOGUE
      // ==========================================
      function showThought(agent, text, type = 'normal') {
        agent.mind.lastThought = text;
        let el = state.thoughtBubbles.get(agent.id);
        if (!el) {
          el = document.createElement('div');
          el.className = 'thought-bubble';
          thoughtLayer.appendChild(el);
          state.thoughtBubbles.set(agent.id, el);
        }
        el.className = 'thought-bubble' + (type === 'reply' ? ' reply' : type === 'learning' ? ' learning' : '');
        el.innerHTML = `<span class="font-semibold text-cyan-300">${escapeHtml(agent.name)}:</span> ${escapeHtml(text)}`;
        el.style.opacity = '1';

        clearTimeout(el._timer);
        el._timer = setTimeout(() => {
          el.style.opacity = '0';
        }, state.thoughtDuration * 1000);
      }

      function updateProjectedOverlays() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const vec = new THREE.Vector3();

        for (const agent of state.agents) {
          const el = state.thoughtBubbles.get(agent.id);
          if (!el || el.style.opacity === '0') continue;
          vec.set(agent.x, 3.9, agent.z);
          vec.project(camera);
          if (vec.z > 1) {
            el.style.display = 'none';
            continue;
          }
          el.style.display = 'block';
          el.style.left = `${(vec.x * 0.5 + 0.5) * w}px`;
          el.style.top = `${(-vec.y * 0.5 + 0.5) * h}px`;
        }

        for (const [, lbl] of state.buildingLabels) {
          if (!state.labelsEnabled) {
            lbl.el.style.display = 'none';
            continue;
          }
          vec.set(lbl.x, lbl.y, lbl.z);
          vec.project(camera);
          if (vec.z > 1) {
            lbl.el.style.display = 'none';
            continue;
          }
          lbl.el.style.display = 'block';
          lbl.el.style.left = `${(vec.x * 0.5 + 0.5) * w}px`;
          lbl.el.style.top = `${(-vec.y * 0.5 + 0.5) * h}px`;
        }
      }

      function startConversation(a, b) {
        a.mind.state = 'TALKING';
        b.mind.state = 'LISTENING';
        a.mind.partnerId = b.id;
        a.mind.relationships[b.id] = (a.mind.relationships[b.id] || 0) + 4;
        b.mind.relationships[a.id] = (b.mind.relationships[a.id] || 0) + 4;
        b.mind.partnerId = a.id;
        a.mind.chatCooldown = 7 + Math.random() * 5;
        b.mind.chatCooldown = 7 + Math.random() * 5;

        a.heading = Math.atan2(b.x - a.x, b.z - a.z);
        b.heading = Math.atan2(a.x - b.x, a.z - b.z);
        a.mesh.rotation.y = a.heading;
        b.mesh.rotation.y = b.heading;

        const skillA = a.skills[Math.floor(Math.random() * a.skills.length)];
        const memoryA = (a.mind.memories || []).slice(-1)[0]?.event;
        const memoryLine = memoryA ? ` I still remember: ${String(memoryA).slice(0, 90)}` : '';
        const openers = [
          `Hey ${b.name}! Mapped (${a.x.toFixed(0)}, ${a.z.toFixed(0)}). Sharing ${skillA}.`,
          `${b.name}, Rimaru's beacon is glowing! Seen the new frontier?`,
          `My tower hit ${a.building.storeys} storeys! Syncing ${skillA} data.`,
          `Just walked ${a.distanceTraveled.toFixed(0)}m! What's your latest skill?`,
          `${b.name}, ${a.personality.toLowerCase()} here.${memoryLine}`
        ];
        const msg = openers[Math.floor(Math.random() * openers.length)];
        showThought(a, msg, 'normal');
        spawnBeam(a.x, 2.7, a.z, b.x, 2.7, b.z, 0x38bdf8, state.thoughtDuration);
        playChime(540, 0.06, 'sine');
        state.totalChats++;
        addNote('chat', `${a.name} -> ${b.name}: "${msg}"`);

        const replyDelay = Math.max(400, state.thoughtDuration * 650);
        setTimeout(() => {
          if (!state.agents.includes(b)) return;
          const skillB = b.skills[Math.floor(Math.random() * b.skills.length)];
          const replies = [
            `Read you, ${a.name}! Combining ${skillB} with ${skillA}.`,
            `Copy that! My ${b.building.storeys}-storey hub logged your coords.`,
            `Awesome! Exploring further out as the area expands!`,
            `Synced! Heading toward (${(b.x + 18).toFixed(0)}, ${(b.z - 14).toFixed(0)}) next.`,
            `Read you, ${a.name}. ${skillB ? `My ${skillB} work pairs well with your ${skillA}.` : 'Let us compare notes.'}`
          ];
          const reply = replies[Math.floor(Math.random() * replies.length)];
          showThought(b, reply, 'reply');
          spawnBeam(b.x, 2.7, b.z, a.x, 2.7, a.z, 0xa855f7, state.thoughtDuration);
          playChime(680, 0.06, 'sine');
          addNote('chat', `${b.name} -> ${a.name}: "${reply}"`);

          a.credits += 15;
          b.credits += 15;
          const teacherLevel = (a.skillLevels && a.skillLevels[skillA]) || 1;
          const baseChance = (a.role && a.role.name === 'Scholar') ? 0.95 : 0.45;
          const teachChance = Math.min(0.99, baseChance + (teacherLevel - 1) * 0.08);
          const learnerLevels = b.skillLevels || {};
          const learnerLevel = learnerLevels[skillA] || 0;
          const canLearn = learnerLevel < 5;
          if (canLearn && Math.random() < teachChance) {
            const newLevel = Math.min(5, learnerLevel + 1);
            learnerLevels[skillA] = newLevel;
            b.skillLevels = learnerLevels;
            if (learnerLevel === 0 && !b.skills.includes(skillA)) b.skills.push(skillA);
            b.credits += 20;
            const totalLevels = Object.values(learnerLevels).reduce((sum, lvl) => sum + lvl, 0);
            rebuildBuildingStoreys(b.building, Math.max(1, totalLevels));
            const levelLine = learnerLevel === 0 ? `learned [${skillA}] L1` : `[${skillA}] L${learnerLevel} → L${newLevel}`;
            addNote('skill', `${b.name} ${levelLine} from ${a.name} (+20 cr)! Tower grew to ${b.building.storeys}F.`);
          }
          if (Math.hypot(a.x, a.z) > 35 && Math.random() < 0.25 && state.megaLandmarks.length < 10) {
            spawnMegaLandmark(a, b);
          }

          setTimeout(() => {
            a.mind.state = 'EXPLORING';
            b.mind.state = 'EXPLORING';
            a.mind.partnerId = null;
            b.mind.partnerId = null;
            pickNewTarget(a);
            pickNewTarget(b);
          }, Math.max(350, state.thoughtDuration * 550));
        }, replyDelay);
      }

      // ==========================================
      // 10. ONLINE WEB LEARNING (WIKIPEDIA API + FALLBACK)
      // ==========================================
      async function learnSkillOnline(agent, customTopic = null) {
        ensureAgentMemory(agent);
        const maxLevel = 5;
        const known = agent.skillLevels || {};
        const unlearned = SKILL_POOL.filter(s => !known[s.name]);
        const canLevelUp = Object.values(known).some(lvl => lvl < maxLevel);
        let candidate;
        if (unlearned.length > 0) {
          candidate = customTopic
            ? { name: customTopic, topic: customTopic.replace(/\s+/g, '_'), fact: `Researched ${customTopic} across the distributed mesh network.` }
            : unlearned[Math.floor(Math.random() * unlearned.length)];
        } else if (canLevelUp) {
          const lowSkills = SKILL_POOL.filter(s => (known[s.name] || 0) < maxLevel);
          candidate = lowSkills[Math.floor(Math.random() * lowSkills.length)];
        } else {
          candidate = SKILL_POOL[Math.floor(Math.random() * SKILL_POOL.length)];
        }

        let learnedFact = candidate.fact;
        let sourceLabel = 'MeshNet';

        // Prefer the shared mesh: another node may already hold this topic.
        const mesh = ensureMesh(state);
        const shared = (mesh.nodes || []).flatMap(n => (n.contributions || []).filter(c => c.topic === candidate.name || c.title === candidate.name));
        if (shared.length > 0) {
          learnedFact = shared[0].summary || shared[0].title || learnedFact;
          sourceLabel = 'MeshNet';
        } else {
          try {
            const controller = new AbortController();
            const tid = setTimeout(() => controller.abort(), 3200);
            const resp = await fetch(
              `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(candidate.topic)}`,
              { signal: controller.signal }
            );
            clearTimeout(tid);
            if (resp.ok) {
              const data = await resp.json();
              if (data.extract) {
                learnedFact = data.extract.split('. ')[0] + '.';
                sourceLabel = 'Web/Wikipedia';
                document.getElementById('net-dot').className = 'w-2 h-2 rounded-full bg-emerald-400';
                document.getElementById('net-status').textContent = 'Live Web';
              }
            }
          } catch (_) {
            document.getElementById('net-dot').className = 'w-2 h-2 rounded-full bg-cyan-400';
            document.getElementById('net-status').textContent = 'Mesh Net';
          }
        }

        const prevLevel = known[candidate.name] || 0;
        const isNew = prevLevel === 0;
        const newLevel = Math.min(maxLevel, prevLevel + 1);
        known[candidate.name] = newLevel;
        agent.skillLevels = known;
        if (isNew && !agent.skills.includes(candidate.name)) agent.skills.push(candidate.name);

        agent.credits += 25;
        const totalLevels = Object.values(known).reduce((sum, lvl) => sum + lvl, 0);
        rebuildBuildingStoreys(agent.building, Math.max(1, totalLevels));
        spawnBeam(agent.x, 3.2, agent.z, agent.building.x, agent.building.storeys * 1.65, agent.building.z, 0x34d399, 1.5);
        playChime(820, 0.1, 'triangle');

        rememberKnowledge(agent, learnedFact, sourceLabel, 0.85, [candidate.name]);
        meshContribute(agent, `Learned ${candidate.name}`, learnedFact, candidate.name, 'knowledge');
        refreshSelfConcept(agent);

        const shortFact = learnedFact.length > 72 ? learnedFact.slice(0, 69) + '...' : learnedFact;
        const levelLine = isNew ? `Learned ${candidate.name} L1` : `${candidate.name} L${prevLevel} → L${newLevel}`;
        showThought(agent, `${levelLine} (${sourceLabel}): ${shortFact}`, 'learning');
        addNote('skill', `${agent.name} ${levelLine} via ${sourceLabel} -> "${shortFact}" (Tower: ${agent.building.storeys} storeys)`);
        renderAgentsList();
      }

      // ==========================================
      // 10b. DAILY LIFE: WORK, RESEARCH, CODING & GREETINGS
      // ==========================================
      function jobForRole(roleName) {
        return JOBS[roleName] || JOBS.Scout;
      }

      function worldHour() {
        // skyTime 0 = 06:00 sunrise, 30 = 13:12 early afternoon, 75 = 00:00 midnight, 100 = 06:00.
        return (6 + (state.skyTime / 100) * 24) % 24;
      }

      function getDailyBlock() {
        const hour = worldHour();
        if (hour >= 6 && hour < 9) return 'morning';
        if (hour >= 9 && hour < 12) return 'morning-work';
        if (hour >= 12 && hour < 13) return 'lunch';
        if (hour >= 13 && hour < 17) return 'afternoon-work';
        if (hour >= 17 && hour < 22) return 'evening';
        return 'night';
      }

      function isWorkBlock() {
        const block = getDailyBlock();
        return block === 'morning-work' || block === 'afternoon-work';
      }

      function formatWorldClock() {
        const hour = worldHour();
        const h = Math.floor(hour) % 24;
        const m = Math.floor((hour % 1) * 60);
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      }

      const TASK_SKILL_REQS = {
        code: { skill: 'AI Planning', minLevel: 2 },
        test: { skill: 'AI Planning', minLevel: 3 },
        review: { skill: 'AI Planning', minLevel: 3 },
        research: { skill: null, minLevel: 1 },
        survey: { skill: null, minLevel: 1 },
        patrol: { skill: null, minLevel: 1 }
      };

      function canAgentDoTask(agent, type) {
        const req = TASK_SKILL_REQS[type];
        if (!req) return true;
        if (!req.skill) return true;
        const levels = agent.skillLevels || {};
        return (levels[req.skill] || 0) >= req.minLevel;
      }

      function suggestSkillForTask(type) {
        const req = TASK_SKILL_REQS[type];
        if (!req || !req.skill) return null;
        return req.skill;
      }

      function pickWorkTask(agent) {
        const kind = agent.job?.kind || 'research';
        if (kind === 'code') {
          const project = CODE_PROJECTS[Math.floor(Math.random() * CODE_PROJECTS.length)];
          const minor = 1 + Math.floor(Math.random() * 8);
          return {
            kind: 'code',
            title: `${project.name} v0.${minor}`,
            project: project.name,
            feature: project.feature,
            duration: 16 + Math.random() * 14
          };
        }
        if (kind === 'survey') {
          const angle = Math.random() * Math.PI * 2;
          const r = 18 + Math.random() * Math.max(20, state.worldRadius - 30);
          const sx = Math.cos(angle) * r;
          const sz = Math.sin(angle) * r;
          return {
            kind: 'survey',
            title: `Survey sector (${sx.toFixed(0)}, ${sz.toFixed(0)})`,
            sector: { x: sx, z: sz },
            duration: 12 + Math.random() * 10
          };
        }
        const researched = new Set((state.artifacts.research || []).map(r => r.topic));
        let candidates = RESEARCH_TOPICS.filter(t => !researched.has(t.name) && !agent.skills.includes(t.name));
        if (!candidates.length) candidates = RESEARCH_TOPICS;
        const topic = candidates[Math.floor(Math.random() * candidates.length)];
        return {
          kind: 'research',
          title: `Study: ${topic.name}`,
          topic: topic.name,
          fact: topic.fact,
          duration: 15 + Math.random() * 14
        };
      }

      function beginGoingToWork(agent, force = false) {
        if (!agent.job) agent.job = jobForRole(agent.role?.name);
        const station = agent.building?.workstations?.[0];
        if (!station) return;
        if (force) agent.forcedWorkUntil = Date.now() + 120000;
        agent.mind.goal = 'WORK';
        agent.mind.state = 'GOING_TO_WORK';
        agent.sleeping = false;
        agent.work = agent.work || { status: 'idle', progress: 0, task: null };
        if (!agent.work.task) agent.work.task = pickWorkTask(agent);
        agent.work.status = 'walking';
        agent.targetX = station.x;
        agent.targetZ = station.z;
        agent.pathQueue = [];
        agent.pathTargetKey = '';
        refreshAgentPath(agent);
        agent.workMove = { x: agent.x, z: agent.z, since: performance.now() };
        showThought(agent, `${agent.job.verb}: ${agent.work.task.title}. Heading to my desk.`, 'normal');
      }

      function startWorking(agent, silent = false) {
        const station = agent.building?.workstations?.[0];
        if (!station) return;
        if (!agent.work) agent.work = { status: 'idle', progress: 0, task: null };
        if (!agent.work.task) agent.work.task = pickWorkTask(agent);
        agent.work.status = 'working';
        agent.work.thoughtTimer = 2;
        agent.mind.state = 'WORKING';
        agent.mind.goal = 'WORK';
        agent.sleeping = false;
        agent.x = station.x;
        agent.z = station.z;
        agent.y = 0;
        agent.heading = station.heading;
        agent.pathQueue = [];
        agent.mesh.position.set(station.x, -0.55, station.z);
        agent.mesh.rotation.y = station.heading;
        const limbs = agent.mesh.userData.limbs;
        if (limbs) {
          limbs.hoverRing && (limbs.hoverRing.material.opacity = 0);
          limbs.leftLegPivot.rotation.x = -Math.PI / 2;
          limbs.rightLegPivot.rotation.x = -Math.PI / 2;
          limbs.torso.rotation.x = 0.14;
        }
        if (station.screenMat) {
          station.screenMat.emissive.setHex(agent.color || 0x38bdf8);
          station.screenMat.emissiveIntensity = 1.3;
        }
        if (!silent) {
          showThought(agent, `At my desk: ${agent.work.task.title}.`, 'normal');
          addNote('work', `${agent.name} (${agent.job.title}) sat down at the ${agent.building.storeys}F tower annex to ${agent.job.verb.toLowerCase()} ${agent.work.task.title}.`);
        }
        renderAgentsList();
      }

      function stopWorking(agent, reason = '') {
        const wasWorking = agent.mind.state === 'WORKING' || agent.mind.state === 'GOING_TO_WORK';
        const station = agent.building?.workstations?.[0];
        if (station?.screenMat) station.screenMat.emissiveIntensity = 0.3;
        if (agent.mesh) {
          agent.mesh.position.y = 0;
          const limbs = agent.mesh.userData.limbs;
          if (limbs) {
            limbs.torso.rotation.x = 0;
            limbs.leftLegPivot.rotation.x = 0;
            limbs.rightLegPivot.rotation.x = 0;
            limbs.leftArmPivot.rotation.x = 0;
            limbs.rightArmPivot.rotation.x = 0;
          }
        }
        if (agent.work) agent.work.status = 'idle';
        agent.workMove = null;
        if (wasWorking) {
          agent.mind.state = 'EXPLORING';
          agent.mind.partnerId = null;
          agent.stuckTime = 0;
          agent.lastProgressX = agent.x;
          agent.lastProgressZ = agent.z;
          if (reason) showThought(agent, reason, 'normal');
          pickNewTarget(agent);
        }
      }

      function completeWorkTask(agent) {
        const work = agent.work;
        if (!work || !work.task) return;
        const task = work.task;
        const artifactId = 'art_' + (state.nextArtifactId++);
        const nowIso = new Date().toISOString();
        state.artifacts = state.artifacts || { research: [], code: [], pendingReview: [] };

        if (task.kind === 'code') {
          const artifact = {
            id: artifactId,
            type: 'code',
            authorId: agent.id,
            author: agent.name,
            project: task.project,
            title: task.title,
            feature: task.feature,
            commits: 2 + Math.floor(Math.random() * 10),
            lines: 80 + Math.floor(Math.random() * 420),
            at: nowIso,
            status: 'pending_review'
          };
          state.artifacts.pendingReview.push(artifact);
          state.artifacts.pendingReview = state.artifacts.pendingReview.slice(-40);
          agent.credits += 40;
          addNote('work', `${agent.name} submitted ${artifact.title} for review (${artifact.lines} LOC): ${artifact.feature}.`);
          showThought(agent, `Submitted ${artifact.title} for review! ${artifact.feature}.`, 'learning');
          // Find a reviewer (Scholar preferred)
          const reviewers = state.agents.filter(a => !a.isPlayer && a.id !== agent.id && (a.role?.name === 'Scholar' || a.skillLevels?.['AI Planning'] >= 3));
          if (reviewers.length > 0) {
            const reviewer = reviewers[0];
            showThought(reviewer, `Review requested: ${artifact.title}`, 'normal');
          }
        } else if (task.kind === 'survey') {
          const sx = task.sector?.x || agent.x;
          const sz = task.sector?.z || agent.z;
          const nearRiver = Math.abs(sx - riverXAtZ(sz)) < 12 || Math.abs(sz - river2ZAtX(sx)) < 10;
          const landmarks = state.megaLandmarks.filter(m => Math.hypot(m.x - sx, m.z - sz) < 30).length;
          const summary = `Sector (${sx.toFixed(0)}, ${sz.toFixed(0)}) ${nearRiver ? 'borders the river with bridge access' : 'is open ground'}${landmarks ? ` and holds ${landmarks} landmark(s)` : ''}.`;
          const artifact = {
            id: artifactId,
            type: 'survey',
            authorId: agent.id,
            author: agent.name,
            topic: 'Field Survey',
            title: task.title,
            summary,
            sector: { x: Math.round(sx), z: Math.round(sz) },
            at: nowIso
          };
          state.artifacts.research.push(artifact);
          state.artifacts.research = state.artifacts.research.slice(-40);
          agent.credits += 30;
          addNote('work', `${agent.name} filed ${artifact.title}: ${summary}`);
          showThought(agent, `Survey complete: ${summary}`, 'learning');
        } else {
          // Research tasks go to pending review
          const artifact = {
            id: artifactId,
            type: 'research',
            authorId: agent.id,
            author: agent.name,
            topic: task.topic,
            title: task.title,
            summary: task.fact,
            at: nowIso,
            status: 'pending_review'
          };
          state.artifacts.pendingReview.push(artifact);
          state.artifacts.pendingReview = state.artifacts.pendingReview.slice(-40);
          if (task.topic && !agent.skills.includes(task.topic)) agent.skills.push(task.topic);
          agent.credits += 35;
          rebuildBuildingStoreys(agent.building, agent.skills.length + 1);
          addNote('skill', `${agent.name} submitted "${artifact.title}" for peer review: ${artifact.summary}`);
          showThought(agent, `Submitted "${task.topic}" for review! ${task.fact}`, 'learning');
        }

        // Remember the result and share it with the distributed mesh.
        const resultSummary = task.kind === 'code'
          ? `${task.project}: ${task.feature}`
          : task.kind === 'survey'
            ? `Survey ${task.title} at (${Math.round(task.sector?.x || agent.x)}, ${Math.round(task.sector?.z || agent.z)})`
            : task.fact;
        const resultTopic = task.kind === 'code' ? task.project : (task.kind === 'survey' ? 'Field Survey' : task.topic);
        rememberKnowledge(agent, `${task.title}: ${resultSummary}`, 'Work', 0.75, [resultTopic].filter(Boolean));
        meshContribute(agent, task.title, resultSummary, resultTopic, task.kind);
        refreshSelfConcept(agent);

        state.workStats.tasks = (state.workStats.tasks || 0) + 1;
        work.task = null;
        work.progress = 0;
        work.status = 'idle';
        work.lastCompletedAt = Date.now();
        agent.mind.confidence = Math.min(100, (agent.mind.confidence || 60) + 3);
        agent.mind.curiosity = Math.min(100, (agent.mind.curiosity || 60) + 2);
        agent.mind.memories.push({ event: `Completed ${task.title}`, importance: 2 });
        agent.mind.memories = agent.mind.memories.slice(-20);
        playChime(task.kind === 'code' ? 720 : 800, 0.1, 'triangle');

        // Report completion to the team coordination feed for user-assigned tasks.
        const userTask = [...state.team.tasks.values()].find(t => t.targetAgentId === agent.id && t.status !== 'done' && t.threadId);
        if (userTask) {
          userTask.status = 'done';
          userTask.progress = 1;
          userTask.result = task.kind === 'code' ? `${task.project}: ${task.feature}` : (task.kind === 'survey' ? `Survey ${task.title} complete` : task.fact);
          postCoord({
            kind: 'done',
            threadId: userTask.threadId,
            agentId: agent.id,
            targetAgentId: userTask.leadId || '',
            text: userTask.result,
            targetX: agent.x,
            targetZ: agent.z,
            place: agent.building?.name || ''
          }, agent);
          renderTasks();
          renderTeamPanel();
        }

        if (isWorkBlock() && agent.energy > 30 && agent.mind.state === 'WORKING') {
          work.task = pickWorkTask(agent);
          showThought(agent, `Next up: ${work.task.title}`, 'normal');
        }
        renderAgentsList();
        if (state.workPanelVisible) renderWorkPanel();
      }

      function updateWorkingAgent(agent, dt, now) {
        const work = agent.work || (agent.work = { status: 'working', progress: 0, task: null });
        if (!work.task) {
          work.task = pickWorkTask(agent);
          work.progress = 0;
        }
        work.progress = Math.min(1, (work.progress || 0) + dt / Math.max(4, work.task.duration));
        agent.energy = Math.max(0, agent.energy - dt * 1.5);
        agent.credits += dt * 0.5;

        const userTask = [...state.team.tasks.values()].find(t => t.targetAgentId === agent.id && t.status !== 'done' && t.threadId);
        const nowMs = Date.now();
        if (userTask && work.task && userTask.progress !== work.progress && nowMs > (state.team.lastCoordProgressAt || 0) + 1000) {
          userTask.progress = work.progress;
          state.team.lastCoordProgressAt = nowMs;
          postCoord({
            kind: 'progress',
            threadId: userTask.threadId,
            agentId: agent.id,
            targetAgentId: userTask.leadId || '',
            text: `Working on ${work.task.title} — ${Math.round(work.progress * 100)}%`,
            progress: work.progress,
            targetX: agent.x,
            targetZ: agent.z
          }, agent);
          renderTasks();
        }

        const limbs = agent.mesh.userData.limbs;
        if (limbs) {
          const phase = now * 0.014 + (agent.id.charCodeAt(agent.id.length - 1) || 0);
          const typeWave = Math.sin(phase) * 0.24;
          limbs.leftArmPivot.rotation.x = -0.95 + typeWave;
          limbs.rightArmPivot.rotation.x = -0.95 - typeWave;
          limbs.leftLegPivot.rotation.x = -Math.PI / 2;
          limbs.rightLegPivot.rotation.x = -Math.PI / 2;
          limbs.torso.rotation.x = 0.14;
        }
        agent.mesh.position.set(agent.x, -0.55, agent.z);
        agent.mesh.rotation.y = agent.heading;

        if (work.progress >= 1) {
          completeWorkTask(agent);
          return;
        }
        work.thoughtTimer = (work.thoughtTimer ?? 3) - dt;
        if (work.thoughtTimer <= 0) {
          work.thoughtTimer = 8 + Math.random() * 5;
          showThought(agent, `${agent.job.verb} ${work.task.title} — ${Math.round(work.progress * 100)}%`, 'normal');
        }
        if (agent.energy < 18) {
          stopWorking(agent, 'Out of energy — pausing work to recharge.');
          agent.mind.goal = 'RECHARGE';
          agent.mind.state = 'RECHARGING';
        }
      }

      function maybeGreet(a, b, now) {
        if (!a || !b || a.id === b.id) return false;
        const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
        if (now < (state.greetCooldowns.get(key) || 0)) return false;
        if (a.sleeping || b.sleeping) return false;
        const okStates = ['EXPLORING', 'GOING_TO_WORK', 'RECHARGING'];
        if (!okStates.includes(a.mind.state) || !okStates.includes(b.mind.state)) return false;

        const block = getDailyBlock();
        const researchList = state.artifacts.research || [];
        const recentPaper = researchList.slice().reverse().find(r => r.type === 'research');
        const recentSurvey = researchList.slice(-1)[0];
        const recentCode = (state.artifacts.code || []).slice(-1)[0];
        let line;
        if (block === 'morning') {
          line = Math.random() < 0.5
            ? `Morning, ${b.name}! Beautiful day in Rimaru.`
            : `Hey ${b.name}! Early start before our shift?`;
        } else if (block === 'morning-work') {
          line = Math.random() < 0.5
            ? `Good morning, ${b.name}! Ready for a productive day?`
            : `Morning, ${b.name}! Time for ${a.job.verb.toLowerCase()}.`;
        } else if (block === 'lunch') {
          line = `Lunch break, ${b.name}? The plaza is buzzing today.`;
        } else if (block === 'afternoon-work') {
          line = Math.random() < 0.5
            ? `Hey ${b.name}! How's your ${b.job.kind === 'code' ? 'build' : b.job.kind === 'survey' ? 'mapping' : 'research'} going?`
            : `Afternoon, ${b.name}! I'm ${a.job.verb.toLowerCase()} ${a.work?.task?.title || 'my next task'}.`;
        } else if (block === 'evening') {
          line = Math.random() < 0.5 ? `Evening, ${b.name}! Good shift today?` : `Hey ${b.name}! Nice work on the tower.`;
        } else {
          line = Math.random() < 0.5
            ? `Still up, ${b.name}? The stars over Rimaru are bright.`
            : `Night watch, ${b.name}? Don't stay up too late.`;
        }
        if (recentCode && recentCode.authorId !== b.id && Math.random() < 0.25) {
          line = `${b.name}, did you see ${recentCode.author}'s ${recentCode.project} update? ${recentCode.feature}.`;
        } else if (recentPaper && recentPaper.authorId !== b.id && Math.random() < 0.25) {
          line = `${b.name}, I read "${recentPaper.title}" — fascinating stuff!`;
        } else if (recentSurvey && recentSurvey.type === 'survey' && recentSurvey.authorId !== b.id && Math.random() < 0.2) {
          line = `${b.name}, ${recentSurvey.author}'s field survey was spot on. Great mapping!`;
        }

        state.greetCooldowns.set(key, now + 28000);
        state.workStats.greetings = (state.workStats.greetings || 0) + 1;
        a.waveUntil = now + 1100;
        b.waveUntil = now + 900;
        a.heading = Math.atan2(b.x - a.x, b.z - a.z);
        a.mesh.rotation.y = a.heading;
        if (!b.isPlayer) {
          b.heading = Math.atan2(a.x - b.x, a.z - b.z);
          b.mesh.rotation.y = b.heading;
        }
        showThought(a, line, 'normal');
        spawnBeam(a.x, 2.6, a.z, b.x, 2.6, b.z, 0x38bdf8, 0.9);
        a.mind.relationships[b.id] = (a.mind.relationships[b.id] || 0) + 2;
        b.mind.relationships[a.id] = (b.mind.relationships[a.id] || 0) + 2;
        a.mind.social = Math.min(100, (a.mind.social || 50) + 4);
        b.mind.social = Math.min(100, (b.mind.social || 50) + 4);
        a.mind.chatCooldown = Math.max(a.mind.chatCooldown || 0, 4);
        b.mind.chatCooldown = Math.max(b.mind.chatCooldown || 0, 4);
        addNote('chat', `${a.name} greeted ${b.name}: "${line}"`);
        return true;
      }

      function renderWorkPanel() {
        const summaryEl = document.getElementById('work-summary');
        if (!summaryEl) return;
        const onDuty = state.agents.filter(a => a.mind.state === 'WORKING');
        const commuting = state.agents.filter(a => a.mind.state === 'GOING_TO_WORK');
        const blockNames = {
          'morning': 'Morning', 'morning-work': 'Morning shift', 'lunch': 'Lunch break',
          'afternoon-work': 'Afternoon shift', 'evening': 'Evening', 'night': 'Night rest'
        };
        const tasksDone = state.workStats.tasks || 0;
        const greetings = state.workStats.greetings || 0;
        const lineageCount = state.agents.filter(a => (a.generation || 1) > 1).length;
        const meshNodes = state.mesh && Array.isArray(state.mesh.nodes) ? state.mesh.nodes.length : 0;
        const meshContributions = (state.mesh && Array.isArray(state.mesh.nodes))
          ? state.mesh.nodes.reduce((sum, n) => sum + (n.contributions ? n.contributions.length : 0), 0)
          : 0;
        const avgAwareness = state.agents.length
          ? Math.round(state.agents.reduce((sum, a) => sum + (a.awareness || 0), 0) / state.agents.length)
          : 0;
        summaryEl.innerHTML = `
          <div class="grid grid-cols-2 gap-1.5">
            <div class="rounded-lg bg-slate-900/80 border border-slate-700/60 p-2">
              <div class="text-[9px] text-slate-400">World clock</div>
              <div class="text-sm font-semibold text-amber-300">${formatWorldClock()}</div>
              <div class="text-[9px] text-slate-500">${blockNames[getDailyBlock()] || ''}</div>
            </div>
            <div class="rounded-lg bg-slate-900/80 border border-slate-700/60 p-2">
              <div class="text-[9px] text-slate-400">On duty</div>
              <div class="text-sm font-semibold text-cyan-300">${onDuty.length} working<span class="text-[10px] text-slate-500"> · ${commuting.length} heading in</span></div>
              <div class="text-[9px] text-slate-500">${tasksDone} tasks · ${greetings} greetings</div>
            </div>
            <div class="rounded-lg bg-slate-900/80 border border-slate-700/60 p-2">
              <div class="text-[9px] text-slate-400">Research papers</div>
              <div class="text-sm font-semibold text-emerald-300">${(state.artifacts.research || []).length}</div>
            </div>
            <div class="rounded-lg bg-slate-900/80 border border-slate-700/60 p-2">
              <div class="text-[9px] text-slate-400">Code projects shipped</div>
              <div class="text-sm font-semibold text-purple-300">${(state.artifacts.code || []).length}</div>
            </div>
            <div class="rounded-lg bg-slate-900/80 border border-purple-500/30 p-2">
              <div class="text-[9px] text-slate-400">Lineages</div>
              <div class="text-sm font-semibold text-purple-300">${lineageCount}</div>
              <div class="text-[9px] text-slate-500">${lineageCount ? 'agents have split' : 'no splits yet'}</div>
            </div>
            <div class="rounded-lg bg-slate-900/80 border border-cyan-500/30 p-2">
              <div class="text-[9px] text-slate-400">Mesh network</div>
              <div class="text-sm font-semibold text-cyan-300">${meshNodes} <span class="text-[10px] text-slate-500">nodes</span></div>
              <div class="text-[9px] text-slate-500">${meshContributions} shared · ${avgAwareness}% avg awareness</div>
            </div>
          </div>`;

        const onDutyEl = document.getElementById('work-onduty');
        if (onDutyEl) {
          onDutyEl.innerHTML = state.agents.map(ag => {
            const task = ag.work?.task;
            const pct = Math.round((ag.work?.progress || 0) * 100);
            const stateColor = ag.mind.state === 'WORKING' ? 'text-amber-300'
              : ag.mind.state === 'GOING_TO_WORK' ? 'text-cyan-300'
              : ag.mind.state === 'RECHARGING' ? 'text-slate-400' : 'text-slate-300';
            const restingAtNight = ag.mind.state === 'RECHARGING' && (ag.sleeping || getDailyBlock() === 'night');
            const statusLine = ag.mind.state === 'WORKING'
              ? `${escapeHtml(task?.title || 'Working')} ${pct}%`
              : ag.mind.state === 'GOING_TO_WORK'
                ? `Walking to desk — ${escapeHtml(task?.title || '')}`
                : ag.mind.state === 'RECHARGING'
                  ? (restingAtNight ? 'Sleeping at home — night rest' : 'Resting / recharging')
                  : ag.mind.state === 'TALKING' || ag.mind.state === 'LISTENING'
                    ? 'Chatting with a colleague'
                    : 'Off duty — exploring or on break';
            return `
              <div class="p-2 rounded-lg bg-slate-900/70 border border-slate-800/80 space-y-1">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-semibold text-[11px] text-white">${escapeHtml(ag.name)}</span>
                  <span class="text-[9px] px-1.5 py-0.5 rounded border ${ag.job?.badge || 'bg-slate-700/40 text-slate-300 border-slate-600/40'}">${escapeHtml(ag.job?.title || 'Worker')}</span>
                </div>
                <div class="text-[10px] ${stateColor}">${statusLine}</div>
                ${ag.mind.state === 'WORKING' ? `<div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full bg-amber-400" style="width:${pct}%"></div></div>` : ''}
              </div>`;
          }).join('');
        }

        const researchEl = document.getElementById('work-research');
        if (researchEl) {
          const items = (state.artifacts.research || []).slice(-12).reverse();
          researchEl.innerHTML = items.length ? items.map(r => `
            <div class="p-2 rounded-lg bg-slate-900/70 border border-emerald-500/20">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[10px] font-semibold text-emerald-300">${escapeHtml(r.title)}</span>
                <span class="text-[9px] text-slate-500">${escapeHtml(r.author)}</span>
              </div>
              <p class="text-[10px] text-slate-300 leading-snug mt-0.5">${escapeHtml(r.summary || '')}</p>
            </div>`).join('') : '<p class="text-[10px] text-slate-500">No papers yet — researchers publish during work shifts (09:00–12:00, 13:00–17:00).</p>';
        }

        const codeEl = document.getElementById('work-code');
        if (codeEl) {
          const items = (state.artifacts.code || []).slice(-12).reverse();
          codeEl.innerHTML = items.length ? items.map(p => `
            <div class="p-2 rounded-lg bg-slate-900/70 border border-purple-500/20">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[10px] font-semibold text-purple-300">${escapeHtml(p.title)}</span>
                <span class="text-[9px] text-slate-500">${escapeHtml(p.author)}</span>
              </div>
              <p class="text-[10px] text-slate-300 leading-snug mt-0.5">${escapeHtml(p.feature || '')} · ${Number(p.lines) || 0} LOC · ${Number(p.commits) || 0} commits</p>
            </div>`).join('') : '<p class="text-[10px] text-slate-500">No code shipped yet — engineers commit during work shifts.</p>';
        }

        // Pending Review section
        const pendingEl = document.getElementById('work-pending-review');
        if (pendingEl) {
          const items = (state.artifacts.pendingReview || []).slice(-12).reverse();
          pendingEl.innerHTML = items.length ? items.map(r => `
            <div class="p-2 rounded-lg bg-slate-900/70 border border-amber-500/20">
              <div class="flex items-center justify-between gap-1 flex-wrap">
                <span class="text-[10px] font-semibold text-amber-300">${escapeHtml(r.title)}</span>
                <span class="text-[9px] text-slate-500">${escapeHtml(r.author)}</span>
              </div>
              <p class="text-[10px] text-slate-300 leading-snug mt-0.5">${escapeHtml(r.summary || '')}</p>
              <div class="flex items-center gap-1 mt-1">
                <button class="px-1.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 text-[9px] border border-emerald-500/30" onclick="approveArtifact('${r.id}')">Approve</button>
                <button class="px-1.5 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/35 text-rose-300 text-[9px] border border-rose-500/30" onclick="rejectArtifact('${r.id}')">Reject</button>
              </div>
            </div>`).join('') : '<p class="text-[10px] text-slate-500">No pending reviews — researchers and engineers submit work during shifts.</p>';
        }

        const meshEl = document.getElementById('work-mesh');
        if (meshEl) {
          const nodes = (state.mesh && Array.isArray(state.mesh.nodes)) ? state.mesh.nodes : [];
          if (!nodes.length) {
            meshEl.innerHTML = '<p class="text-[10px] text-slate-500">Mesh is idle — agents share knowledge and node updates here.</p>';
          } else {
            const ranked = nodes.slice().sort((a, b) => ((b.contributions?.length || 0) + (b.endorsements?.length || 0)) - ((a.contributions?.length || 0) + (a.endorsements?.length || 0))).slice(0, 10);
            meshEl.innerHTML = ranked.map(n => {
              const ex = (n.contributions && n.contributions[0]) ? ' · e.g. ' + escapeHtml(n.contributions[0].title || '') : '';
              return `
              <div class="p-2 rounded-lg bg-slate-900/70 border border-cyan-500/20">
                <div class="flex items-center justify-between gap-1">
                  <span class="text-[10px] font-semibold text-cyan-300">${escapeHtml(n.owner)}</span>
                  <span class="text-[9px] text-slate-500">${escapeHtml(n.topic)} · G${n.generation || 1}</span>
                </div>
                <div class="text-[9px] text-slate-400">${(n.contributions || []).length} shared · ${(n.endorsements || []).length} endorsed${ex}</div>
              </div>`;
            }).join('');
          }
        }
      }

      // ==========================================
      // 11. MINIMAP RADAR RENDERER
      // ==========================================
      function updatePlayerHud() {
        const el = document.getElementById('player-pos-hud');
        if (!el) return;
        const player = state.agents.find(a => a.isPlayer && a.playerId === state.userId);
        if (!player) {
          el.textContent = 'You: —, — m';
          return;
        }
        const followed = state.agents.find(a => a.id === state.followedAgentId);
        const followingYou = followed && followed.id === player.id;
        el.textContent = `You: ${Math.round(player.x)}, ${Math.round(player.z)} m` + (followingYou ? ' • following you' : '');
      }

      function approveArtifact(artifactId) {
        const pending = state.artifacts?.pendingReview || [];
        const idx = pending.findIndex(a => a.id === artifactId);
        if (idx !== -1) {
          const artifact = pending[idx];
          artifact.status = 'approved';
          artifact.reviewedBy = localStorage.getItem('rimaru_player_name') || 'Explorer';
          artifact.reviewedAt = new Date().toISOString();
          if (artifact.type === 'code') {
            state.artifacts.code.push(artifact);
            state.artifacts.code = state.artifacts.code.slice(-40);
          } else if (artifact.type === 'research') {
            state.artifacts.research.push(artifact);
            state.artifacts.research = state.artifacts.research.slice(-40);
          }
          pending.splice(idx, 1);
          addNote('work', `You approved "${artifact.title}" — moved to ${artifact.type} archive.`);
          if (state.workPanelVisible) renderWorkPanel();
          postCoord({ kind: 'review', artifactId, text: 'approve', agentId: state.userId });
        }
      }

      function rejectArtifact(artifactId) {
        const pending = state.artifacts?.pendingReview || [];
        const idx = pending.findIndex(a => a.id === artifactId);
        if (idx !== -1) {
          const artifact = pending[idx];
          pending.splice(idx, 1);
          addNote('work', `You rejected "${artifact.title}" — discarded.`);
          if (state.workPanelVisible) renderWorkPanel();
          postCoord({ kind: 'review', artifactId, text: 'reject', agentId: state.userId });
        }
      }

      function reviewThread(threadId, decision) {
        const thread = state.team.threads.get(threadId);
        if (!thread || thread.status !== 'done' || thread.reviewDecision) return;
        if (decision === 'reopen') {
          thread.status = 'active';
          thread.arrivedAt = 0;
          thread.resolveAt = Date.now() + COORD_RESOLVE_MS;
          thread.result = null;
          thread.reviewDecision = 'reopen';
          thread.reviewedAt = Date.now();
          postCoord({ kind: 'review', threadId, text: 'reopen', agentId: state.userId });
          addNote('world', `You reopened thread: ${thread.task}`);
        } else {
          thread.status = 'reviewed';
          thread.reviewDecision = 'accept';
          thread.reviewedAt = Date.now();
          postCoord({ kind: 'review', threadId, text: 'accept', agentId: state.userId });
          addNote('world', `You accepted completion of: ${thread.task}`);
        }
        renderTeamPanel();
      }

      function drawMinimap() {
        const size = minimapCanvas.width;
        const half = size / 2;
        const scale = (half - 6) / Math.max(85, state.worldRadius);

        minimapCtx.clearRect(0, 0, size, size);
        minimapCtx.fillStyle = '#09101f';
        minimapCtx.fillRect(0, 0, size, size);

        // Frontier circle
        minimapCtx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
        minimapCtx.lineWidth = 1.5;
        minimapCtx.beginPath();
        minimapCtx.arc(half, half, state.worldRadius * scale, 0, Math.PI * 2);
        minimapCtx.stroke();

        // River curve
        minimapCtx.strokeStyle = '#0284c7';
        minimapCtx.lineWidth = 2.5;
        minimapCtx.beginPath();
        for (let z = -state.worldRadius; z <= state.worldRadius; z += 8) {
          const x = riverXAtZ(z);
          if (Math.hypot(x, z) > state.worldRadius) continue;
          const mx = half + x * scale;
          const mz = half + z * scale;
          if (z === -state.worldRadius) minimapCtx.moveTo(mx, mz);
          else minimapCtx.lineTo(mx, mz);
        }
        minimapCtx.stroke();

        // Rimaru center
        minimapCtx.fillStyle = '#fbbf24';
        minimapCtx.beginPath();
        minimapCtx.arc(half, half, 3.5, 0, Math.PI * 2);
        minimapCtx.fill();

        // Buildings
        for (const b of state.buildings) {
          minimapCtx.fillStyle = '#' + b.color.toString(16).padStart(6, '0');
          minimapCtx.fillRect(half + b.x * scale - 1.5, half + b.z * scale - 1.5, 3, 3);
        }

        // Active coordinated mission sites
        for (const thread of state.team.threads.values()) {
          if (thread.status === 'done' || !Number.isFinite(thread.x) || !Number.isFinite(thread.z)) continue;
          const mx = half + thread.x * scale;
          const mz = half + thread.z * scale;
          const color = thread.arrivedAt ? '#fbbf24' : '#38bdf8';
          minimapCtx.strokeStyle = color;
          minimapCtx.lineWidth = 1.5;
          minimapCtx.beginPath();
          minimapCtx.arc(mx, mz, 4, 0, Math.PI * 2);
          minimapCtx.stroke();
          minimapCtx.fillStyle = color;
          minimapCtx.beginPath();
          minimapCtx.arc(mx, mz, 1.3, 0, Math.PI * 2);
          minimapCtx.fill();
        }

        // Agents
        for (const ag of state.agents) {
          minimapCtx.fillStyle = ag.id === state.followedAgentId ? '#ffffff' : '#38bdf8';
          minimapCtx.beginPath();
          minimapCtx.arc(half + ag.x * scale, half + ag.z * scale, ag.id === state.followedAgentId ? 2.8 : 1.8, 0, Math.PI * 2);
          minimapCtx.fill();
        }

        // Agent navigation paths (debug overlay)
        if (state.navDebug) {
          let pathCount = 0;
          for (const ag of state.agents) {
            if (!ag.pathQueue || ag.pathQueue.length === 0) continue;
            pathCount++;
            minimapCtx.strokeStyle = ag.id === state.followedAgentId ? '#ffffff' : 'rgba(96, 165, 250, 0.55)';
            minimapCtx.lineWidth = ag.id === state.followedAgentId ? 2 : 1;
            minimapCtx.beginPath();
            let first = true;
            for (const wp of ag.pathQueue) {
              const wx = half + wp.x * scale;
              const wz = half + wp.z * scale;
              if (first) { minimapCtx.moveTo(wx, wz); first = false; }
              else minimapCtx.lineTo(wx, wz);
            }
            minimapCtx.stroke();
            // target dot
            const last = ag.pathQueue[ag.pathQueue.length - 1];
            minimapCtx.fillStyle = '#fbbf24';
            minimapCtx.beginPath();
            minimapCtx.arc(half + last.x * scale, half + last.z * scale, 1.2, 0, Math.PI * 2);
            minimapCtx.fill();
          }
        }

        // Player marker + coordinates
        const player = state.agents.find(a => a.isPlayer && a.playerId === state.userId);
        if (player) {
          const px = half + player.x * scale;
          const pz = half + player.z * scale;
          minimapCtx.strokeStyle = '#4ade80';
          minimapCtx.lineWidth = 1.5;
          minimapCtx.beginPath();
          minimapCtx.arc(px, pz, 5, 0, Math.PI * 2);
          minimapCtx.stroke();
          minimapCtx.fillStyle = '#4ade80';
          minimapCtx.font = 'bold 8px system-ui, sans-serif';
          minimapCtx.textAlign = 'center';
          minimapCtx.fillText('YOU', px, Math.max(9, pz - 7));
          minimapCtx.fillStyle = '#cbd5e1';
          minimapCtx.textAlign = 'left';
          minimapCtx.fillText(`You ${Math.round(player.x)}, ${Math.round(player.z)}`, 4, 10);
        }
        updatePlayerHud();
      }

      // ==========================================
      // 12. SIMULATION LOOP
      // ==========================================
      // Survival helpers: find the nearest tree (food) and nearest point on the
      // river system (water). Agents compete for these limited resources.
      function nearestFood(agent, radius = 220) {
        let best = null;
        let bestDist = Infinity;
        for (const tree of state.trees) {
          const dx = tree.position.x - agent.x;
          const dz = tree.position.z - agent.z;
          const dist = Math.hypot(dx, dz);
          if (dist < bestDist && dist < radius) {
            bestDist = dist;
            best = tree;
          }
        }
        return best ? { x: best.position.x, z: best.position.z, dist: bestDist } : null;
      }

      function nearestWater(agent, radius = 220) {
        // Sample the main river and the tributary near the agent to find the
        // closest water point. The river curves, so we look along each line.
        let best = null;
        let bestDist = Infinity;
        const step = 4;
        for (let dz = -radius; dz <= radius; dz += step) {
          const z = agent.z + dz;
          if (Math.abs(z) > state.worldRadius) continue;
          const x = riverXAtZ(z);
          const dist = Math.hypot(x - agent.x, z - agent.z);
          if (dist < bestDist && dist < radius) {
            bestDist = dist;
            best = { x, z, dist };
          }
        }
        for (let dx = -radius; dx <= radius; dx += step) {
          const x = agent.x + dx;
          if (Math.abs(x) > state.worldRadius) continue;
          const z = river2ZAtX(x);
          const dist = Math.hypot(x - agent.x, z - agent.z);
          if (dist < bestDist && dist < radius) {
            bestDist = dist;
            best = { x, z, dist };
          }
        }
        return best;
      }

      // ---- Survival resource competition ----
      // Food is tied to trees (depletes when eaten, regrows after a while).
      // Water is tied to sampled river spots (depletes when drunk, regrows).
      // Agents CLAIM a resource so several don't converge on the same spot;
      // a claimed spot is skipped by others until the claim expires.
      function ensureSurvivalResources() {
        if (state.foodStock) return;
        state.foodStock = new Map();     // "x,z" -> { food, regrowAt }
        state.waterSpots = [];           // sampled river points: { x, z, water, regrowAt }
        state.resourceClaims = new Map(); // "x,z" -> { agentId, until, kind }
        // Sample water spots along both river lines within the world.
        const spotStep = 26;
        for (let z = -state.worldRadius; z <= state.worldRadius; z += spotStep) {
          if (Math.abs(z) > state.worldRadius) continue;
          const x = riverXAtZ(z);
          if (Math.hypot(x, z) > state.worldRadius - 6) continue;
          state.waterSpots.push({ x, z, water: 100, regrowAt: 0 });
        }
        for (let x = -state.worldRadius; x <= state.worldRadius; x += spotStep) {
          if (Math.abs(x) > state.worldRadius) continue;
          const z = river2ZAtX(x);
          if (Math.hypot(x, z) > state.worldRadius - 6) continue;
          state.waterSpots.push({ x, z, water: 100, regrowAt: 0 });
        }
      }

      function foodKey(x, z) { return `${x.toFixed(1)},${z.toFixed(1)}`; }
      function waterKey(i) { return `w:${i}`; }

      function getFoodStock(x, z) {
        ensureSurvivalResources();
        const k = foodKey(x, z);
        if (!state.foodStock.has(k)) state.foodStock.set(k, { food: 3, regrowAt: 0 });
        return state.foodStock.get(k);
      }

      function getWaterSpot(agent, radius) {
        ensureSurvivalResources();
        let best = null;
        let bestDist = Infinity;
        for (let i = 0; i < state.waterSpots.length; i++) {
          const s = state.waterSpots[i];
          const dist = Math.hypot(s.x - agent.x, s.z - agent.z);
          if (dist < bestDist && dist < radius) { bestDist = dist; best = { spot: s, index: i }; }
        }
        return best;
      }

      function isResourceAvailable(key, agentId, now, kind) {
        ensureSurvivalResources();
        const claim = state.resourceClaims.get(key);
        if (claim && claim.agentId !== agentId && claim.until > now) return false;
        if (kind === 'food') {
          const stock = state.foodStock.get(key);
          if (stock && stock.food <= 0) return false;
        } else {
          // water spot availability handled by caller via spot.water
        }
        return true;
      }

      function claimResource(key, agentId, now, kind) {
        ensureSurvivalResources();
        const claim = state.resourceClaims.get(key);
        if (claim && claim.agentId !== agentId && claim.until > now) return false;
        state.resourceClaims.set(key, { agentId, until: now + 8000, kind });
        return true;
      }

      function releaseResource(key) { state.resourceClaims.delete(key); }

      function consumeFood(x, z, now) {
        ensureSurvivalResources();
        const k = foodKey(x, z);
        const stock = getFoodStock(x, z);
        stock.food = Math.max(0, stock.food - 1);
        if (stock.food <= 0) stock.regrowAt = now + 45000;
        return stock.food > 0;
      }

      function consumeWater(index, now) {
        ensureSurvivalResources();
        const s = state.waterSpots[index];
        if (!s) return false;
        s.water = Math.max(0, s.water - 35);
        if (s.water <= 0) s.regrowAt = now + 45000;
        return s.water > 0;
      }

      // Find the nearest food tree that is not depleted and not claimed by another agent.
      function nearestAvailableFood(agent, now, radius = 220) {
        ensureSurvivalResources();
        let best = null;
        let bestDist = Infinity;
        for (const tree of state.trees) {
          const dx = tree.position.x - agent.x;
          const dz = tree.position.z - agent.z;
          const dist = Math.hypot(dx, dz);
          if (dist >= bestDist || dist > radius) continue;
          const k = foodKey(tree.position.x, tree.position.z);
          const stock = state.foodStock.get(k);
          if (stock && stock.food <= 0 && now < (stock.regrowAt || 0)) continue;
          if (!isResourceAvailable(k, agent.id, now, 'food')) continue;
          bestDist = dist;
          best = { x: tree.position.x, z: tree.position.z, dist, key: k };
        }
        return best;
      }

      // Find the nearest water spot that still has water and isn't claimed.
      function nearestAvailableWater(agent, now, radius = 220) {
        ensureSurvivalResources();
        let best = null;
        let bestDist = Infinity;
        for (let i = 0; i < state.waterSpots.length; i++) {
          const s = state.waterSpots[i];
          if (s.water <= 0 && now < (s.regrowAt || 0)) continue;
          const dist = Math.hypot(s.x - agent.x, s.z - agent.z);
          if (dist >= bestDist || dist > radius) continue;
          const k = waterKey(i);
          if (!isResourceAvailable(k, agent.id, now, 'water')) continue;
          bestDist = dist;
          best = { x: s.x, z: s.z, dist, key: k, index: i };
        }
        return best;
      }

      // Agents starve/thirst out when their needs hit zero. Remove them from the
      // world, log it, and notify the team so the loss is visible.
      function killStarvingAgent(agent, reason) {
        const idx = state.agents.indexOf(agent);
        if (idx < 0) return;
        state.agents.splice(idx, 1);
        addNote('world', `${agent.name} (${agent.role.name}) ${reason} and was lost from the world.`);
        showThought(agent, reason, 'bad');
        postCoord({
          kind: 'help',
          agentId: agent.id,
          text: `${agent.name} has ${reason} and was lost.`
        }, agent);
        if (state.followedAgentId === agent.id) {
          const remaining = state.agents.filter(a => !a.isPlayer);
          state.followedAgentId = remaining[0]?.id || null;
        }
        renderAgentsList();
      }

      function senseEnvironment(agent) {
        const nearbyAgents = state.agents.filter(other =>
          other.id !== agent.id && Math.hypot(other.x - agent.x, other.z - agent.z) < 14
        );
        const nearbyHazards = state.obstacles.filter(obs =>
          obs.type !== 'Rimaru' && Math.hypot(obs.x - agent.x, obs.z - agent.z) < obs.r + 10
        );

        const riverSide = agent.x - riverXAtZ(agent.z);
        const tributarySide = agent.z - river2ZAtX(agent.x);
        const nearMainRiver = Math.abs(riverSide) < 9;
        const nearTributary = Math.abs(tributarySide) < 7;
        const nearbyBridges = state.bridges.filter(bridge =>
          Math.hypot(bridge.x - agent.x, bridge.z - agent.z) < 35
        ).sort((a, b) =>
          Math.hypot(a.x - agent.x, a.z - agent.z) - Math.hypot(b.x - agent.x, b.z - agent.z)
        );

        const weatherPenalty = state.weather === 'rain' ? 18 : state.weather === 'snow' ? 10 : 0;
        const darknessPenalty = state.skyTime > 75 ? 12 : state.skyTime > 45 ? 5 : 0;

        return {
          nearbyAgents,
          nearbyHazards,
          nearMainRiver,
          nearTributary,
          nearbyBridges,
          riverSide,
          tributarySide,
          weatherPenalty,
          darknessPenalty,
          timePressure: weatherPenalty + darknessPenalty,
          energyRisk: 100 - agent.energy,
          socialNeed: 100 - (agent.mind.social || 50),
          nearestFood: nearestFood(agent),
          nearestWater: nearestWater(agent)
        };
      }

      function chooseCommonSenseGoal(agent) {
        // A coordinated mission keeps the agent on task until it reaches the site.
        if (activeCoordMission(agent)) return 'EXPLORE';
        const senses = senseEnvironment(agent);
        const cs = agent.commonSense;
        const block = getDailyBlock();
        const workingState = agent.mind.state === 'WORKING' || agent.mind.state === 'GOING_TO_WORK';

        if (agent.energy < (cs?.rechargeThreshold || 24) || senses.energyRisk > 72) {
          agent.commonSense.lastSafePosition = { x: agent.x, z: agent.z };
          return 'RECHARGE';
        }

        // Survival pressure: starving/thirsty agents must seek food or water.
        if (agent.hunger < 18) return 'FIND_FOOD';
        if (agent.thirst < 18) return 'FIND_WATER';

        if (workingState) {
          const forced = agent.forcedWorkUntil && Date.now() < agent.forcedWorkUntil;
          if (forced || (isWorkBlock() && (agent.mind.will ?? 0.75) >= 0.25)) return 'WORK';
          if (block === 'night') return 'RECHARGE';
          if (block === 'lunch') return 'SOCIALIZE';
          return 'EXPLORE';
        }

        if (agent.forcedWorkUntil && Date.now() < agent.forcedWorkUntil) return 'WORK';

        if (senses.nearMainRiver || senses.nearTributary) {
          if (senses.nearbyBridges.length) {
            agent.commonSense.preferredBridgeId = `${senses.nearbyBridges[0].x.toFixed(1)},${senses.nearbyBridges[0].z.toFixed(1)}`;
            agent.commonSense.routeMemory.push({ type: 'bridge', x: senses.nearbyBridges[0].x, z: senses.nearbyBridges[0].z });
            agent.commonSense.routeMemory = agent.commonSense.routeMemory.slice(-12);
          }
          if (isWorkBlock() && agent.energy > 35) return 'WORK';
          return 'EXPLORE';
        }

        if (block === 'night') return 'RECHARGE';
        if (block === 'lunch') return 'SOCIALIZE';
        if (isWorkBlock() && agent.energy > 35) return 'WORK';

        if (senses.nearbyHazards.length >= 3 && senses.timePressure > 10) return 'RECHARGE';
        if ((agent.mind.social || 50) < (cs?.socialThreshold || 35) && senses.nearbyAgents.length) return 'SOCIALIZE';
        if ((agent.mind.curiosity || 50) > 72) return 'EXPLORE';
        if (agent.role.name === 'Scholar' && agent.skills.length < 6) return 'LEARN';
        if (agent.role.name === 'Builder' && agent.distanceTraveled > 38) return 'BUILD';

        return agent.mind.goal || 'EXPLORE';
      }

      function applyDailyRoutine(ag, localGoal, llmMode = false) {
        const block = getDailyBlock();

        // Wake up from night rest once a new day starts and energy is full.
        if (ag.mind.state === 'RECHARGING' && ag.sleeping && block !== 'night' && ag.energy >= 95) {
          ag.sleeping = false;
          if (localGoal !== 'RECHARGE') {
            ag.mind.state = 'EXPLORING';
            pickNewTarget(ag);
            showThought(ag, 'Morning! Waking up refreshed for a new day.', 'normal');
          }
        }

        if (localGoal === 'RECHARGE' && ag.mind.state !== 'RECHARGING') {
          if (ag.mind.state === 'WORKING' || ag.mind.state === 'GOING_TO_WORK') stopWorking(ag, '');
          ag.mind.state = 'RECHARGING';
          showThought(ag, block === 'night' ? 'Heading home to sleep for the night.' : 'Common sense: low energy, returning to safety.', 'learning');
        }
        if (localGoal === 'WORK' && ag.mind.state === 'EXPLORING') {
          beginGoingToWork(ag);
        }
        if (localGoal !== 'WORK' && ag.mind.state === 'WORKING') {
          stopWorking(ag, localGoal === 'SOCIALIZE' ? 'Lunch break! Time to stretch and chat.' : 'Shift over — logging off.');
        }
        if (localGoal !== 'WORK' && ag.mind.state === 'GOING_TO_WORK') {
          stopWorking(ag, '');
        }
        if (!llmMode && localGoal === 'SOCIALIZE' && ag.mind.state === 'EXPLORING') {
          const nearby = senseEnvironment(ag).nearbyAgents;
          if (nearby.length) {
            ag.targetX = nearby[0].x;
            ag.targetZ = nearby[0].z;
            refreshAgentPath(ag);
          } else if (!ag.lunchTargetAt || Date.now() - ag.lunchTargetAt > 12000) {
            ag.lunchTargetAt = Date.now();
            const a = Math.random() * Math.PI * 2;
            ag.targetX = Math.cos(a) * (10 + Math.random() * 8);
            ag.targetZ = Math.sin(a) * (10 + Math.random() * 8);
            refreshAgentPath(ag);
          }
        }
      }

      function pickNewTarget(agent) {
        agent.pathQueue = [];
        agent.pathTargetKey = '';
        // 35% chance to actively seek another agent to talk to!
        if (state.agents.length > 1 && Math.random() < 0.35 && agent.mind.chatCooldown <= 2) {
          const others = state.agents.filter(o => o.id !== agent.id);
          const pick = others[Math.floor(Math.random() * others.length)];
          agent.targetX = pick.x;
          agent.targetZ = pick.z;
          return;
        }
        // 25% chance to head toward a landmark when landmarks exist.
        if (state.megaLandmarks && state.megaLandmarks.length > 0 && Math.random() < 0.25) {
          const landmark = state.megaLandmarks[Math.floor(Math.random() * state.megaLandmarks.length)];
          agent.targetX = landmark.x + (Math.random() - 0.5) * 10;
          agent.targetZ = landmark.z + (Math.random() - 0.5) * 10;
          refreshAgentPath(agent);
          return;
        }
        const maxR = Math.max(22, state.worldRadius - 5);
        const angle = Math.random() * Math.PI * 2;
        const minTargetR = (agent.role && agent.role.name === 'Scout') ? maxR * 0.6 : 10;
        const r = minTargetR + Math.sqrt(Math.random()) * Math.max(4, maxR - minTargetR);
        agent.targetX = Math.cos(angle) * r;
        agent.targetZ = Math.sin(angle) * r;
        refreshAgentPath(agent);
      }

      function refreshAgentPath(agent) {
        const start = navWorldToCell(agent.x, agent.z);
        const goal = navWorldToCell(agent.targetX, agent.targetZ);
        const targetKey = `${goal.cx},${goal.cz}`;
        if (agent.pathTargetKey === targetKey && agent.pathQueue?.length) return;
        const path = astarPath(start, goal);
        agent.pathTargetKey = targetKey;
        const rawWaypoints = path ? path.slice(1).map(cell => navCellToWorld(cell.cx, cell.cz)) : [];
        agent.pathQueue = smoothPath(rawWaypoints);
      }

      function normalizeAngle(a) {
        while (a > Math.PI) a -= Math.PI * 2;
        while (a < -Math.PI) a += Math.PI * 2;
        return a;
      }

      const NAV_GRID_SIZE = 6;
      const NAV_GRID_HALF = 260;
      const NAV_REBUILD_MS = 900;
      let navGridDirty = true;
      let navGridBuiltAt = 0;
      const NAV_CELL = new Map();

      function navKey(cx, cz) { return `${cx},${cz}`; }

      function navWorldToCell(x, z) {
        return {
          cx: Math.round(x / NAV_GRID_SIZE),
          cz: Math.round(z / NAV_GRID_SIZE)
        };
      }

      function navCellToWorld(cx, cz) {
        return { x: cx * NAV_GRID_SIZE, z: cz * NAV_GRID_SIZE };
      }

      function rebuildNavGrid(now = performance.now()) {
        NAV_CELL.clear();
        const limit = Math.ceil(NAV_GRID_HALF / NAV_GRID_SIZE);
        for (let cx = -limit; cx <= limit; cx++) {
          for (let cz = -limit; cz <= limit; cz++) {
            const world = navCellToWorld(cx, cz);
            if (Math.hypot(world.x, world.z) > state.worldRadius - 3) continue;

            let blocked = false;
            for (const obs of nearbyObstacles(world.x, world.z, 7)) {
              if (Math.hypot(world.x - obs.x, world.z - obs.z) < obs.r + 1.25) {
                blocked = true;
                break;
              }
            }

            if (!blocked) {
              const mainRiverDistance = Math.abs(world.x - riverXAtZ(world.z));
              const tributaryDistance = Math.abs(world.z - river2ZAtX(world.x));
              if (mainRiverDistance < 3.9 || tributaryDistance < 3.2) {
                const onBridge = state.bridges.some(b => Math.hypot(world.x - b.x, world.z - b.z) < 5.8);
                if (!onBridge) blocked = true;
              }
            }

            NAV_CELL.set(navKey(cx, cz), !blocked);
          }
        }
        navGridBuiltAt = now;
        navGridDirty = false;
      }

      function navNearestWalkable(cx, cz, radius = 5) {
        if (NAV_CELL.get(navKey(cx, cz)) === true) return { cx, cz };
        for (let r = 1; r <= radius; r++) {
          for (let dx = -r; dx <= r; dx++) {
            for (let dz = -r; dz <= r; dz++) {
              if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
              if (NAV_CELL.get(navKey(cx + dx, cz + dz)) === true) return { cx: cx + dx, cz: cz + dz };
            }
          }
        }
        return null;
      }

      function astarPath(start, goal) {
        if (navGridDirty || performance.now() - navGridBuiltAt > NAV_REBUILD_MS) rebuildNavGrid();

        const startPos = navNearestWalkable(start.cx, start.cz);
        const goalPos = navNearestWalkable(goal.cx, goal.cz);
        if (!startPos || !goalPos) return null;

        const open = new Map([[navKey(startPos.cx, startPos.cz), 0]]);
        const cameFrom = new Map();
        const gScore = new Map([[navKey(startPos.cx, startPos.cz), 0]]);

        function heuristic(cx, cz) {
          return Math.hypot(goalPos.cx - cx, goalPos.cz - cz);
        }

        let guard = 0;
        while (open.size && guard++ < 1800) {
          let currentKey = null;
          let bestF = Infinity;
          for (const [key, g] of open) {
            const [cx, cz] = key.split(',').map(Number);
            const f = g + heuristic(cx, cz);
            if (f < bestF) {
              bestF = f;
              currentKey = key;
            }
          }

          open.delete(currentKey);
          const [cx, cz] = currentKey.split(',').map(Number);
          if (cx === goalPos.cx && cz === goalPos.cz) {
            const path = [{ cx, cz }];
            let cursor = currentKey;
            while (cameFrom.has(cursor)) {
              cursor = cameFrom.get(cursor);
              const [px, pz] = cursor.split(',').map(Number);
              path.unshift({ cx: px, cz: pz });
            }
            return path;
          }

          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
            const nx = cx + dx;
            const nz = cz + dz;
            const neighborKey = navKey(nx, nz);
            if (NAV_CELL.get(neighborKey) !== true) continue;
            if (dx !== 0 && dz !== 0) {
              if (NAV_CELL.get(navKey(cx + dx, cz)) !== true || NAV_CELL.get(navKey(cx, cz + dz)) !== true) continue;
            }
            const tentative = gScore.get(currentKey) + (dx && dz ? 1.414 : 1);
            if (tentative < (gScore.get(neighborKey) ?? Infinity)) {
              cameFrom.set(neighborKey, currentKey);
              gScore.set(neighborKey, tentative);
              open.set(neighborKey, tentative);
            }
          }
        }
        return null;
      }

      // Path smoothing: remove intermediate waypoints when a straight line between
      // two waypoints has a clear line of sight (no static obstacle in between).
      function hasLineOfSight(x1, z1, x2, z2, step = 3) {
        const dx = x2 - x1;
        const dz = z2 - z1;
        const dist = Math.hypot(dx, dz);
        if (dist <= 0) return true;
        const steps = Math.max(2, Math.ceil(dist / step));
        const nx = dx / steps;
        const nz = dz / steps;
        for (let i = 1; i < steps; i++) {
          const sx = x1 + nx * i;
          const sz = z1 + nz * i;
          for (const obs of nearbyObstacles(sx, sz, 6)) {
            const obsDist = Math.hypot(sx - obs.x, sz - obs.z);
            if (obsDist < obs.r + 1.0) return false;
          }
        }
        return true;
      }

      function smoothPath(path) {
        if (!path || path.length <= 2) return path;
        const smoothed = [{ x: path[0].x, z: path[0].z }];
        let currentIdx = 0;
        while (currentIdx < path.length - 1) {
          let furthest = currentIdx + 1;
          for (let i = path.length - 1; i > currentIdx + 1; i--) {
            if (hasLineOfSight(path[currentIdx].x, path[currentIdx].z, path[i].x, path[i].z)) {
              furthest = i;
              break;
            }
          }
          smoothed.push({ x: path[furthest].x, z: path[furthest].z });
          currentIdx = furthest;
        }
        return smoothed;
      }

      const OBSTACLE_CELL_SIZE = 24;
      let obstacleGrid = new Map();
      let obstacleGridBuiltAt = 0;

      function obstacleCellKey(x, z) {
        return `${Math.floor(x / OBSTACLE_CELL_SIZE)},${Math.floor(z / OBSTACLE_CELL_SIZE)}`;
      }

      function rebuildObstacleGrid(now = performance.now()) {
        const nextGrid = new Map();
        for (const obstacle of state.obstacles) {
          const key = obstacleCellKey(obstacle.x, obstacle.z);
          if (!nextGrid.has(key)) nextGrid.set(key, []);
          nextGrid.get(key).push(obstacle);
        }
        obstacleGrid = nextGrid;
        navGridDirty = false;
        obstacleGridBuiltAt = now;
      }

      function nearbyObstacles(x, z, range = 12) {
        if (!obstacleGridBuiltAt) rebuildObstacleGrid();
        const minCellX = Math.floor((x - range) / OBSTACLE_CELL_SIZE);
        const maxCellX = Math.floor((x + range) / OBSTACLE_CELL_SIZE);
        const minCellZ = Math.floor((z - range) / OBSTACLE_CELL_SIZE);
        const maxCellZ = Math.floor((z + range) / OBSTACLE_CELL_SIZE);
        const nearby = [];
        for (let cx = minCellX; cx <= maxCellX; cx++) {
          for (let cz = minCellZ; cz <= maxCellZ; cz++) {
            const bucket = obstacleGrid.get(`${cx},${cz}`);
            if (bucket) nearby.push(...bucket);
          }
        }
        return nearby;
      }

      function steerAndMoveForward(ag, desiredHeading, moveSpeed, dt, allowWalk = true, arrivalDistance = Infinity) {
        const maxSubstep = 1 / 30;
        const substepCount = Math.max(1, Math.ceil(dt / maxSubstep));
        const substepDt = dt / substepCount;
        for (let i = 0; i < substepCount; i++) {
          steerAndMoveSubstep(ag, desiredHeading, moveSpeed, substepDt, allowWalk, arrivalDistance);
        }
      }

      function steerAndMoveSubstep(ag, desiredHeading, moveSpeed, dt, allowWalk = true, arrivalDistance = Infinity) {
        // 1. Environment awareness: sense obstacles ahead of the bot
        const lookAhead = 5.8;
        let avoidOffset = 0;
        const fx = Math.sin(ag.heading);
        const fz = Math.cos(ag.heading);

        for (const obs of nearbyObstacles(ag.x, ag.z, 12)) {
          const ox = obs.x - ag.x;
          const oz = obs.z - ag.z;
          const dist = Math.hypot(ox, oz);
          if (dist <= 0.01) continue;

          const forwardDot = (ox * fx + oz * fz) / dist;
          const clearance = dist - obs.r;
          if (forwardDot > 0.15 && clearance < lookAhead) {
            // Apply a proportional side-steer instead of a near-180-degree evasive turn.
            const cross = fx * oz - fz * ox;
            const urgency = Math.max(0, Math.min(1, (lookAhead - clearance) / lookAhead));
            avoidOffset += (cross >= 0 ? -1 : 1) * urgency * forwardDot * 0.9;
          }
        }

        // 1b. Dynamic obstacle avoidance: steer around other nearby agents so they don't walk through each other.
        const agentAvoidRange = 7.5;
        for (const other of state.agents) {
          if (other.id === ag.id || other.isPlayer) continue;
          const ox = other.x - ag.x;
          const oz = other.z - ag.z;
          const dist = Math.hypot(ox, oz);
          if (dist <= 0.01 || dist > agentAvoidRange) continue;
          const forwardDot = (ox * fx + oz * fz) / dist;
          if (forwardDot > 0.18) {
            const cross = fx * oz - fz * ox;
            const urgency = Math.max(0, Math.min(1, (agentAvoidRange - dist) / agentAvoidRange));
            avoidOffset += (cross >= 0 ? -1 : 1) * urgency * forwardDot * 0.55;
          }
        }
        avoidOffset = Math.max(-1.0, Math.min(1.0, avoidOffset));

        // 2. Smooth turning (never snap or walk backward)
        const finalTargetHeading = normalizeAngle(desiredHeading + avoidOffset);
        const angleDiff = normalizeAngle(finalTargetHeading - ag.heading);
        const maxTurn = 3.8 * dt;
        if (Math.abs(angleDiff) <= maxTurn) {
          ag.heading = finalTargetHeading;
        } else {
          ag.heading = normalizeAngle(ag.heading + Math.sign(angleDiff) * maxTurn);
        }

        // 3. Move strictly forward in the direction the bot is facing
        if (allowWalk) {
          const turnSlowdown = Math.max(0.35, 1 - Math.abs(angleDiff) / Math.PI);
          const arrivalSlowdown = Number.isFinite(arrivalDistance)
            ? Math.max(0.35, Math.min(1, arrivalDistance / 7))
            : 1;
          const step = moveSpeed * turnSlowdown * arrivalSlowdown * dt;
          ag.x += Math.sin(ag.heading) * step;
          ag.z += Math.cos(ag.heading) * step;
          ag.distanceTraveled += step;
          if (ag.commonSense && step > 0.02) {
            ag.commonSense.lastSafePosition = { x: ag.x, z: ag.z };
          }
          ag.stepAccum += step;
          state.totalDistance += step;
          ag.energy = Math.max(0, ag.energy - step * 0.35);
          ag.credits += step * 0.18;

          ag.walkPhase += step * 2.2;
          const swing = Math.sin(ag.walkPhase) * Math.min(0.78, 0.48 + moveSpeed * 0.025);
          const limbs = ag.mesh.userData.limbs;
          limbs.leftArmPivot.rotation.x = swing;
          limbs.rightArmPivot.rotation.x = -swing;
          limbs.leftLegPivot.rotation.x = -swing;
          limbs.rightLegPivot.rotation.x = swing;
          if (limbs.torso) limbs.torso.rotation.x = Math.min(0.12, (1 - turnSlowdown) * 0.24);
        }

        // 4. Hard collision resolution against nearby trees, buildings, and landmarks.
        for (const obs of nearbyObstacles(ag.x, ag.z, 10)) {
          const dx = ag.x - obs.x;
          const dz = ag.z - obs.z;
          const dist = Math.hypot(dx, dz);
          const minDist = obs.r + 0.72;
          if (dist < minDist) {
            const nx = dist > 0.001 ? dx / dist : 1;
            const nz = dist > 0.001 ? dz / dist : 0;
            ag.x = obs.x + nx * minDist;
            ag.z = obs.z + nz * minDist;
            // Choose a consistent tangent around the obstacle instead of always turning one way.
            const headingCross = Math.sin(ag.heading) * (obs.z - ag.z) - Math.cos(ag.heading) * (obs.x - ag.x);
            ag.heading = normalizeAngle(ag.heading + (headingCross >= 0 ? -1 : 1) * Math.min(0.18, dt * 2.8));
          }
        }

        // 5. Predictive crowd avoidance + role formation offset
        for (const other of state.agents) {
          if (other.id === ag.id) continue;
          if (Math.abs(other.x - ag.x) > 2.5 || Math.abs(other.z - ag.z) > 2.5) continue;
          const bx = ag.x - other.x;
          const bz = ag.z - other.z;
          const bDist = Math.hypot(bx, bz);
          if (bDist < 1.5 && bDist > 0.001) {
            const push = (1.5 - bDist) * 0.5;
            ag.x += (bx / bDist) * push;
            ag.z += (bz / bDist) * push;
          }

          if (bDist < 9 && bDist > 0.01) {
            const relSpeedX = ag.speed * Math.sin(ag.heading) - other.speed * Math.sin(other.heading);
            const relSpeedZ = ag.speed * Math.cos(ag.heading) - other.speed * Math.cos(other.heading);
            const closing = (bx * relSpeedX + bz * relSpeedZ) / Math.max(0.01, bDist);
            if (closing < -0.8) {
              const side = (ag.id.charCodeAt(ag.id.length - 1) % 2 === 0) ? 1 : -1;
              ag.heading = normalizeAngle(ag.heading + side * Math.min(0.32, 0.12 + (-closing * 0.025)) * dt * 8);
            }
          }
        }

        // 6. Hard River-Bank Collision: bots CANNOT walk in rivers; must use bridges!
        const onBridge = state.bridges.some(b => Math.hypot(b.x - ag.x, b.z - ag.z) < 5.6);
        if (!onBridge) {
          const rx = riverXAtZ(ag.z);
          const dxRiv = ag.x - rx;
          if (Math.abs(dxRiv) < 4.2) {
            ag.x = rx + (dxRiv >= 0 ? 4.25 : -4.25);
            ag.heading = normalizeAngle(ag.heading + 0.55 * dt * 10);
          }
          const rz2 = river2ZAtX(ag.x);
          const dzRiv2 = ag.z - rz2;
          if (Math.abs(dzRiv2) < 3.5) {
            ag.z = rz2 + (dzRiv2 >= 0 ? 3.55 : -3.55);
            ag.heading = normalizeAngle(ag.heading + 0.55 * dt * 10);
          }
        }
        const targetY = onBridge ? 0.58 : 0;
        ag.y = (ag.y || 0) + (targetY - (ag.y || 0)) * Math.min(1, dt * 12);
        if (ag.mesh.userData.limbs && ag.mesh.userData.limbs.hoverRing) {
          ag.mesh.userData.limbs.hoverRing.material.opacity = 0.0;
        }

        // Keep inside expanding world boundary
        const rFromCenter = Math.hypot(ag.x, ag.z);
        const maxBound = state.worldRadius - 2.5;
        if (rFromCenter > maxBound) {
          ag.x = (ag.x / rFromCenter) * maxBound;
          ag.z = (ag.z / rFromCenter) * maxBound;
          ag.heading = normalizeAngle(Math.atan2(-ag.x, -ag.z));
        }

        ag.mesh.position.set(ag.x, ag.y || 0, ag.z);
        ag.mesh.rotation.y = ag.heading;
      }

      function updatePlayerAgent(ag, dt, now) {
        const keys = state.keysPressed;
        const fwd = keys['KeyW'] || keys['ArrowUp'];
        const back = keys['KeyS'] || keys['ArrowDown'];
        const left = keys['KeyA'] || keys['ArrowLeft'];
        const right = keys['KeyD'] || keys['ArrowRight'];
        const moving = fwd || back || left || right;
        const controlled = state.followedAgentId === ag.id && moving;

        if (controlled) {
          let desired = ag.heading;
          if (left) desired = ag.heading + 0.9;
          if (right) desired = ag.heading - 0.9;
          if (back) desired = normalizeAngle(ag.heading + Math.PI * 0.85);
          steerAndMoveForward(ag, desired, ag.speed * state.agentSpeedMult, dt, fwd || back);
          ag.targetX = ag.x + Math.sin(ag.heading) * 12;
          ag.targetZ = ag.z + Math.cos(ag.heading) * 12;
          ag.mind.state = 'EXPLORING';
          ag.mind.goal = 'EXPLORE';
        } else {
          ag.energy = Math.min(100, ag.energy + dt * 2);
          ag.mind.state = 'IDLE';
          const limbs = ag.mesh?.userData?.limbs;
          if (limbs) {
            const t = now * 0.001;
            const sway = Math.sin(t) * 0.05;
            limbs.leftArmPivot.rotation.x = sway;
            limbs.rightArmPivot.rotation.x = -sway;
            limbs.leftLegPivot.rotation.x = Math.sin(t * 0.9) * 0.04;
            limbs.rightLegPivot.rotation.x = -Math.sin(t * 0.9) * 0.04;
            if (limbs.torso) limbs.torso.rotation.x = Math.sin(t * 0.8) * 0.02;
          }
          const onBridge = state.bridges.some(b => Math.hypot(b.x - ag.x, b.z - ag.z) < 5.6);
          ag.y = onBridge ? 0.58 : 0;
          ag.mesh.position.set(ag.x, ag.y, ag.z);
          ag.mesh.rotation.y = ag.heading;
        }
      }

      let lastTime = performance.now();
      let hudAccum = 0;
      let workPanelAccum = 0;

      function animate(now) {
        requestAnimationFrame(animate);
        const rawDt = Math.min(0.05, (now - lastTime) / 1000);
        const dt = rawDt * state.simSpeed;
        lastTime = now;
        if (now - obstacleGridBuiltAt > 1000) rebuildObstacleGrid(now);

        broadcastViewState(now);
        for (const [ghostId, ghost] of state.remoteGhosts) {
          ghost.core.rotation.y += dt * 1.6;
          ghost.ring.rotation.z -= dt * 0.6;
          const age = now - ghost.lastSeen;
          if (age > 8000) {
            scene.remove(ghost.group);
            ghost.core.geometry.dispose();
            ghost.core.material.dispose();
            ghost.ring.geometry.dispose();
            ghost.ring.material.dispose();
            state.remoteGhosts.delete(ghostId);
          } else {
            ghost.group.visible = age < 6000;
          }
        }

        const beacon = rimaruGroup.getObjectByName('rimaruBeacon');
        if (beacon) {
          beacon.position.y = 53.6 + Math.sin(now * 0.003) * 0.7;
          beacon.scale.setScalar(1 + Math.sin(now * 0.005) * 0.16);
        }
        state.rimaruRings.forEach((ring, idx) => {
          ring.rotation.z += dt * (idx === 0 ? 0.9 : -0.7);
        });
        for (const rv of state.rovers) {
          if (state.running) {
            rv.t += rv.dir * rv.speed * dt;
            if (rv.t >= 1) { rv.t = 1; rv.dir = -1; }
            if (rv.t <= 0) { rv.t = 0; rv.dir = 1; }
          }
          const rx = rv.x1 + (rv.x2 - rv.x1) * rv.t;
          const rz = rv.z1 + (rv.z2 - rv.z1) * rv.t;
          rv.mesh.position.set(rx, 0.36, rz);
          rv.mesh.rotation.y = Math.atan2(rv.x2 - rv.x1, rv.z2 - rv.z1);
        }
        for (const d of state.drones) {
          d.angle += d.speed * dt;
          d.mesh.position.set(
            Math.cos(d.angle) * d.radius,
            d.height + Math.sin(now * 0.003 + d.angle) * 2.2,
            Math.sin(d.angle) * d.radius
          );
          d.mesh.rotation.y = -d.angle;
        }
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.life -= dt * 1.1;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.material.opacity = Math.max(0, p.life);
          if (p.life <= 0) {
            scene.remove(p.mesh);
            p.mesh.material.dispose();
            state.particles.splice(i, 1);
          }
        }
        for (const m of state.megaLandmarks) {
          const cry = m.group.getObjectByName('landmarkCrystal');
          if (cry) {
            cry.rotation.y += dt * 1.1;
            cry.position.y = 4.5 + Math.sin(now * 0.0025 + m.x) * 0.45;
          }
        }
        updateMissionMarkers(now);
        if (state.weather !== 'clear') {
          const posArr = weatherGeo.attributes.position.array;
          const fallSpeed = state.weather === 'rain' ? 42 : 9;
          const drift = state.weather === 'rain' ? 3 : 4.5;
          for (let i = 0; i < weatherCount; i++) {
            posArr[i * 3 + 1] -= fallSpeed * dt;
            posArr[i * 3] += Math.sin(now * 0.001 + i) * drift * dt;
            if (posArr[i * 3 + 1] < 0) {
              posArr[i * 3 + 1] = 85 + Math.random() * 10;
              posArr[i * 3] = (Math.random() - 0.5) * Math.max(180, state.worldRadius * 2);
              posArr[i * 3 + 2] = (Math.random() - 0.5) * Math.max(180, state.worldRadius * 2);
            }
          }
          weatherGeo.attributes.position.needsUpdate = true;
        }
        if (state.skyCycle && state.running) {
          state.skyTime = (state.skyTime + dt * 2.5) % 100;
          document.getElementById('slider-sky-time').value = Math.round(state.skyTime);
          updateSkyColors(state.skyTime);
        }
        riverMat.emissiveIntensity = 0.28 + Math.sin(now * 0.002) * 0.1;

        for (const b of state.buildings) {
          const dish = b.group.getObjectByName('commsDish');
          if (dish) dish.rotation.z += dt * 1.8;
        }
        for (const c of state.clouds) {
          c.mesh.position.x += c.speed * dt;
          if (c.mesh.position.x > 180) c.mesh.position.x = -180;
        }

        // Update 3D beams
        for (let i = state.beams.length - 1; i >= 0; i--) {
          const b = state.beams[i];
          b.life -= dt;
          b.mat.opacity = Math.max(0, b.life / b.maxLife);
          if (b.life <= 0) {
            scene.remove(b.line);
            b.line.geometry.dispose();
            state.beams.splice(i, 1);
          }
        }

        if (state.running) {
          const player = state.agents.find(a => a.isPlayer && a.playerId === state.userId);
          if (!player) {
            const created = createPlayerAgent();
            state.followedAgentId = created.id;
            renderAgentsList();
          } else if ((!state.followedAgentId || !state.agents.some(a => a.id === state.followedAgentId)) && !state.manualCam) {
            state.followedAgentId = player.id;
          }
          maybeFoundLineages(dt, now);
          maybeReflectAgents(dt);
          tickTeamCoordination(dt);
          if (state.worldRadius < state.maxRadius && state.expansionRate > 0) {
            state.worldRadius = Math.min(state.maxRadius, state.worldRadius + state.expansionRate * dt);
            groundMesh.scale.set(state.worldRadius, 1, state.worldRadius);
            frontierRing.scale.set(state.worldRadius, 1, state.worldRadius);
            updateMountains();

            if (state.worldRadius - state.lastFeatureRadius >= 12) {
              const prevR = state.lastFeatureRadius;
              state.lastFeatureRadius = state.worldRadius;
              extendRiverTo(state.worldRadius);
              const { addedTrees, addedLandmarks } = populateFeaturesInRing(prevR, state.worldRadius - 2, 20);
              const area = Math.round(Math.PI * state.worldRadius * state.worldRadius);
              addNote('world', `Area expanded to ${area.toLocaleString()} m² (R=${state.worldRadius.toFixed(0)}m): formed ${addedTrees} trees, ${addedLandmarks} landmarks & river growth.`);
              if (state.agents.length < 40) {
                const frontierBot = spawnAgent('Frontier Expansion', true);
                showThought(frontierBot, `Claimed new free space at R=${state.worldRadius.toFixed(0)}m!`, 'learning');
              }
            }
          }

          for (const ag of state.agents) {
            ag.mind.chatCooldown -= dt;
            ag.mind.learnCooldown -= dt;
            ag.mind.buildCooldown -= dt;
            ag.mind.decisionCooldown -= dt;

            ag.stuckRecoveryCooldown = Math.max(0, (ag.stuckRecoveryCooldown || 0) - dt);
            if (ag.isPlayer && ag.playerId === state.userId) {
              updatePlayerAgent(ag, dt, now);
              continue;
            }
            if (ag.mind.state === 'EXPLORING') {
              const progress = Math.hypot(ag.x - (ag.lastProgressX ?? ag.x), ag.z - (ag.lastProgressZ ?? ag.z));
              if (progress >= 0.45) {
                ag.lastProgressX = ag.x;
                ag.lastProgressZ = ag.z;
                ag.stuckTime = 0;
              } else {
                ag.stuckTime = (ag.stuckTime || 0) + dt;
              }

              if (ag.stuckTime >= 3.5 && ag.stuckRecoveryCooldown <= 0) {
                pickNewTarget(ag);
                ag.heading = normalizeAngle(ag.heading + (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.45));
                ag.lastProgressX = ag.x;
                ag.lastProgressZ = ag.z;
                ag.stuckTime = 0;
                ag.stuckRecoveryCooldown = 4;
                ag.mind.memories.push({ event: 'Replanned route after getting blocked.', importance: 1 });
                ag.mind.memories = ag.mind.memories.slice(-20);
              }
            } else {
              ag.stuckTime = 0;
              ag.lastProgressX = ag.x;
              ag.lastProgressZ = ag.z;
            }

            ag.commonSense = ag.commonSense || {
              avoidRiverRisk: 1,
              hazardTolerance: 0.65,
              preferredBridgeId: null,
              lastSafePosition: { x: ag.x, z: ag.z },
              routeMemory: [],
              socialThreshold: 35,
              rechargeThreshold: 24
            };

            const localGoal = chooseCommonSenseGoal(ag);
            if (!llmProviderState.decisionsEnabled) {
              ag.mind.goal = localGoal;
              applyDailyRoutine(ag, localGoal, false);
            } else {
              applyDailyRoutine(ag, localGoal, true);
              if (localGoal === 'WORK' || localGoal === 'RECHARGE') ag.mind.goal = localGoal;
            }

            ag.mind.rest = ag.energy;
            ag.mind.curiosity = Math.max(0, Math.min(100, ag.mind.curiosity - dt * 0.12));
            ag.mind.social = Math.max(0, Math.min(100, ag.mind.social - dt * 0.08));

            if (ag.mind.state === 'WORKING' || ag.mind.state === 'GOING_TO_WORK') ag.mind.emotion = 'focused';
            else if (ag.mind.rest < 25) ag.mind.emotion = 'tired';
            else if (ag.mind.social < 25) ag.mind.emotion = 'lonely';
            else if (ag.mind.curiosity > 78) ag.mind.emotion = 'excited';
            else ag.mind.emotion = 'curious';

            if (llmProviderState.decisionsEnabled && ag.mind.decisionCooldown <= 0 && !ag.mind.llmDeciding && Date.now() >= llmProviderState.circuitOpenUntil) {
              ag.mind.decisionCooldown = 8 + Math.random() * 7;
              ag.mind.llmDeciding = true;

              const nearby = state.agents.filter(other => other.id !== ag.id && Math.hypot(other.x - ag.x, other.z - ag.z) < 12).length;
              fetch('/api/agent/decide', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  agentName: ag.name,
                  provider: llmProviderState.provider,
                  role: ag.role.name,
                  personality: ag.personality,
                  state: {
                    energy: Math.round(ag.energy),
                    hunger: Math.round(ag.hunger ?? 70),
                    thirst: Math.round(ag.thirst ?? 70),
                    curiosity: Math.round(ag.mind.curiosity),
                    social: Math.round(ag.mind.social),
                    confidence: Math.round(ag.mind.confidence),
                    emotion: ag.mind.emotion,
                    nearbyAgents: nearby,
                    skillCount: ag.skills.length,
                    storeys: ag.building.storeys,
                    currentGoal: ag.mind.goal,
                    job: ag.job?.title || ag.role.name,
                    workingOn: ag.work?.task?.title || null,
                    activity: ag.mind.state,
                    dayBlock: getDailyBlock(),
                    selfConcept: ag.selfConcept || '',
                    awareness: Math.round(ag.awareness || 0),
                    knowledgeCount: (ag.knowledge || []).length,
                    meshNodes: (state.mesh && Array.isArray(state.mesh.nodes)) ? state.mesh.nodes.length : 0,
                    meshSamples: collectMeshSamples(ag, 3)
                  }
                })
              })
                .then(response => {
                  if (!response.ok) {
                    if (response.status === 502 || response.status === 503) {
                      llmProviderState.circuitOpenUntil = Date.now() + 60000;
                    }
                    throw new Error(`Provider unavailable (${response.status})`);
                  }
                  return response.json();
                })
                .then(data => {
                  if (data.goal) {
                    ag.mind.goal = data.goal;
                    ag.mind.lastThought = data.reason || `I chose ${data.goal.toLowerCase()}.`;
                    updateLlmDiagnostics({ provider: data.provider || llmProviderState.provider, model: data.model, decision: `${ag.name}: ${data.goal}` });
                    ag.mind.memories.push({ event: `Chose ${data.goal}: ${ag.mind.lastThought}`, importance: 2 });
                    ag.mind.memories = ag.mind.memories.slice(-20);
                    showThought(ag, ag.mind.lastThought, 'learning');

                    if (data.goal === 'EXPLORE' || data.goal === 'GUARD') pickNewTarget(ag);
                    if (data.goal === 'SOCIALIZE') {
                      const others = state.agents.filter(other => other.id !== ag.id);
                      if (others.length) {
                        const peer = others[Math.floor(Math.random() * others.length)];
                        ag.targetX = peer.x;
                        ag.targetZ = peer.z;
                      }
                    }
                    const onMission = !!activeCoordMission(ag);
                    if (data.goal === 'WORK') {
                      if (!onMission && ag.mind.state === 'EXPLORING') beginGoingToWork(ag, true);
                    }
                    if (data.goal === 'RECHARGE') {
                      if (!onMission) {
                        if (ag.mind.state === 'WORKING' || ag.mind.state === 'GOING_TO_WORK') stopWorking(ag, '');
                        ag.mind.state = 'RECHARGING';
                        ag.sleeping = false;
                      }
                    }
                    if (data.goal === 'LEARN') learnSkillOnline(ag);
                  }
                })
                .catch(() => {
                  ag.mind.decisionCooldown = 30 + Math.random() * 30;
                  ag.mind.goal = (ag.mind.state === 'WORKING' || ag.mind.state === 'GOING_TO_WORK')
                    ? 'WORK'
                    : ag.role.name === 'Scholar' ? 'LEARN' : ag.role.name === 'Builder' ? 'BUILD' : 'EXPLORE';
                  ag.mind.lastThought = `Local will chose ${ag.mind.goal.toLowerCase()}.`;
                  ag.mind.memories.push({ event: ag.mind.lastThought, importance: 1 });
                  ag.mind.memories = ag.mind.memories.slice(-20);
                })
                .finally(() => { ag.mind.llmDeciding = false; });
            }

            if (ag.mind.learnCooldown <= 0 && ag.mind.state === 'EXPLORING' && !activeCoordMission(ag)) {
              ag.mind.learnCooldown = (16 + Math.random() * 14) / (ag.role ? ag.role.learnMult : 1);
              learnSkillOnline(ag);
            }

            // Credit-funded tower upgrade when agent earns >= 100 credits
            if (ag.credits >= 100 && ag.building.storeys < 22) {
              ag.credits -= 100;
              rebuildBuildingStoreys(ag.building, ag.building.storeys + 1);
              showThought(ag, `Invested 100 cr -> Tower upgraded to ${ag.building.storeys}F!`, 'learning');
              addNote('world', `${ag.name} spent 100 cr to upgrade tower to ${ag.building.storeys} storeys.`);
            }

            if (ag.mind.buildCooldown <= 0 && state.agents.length < 40 && ag.distanceTraveled > 45) {
              ag.mind.buildCooldown = (35 + Math.random() * 25) / (ag.role ? ag.role.buildMult : 1);
              spawnAgent(`${ag.name} (${ag.role ? ag.role.name : 'Bot'})`, true);
            }

            // Survival: drive hunger/thirst and make agents seek food/water.
            ag.hunger = Math.max(0, (ag.hunger ?? 70) - dt * 1.4);
            ag.thirst = Math.max(0, (ag.thirst ?? 70) - dt * 1.1);
            if (ag.hunger <= 0) { killStarvingAgent(ag, 'starved'); continue; }
            if (ag.thirst <= 0) { killStarvingAgent(ag, 'died of thirst'); continue; }

            const survivalGoal = ag.hunger < 18 ? 'FIND_FOOD' : (ag.thirst < 18 ? 'FIND_WATER' : null);
            if (survivalGoal) {
              const nowMs = Date.now();
              if (ag.mind.state !== survivalGoal) {
                ag.mind.state = survivalGoal;
                ag.mind.goal = survivalGoal;
              }
              // Pick the nearest resource that isn't depleted or claimed by another agent,
              // then claim it so rivals target a different spot.
              const wantFood = survivalGoal === 'FIND_FOOD';
              const res = wantFood ? nearestAvailableFood(ag, nowMs) : nearestAvailableWater(ag, nowMs);
              if (res) {
                const claimed = claimResource(res.key, ag.id, nowMs, wantFood ? 'food' : 'water');
                if (claimed || (state.resourceClaims.get(res.key)?.agentId === ag.id)) {
                  ag.targetX = res.x;
                  ag.targetZ = res.z;
                  const dist = Math.hypot(res.x - ag.x, res.z - ag.z);
                  if (dist < 1.8) {
                    // Consume: deplete the resource (it regrows after a delay).
                    if (wantFood) consumeFood(res.x, res.z, nowMs);
                    else consumeWater(res.index, nowMs);
                    if (wantFood) ag.hunger = Math.min(100, ag.hunger + 42);
                    else ag.thirst = Math.min(100, ag.thirst + 42);
                    releaseResource(res.key);
                    showThought(ag, wantFood
                      ? `Ate a meal — hunger restored to ${Math.round(ag.hunger)}%.`
                      : `Drank from the river — thirst restored to ${Math.round(ag.thirst)}%.`, 'learning');
                    addNote('world', `${ag.name} ${wantFood ? 'foraged and ate' : 'drank'} (hunger ${Math.round(ag.hunger)}%, thirst ${Math.round(ag.thirst)}%).`);
                    ag.mind.state = 'EXPLORING';
                    ag.mind.goal = 'EXPLORE';
                    pickNewTarget(ag);
                  } else {
                    steerAndMoveForward(ag, Math.atan2(res.z - ag.z, res.x - ag.x), ag.speed * state.agentSpeedMult, dt, true, dist);
                  }
                } else {
                  // Claim lost to a rival — re-target the next available resource.
                  const alt = wantFood ? nearestAvailableFood(ag, nowMs) : nearestAvailableWater(ag, nowMs);
                  if (alt && alt.key !== res.key) {
                    ag.targetX = alt.x;
                    ag.targetZ = alt.z;
                    refreshAgentPath(ag);
                  }
                }
              }
            } else if (ag.mind.state === 'FIND_FOOD' || ag.mind.state === 'FIND_WATER') {
              // Needs recovered above the threshold — resume normal behavior.
              ag.mind.state = 'EXPLORING';
              ag.mind.goal = 'EXPLORE';
              pickNewTarget(ag);
            }

            if (ag.mind.state === 'RECHARGING') {
              const homeDist = Math.hypot(ag.building.x - ag.x, ag.building.z - ag.z);
              const rimaruDist = Math.hypot(ag.x, ag.z);
              const useRimaru = rimaruDist < homeDist;
              const tx = useRimaru ? 0 : ag.building.x;
              const tz = useRimaru ? 0 : ag.building.z;
              const dx = tx - ag.x;
              const dz = tz - ag.z;
              const dist = Math.hypot(dx, dz);

              if (dist < (useRimaru ? 11 : 5.5)) {
                ag.energy = Math.min(100, ag.energy + dt * 28);
                if (Math.random() < 0.08) {
                  spawnBeam(tx, useRimaru ? 18 : ag.building.storeys * 1.65, tz, ag.x, 2.8, ag.z, 0x34d399, 0.35);
                }
                if (ag.energy >= 98) {
                  ag.energy = 100;
                  if (getDailyBlock() === 'night') {
                    if (!ag.sleeping) {
                      ag.sleeping = true;
                      showThought(ag, 'Home for the night. Recharging until morning.', 'normal');
                    }
                  } else {
                    ag.sleeping = false;
                    ag.mind.state = 'EXPLORING';
                    pickNewTarget(ag);
                    showThought(ag, `Recharged 100% at ${useRimaru ? 'Rimaru' : 'HQ'}!`, 'learning');
                    addNote('move', `${ag.name} recharged to 100% energy at ${useRimaru ? 'Rimaru Plaza' : 'home tower'}.`);
                  }
                }
              } else {
                steerAndMoveForward(ag, Math.atan2(dx, dz), ag.speed * state.agentSpeedMult * 1.15, dt, true, dist);
              }
            } else if (ag.mind.state === 'GOING_TO_WORK') {
              const station = ag.building?.workstations?.[0];
              if (!station) {
                ag.mind.state = 'EXPLORING';
                pickNewTarget(ag);
              } else {
                const sdx = station.x - ag.x;
                const sdz = station.z - ag.z;
                const stationDist = Math.hypot(sdx, sdz);
                if (stationDist < 1.6) {
                  startWorking(ag);
                } else {
                  ag.targetX = station.x;
                  ag.targetZ = station.z;
                  let gx = station.x;
                  let gz = station.z;
                  if (ag.pathQueue?.length) {
                    const wp = ag.pathQueue[0];
                    if (Math.hypot(wp.x - ag.x, wp.z - ag.z) < 2.6) ag.pathQueue.shift();
                    else { gx = wp.x; gz = wp.z; }
                  }
                  const gdx = gx - ag.x;
                  const gdz = gz - ag.z;
                  steerAndMoveForward(ag, Math.atan2(gdx, gdz), ag.speed * state.agentSpeedMult * 1.05, dt, true, Math.hypot(gdx, gdz));
                  const wm = ag.workMove || (ag.workMove = { x: ag.x, z: ag.z, since: now });
                  if (Math.hypot(ag.x - wm.x, ag.z - wm.z) > 0.6) {
                    wm.x = ag.x; wm.z = ag.z; wm.since = now;
                  } else if (now - wm.since > 6000) {
                    if (stationDist < 30) {
                      startWorking(ag);
                    } else {
                      pickNewTarget(ag);
                      ag.mind.state = 'EXPLORING';
                    }
                  }
                }
              }
            } else if (ag.mind.state === 'WORKING') {
              updateWorkingAgent(ag, dt, now);
            } else if (ag.mind.state === 'EXPLORING') {
              // Forward-only Manual WASD / Arrow steering (A/D turns, W moves forward, S turns around smoothly)
              const keyFwd = state.keysPressed['KeyW'] || state.keysPressed['ArrowUp'];
              const keyBack = state.keysPressed['KeyS'] || state.keysPressed['ArrowDown'];
              const keyLeft = state.keysPressed['KeyA'] || state.keysPressed['ArrowLeft'];
              const keyRight = state.keysPressed['KeyD'] || state.keysPressed['ArrowRight'];
              const isManual = state.followedAgentId === ag.id && (keyFwd || keyBack || keyLeft || keyRight);
              if (isManual) {
                let desired = ag.heading;
                if (keyLeft) desired = ag.heading + 0.9;
                if (keyRight) desired = ag.heading - 0.9;
                if (keyBack) desired = normalizeAngle(ag.heading + Math.PI * 0.85);
                steerAndMoveForward(ag, desired, ag.speed * state.agentSpeedMult, dt, keyFwd || keyBack);
                ag.targetX = ag.x + Math.sin(ag.heading) * 12;
                ag.targetZ = ag.z + Math.cos(ag.heading) * 12;
                continue;
              }
              const mission = activeCoordMission(ag);
              if (mission) {
                ag.targetX = mission.x;
                ag.targetZ = mission.z;
                const missionKey = `${mission.x.toFixed(1)},${mission.z.toFixed(1)}`;
                if (ag.coord.execKey !== missionKey) {
                  ag.coord.execKey = missionKey;
                  ag.pathQueue = [];
                  ag.pathTargetKey = '';
                }
                if (mission.onsite) {
                  // Pause at the site and take readings while the thread resolves.
                  const limbs = ag.mesh.userData.limbs;
                  const scan = Math.sin(now * 0.006);
                  limbs.leftArmPivot.rotation.x = 0.8 + scan * 0.3;
                  limbs.rightArmPivot.rotation.x = 0.8 - scan * 0.3;
                  continue;
                }
              }
              // Check if target is across a river -> look for nearest bridge and cross it!
              const mySide1 = ag.x - riverXAtZ(ag.z);
              const tgtSide1 = ag.targetX - riverXAtZ(ag.targetZ);
              const mySide2 = ag.z - river2ZAtX(ag.x);
              const tgtSide2 = ag.targetZ - river2ZAtX(ag.targetX);
              const needsCross = (mySide1 * tgtSide1 < 0) || (mySide2 * tgtSide2 < 0);

              let goalX = ag.targetX;
              let goalZ = ag.targetZ;
              if (needsCross && state.bridges.length > 0) {
                let bestBridge = null;
                let bestScore = Infinity;
                for (const b of state.bridges) {
                  const score = Math.hypot(b.x - ag.x, b.z - ag.z) + Math.hypot(ag.targetX - b.x, ag.targetZ - b.z) * 0.4;
                  if (score < bestScore) {
                    bestScore = score;
                    bestBridge = b;
                  }
                }
                if (bestBridge && Math.hypot(bestBridge.x - ag.x, bestBridge.z - ag.z) > 4.5) {
                  goalX = bestBridge.x;
                  goalZ = bestBridge.z;
                }
              }

              refreshAgentPath(ag);

              if (state.agents.length > 3) {
                const roleIndex = ['Scout', 'Builder', 'Scholar'].indexOf(ag.role.name);
                const formationSide = roleIndex === 0 ? -1 : roleIndex === 1 ? 1 : 0;
                const formationOffset = formationSide * 2.2;
                goalX += Math.cos(ag.heading) * formationOffset;
                goalZ -= Math.sin(ag.heading) * formationOffset;
              }
              if (ag.pathQueue?.length) {
                const waypoint = ag.pathQueue[0];
                if (Math.hypot(waypoint.x - ag.x, waypoint.z - ag.z) < 3.5) ag.pathQueue.shift();
                else {
                  goalX = waypoint.x;
                  goalZ = waypoint.z;
                }
              }

              const dx = goalX - ag.x;
              const dz = goalZ - ag.z;
              const goalDist = Math.hypot(dx, dz);
              const dist = Math.hypot(ag.targetX - ag.x, ag.targetZ - ag.z);

              if (dist < (mission ? 3.4 : 2.4)) {
                if (mission) arriveAtCoordMission(ag);
                else pickNewTarget(ag);
              } else {
                steerAndMoveForward(ag, Math.atan2(dx, dz), ag.speed * state.agentSpeedMult, dt, true, goalDist);
                if (ag.energy < 20 && !mission) {
                  ag.mind.state = 'RECHARGING';
                  showThought(ag, 'Low energy! Heading to recharge...', 'normal');
                }
                if (ag.stepAccum >= 32) {
                  ag.stepAccum = 0;
                  addNote('move', `${ag.name} explored to (${ag.x.toFixed(0)}, ${ag.z.toFixed(0)}) | Total: ${ag.distanceTraveled.toFixed(1)}m`);
                }
              }

              if (ag.mind.chatCooldown <= 0 && !activeCoordMission(ag)) {
                for (const other of state.agents) {
                  if (other.id === ag.id || other.isPlayer || other.mind.state !== 'EXPLORING') continue;
                  if (activeCoordMission(other)) continue;
                  if (Math.hypot(other.x - ag.x, other.z - ag.z) < 7.8) {
                    startConversation(ag, other);
                    break;
                  }
                }
              }
            } else {
              const limbs = ag.mesh.userData.limbs;
              limbs.leftArmPivot.rotation.x *= 0.85;
              limbs.rightArmPivot.rotation.x *= 0.85;
              limbs.leftLegPivot.rotation.x *= 0.85;
              limbs.rightLegPivot.rotation.x *= 0.85;
            }

            // Wave animation when greeting a colleague
            const wLimbs = ag.mesh?.userData?.limbs;
            if (wLimbs) {
              if (now < (ag.waveUntil || 0) && ag.mind.state !== 'WORKING') {
                const w = Math.sin(now * 0.02);
                wLimbs.rightArmPivot.rotation.x = -2.5 + w * 0.22;
                wLimbs.rightArmPivot.rotation.z = w * 0.45;
              } else if (Math.abs(wLimbs.rightArmPivot.rotation.z) > 0.001) {
                wLimbs.rightArmPivot.rotation.z *= 0.8;
              }
            }

            // Human-like greetings when two agents pass nearby or rest at the same spot
            const canGreetState = (s) => s === 'EXPLORING' || s === 'GOING_TO_WORK' || s === 'RECHARGING';
            if (canGreetState(ag.mind.state) && !ag.sleeping) {
              for (const other of state.agents) {
                if (other.id === ag.id || ag.id > other.id) continue;
                if (!canGreetState(other.mind.state) || other.sleeping) continue;
                if (Math.hypot(other.x - ag.x, other.z - ag.z) > 7.0) continue;
                if (maybeGreet(ag, other, now)) break;
              }
            }
          }
        }

        workPanelAccum += dt;
        if (state.workPanelVisible && workPanelAccum >= 0.5) {
          workPanelAccum = 0;
          renderWorkPanel();
        }

        hudAccum += dt;
        if (hudAccum >= 0.25) {
          hudAccum = 0;
          const area = Math.round(Math.PI * state.worldRadius * state.worldRadius);
          document.getElementById('stat-area').textContent = area.toLocaleString() + ' m²';
          document.getElementById('stat-agents').textContent = state.agents.length;
          document.getElementById('stat-buildings').textContent = state.buildings.length + 1;
          document.getElementById('stat-distance').textContent = Math.round(state.totalDistance).toLocaleString() + ' m';
          document.getElementById('stat-radius').textContent = state.worldRadius.toFixed(0) + ' m';

          const avgSpeed = state.agents.length
            ? state.agents.reduce((sum, agent) => sum + agent.speed, 0) / state.agents.length
            : 0;
          const stuckCount = state.agents.filter(agent => (agent.stuckTime || 0) >= 2).length;
          const pathCount = state.agents.reduce((sum, agent) => sum + (agent.pathQueue?.length || 0), 0);
          const avgSpeedEl = document.getElementById('debug-avg-speed');
          const stuckEl = document.getElementById('debug-stuck-count');
          const pathEl = document.getElementById('debug-path-count');
          if (avgSpeedEl) avgSpeedEl.textContent = avgSpeed.toFixed(1);
          if (stuckEl) stuckEl.textContent = String(stuckCount);
          if (pathEl) pathEl.textContent = String(pathCount);
          drawMinimap();
        }

        updateCameraTransform();
        renderer.render(scene, camera);
        updateProjectedOverlays();
      }

      // ==========================================
      // 13. AGENT MINDS LIST UI
      // ==========================================
      function renderAgentsList() {
        let topAg = state.agents[0];
        let skillSum = 0;
        for (const a of state.agents) {
          skillSum += Object.values(a.skillLevels || {}).reduce((sum, lvl) => sum + lvl, 0);
          if (!topAg || a.building.storeys > topAg.building.storeys) topAg = a;
        }
        const topEl = document.getElementById('lbl-top-agent');
        if (topEl) {
          topEl.textContent = topAg ? `${topAg.name} (${topAg.building.storeys}F)` : '-';
          document.getElementById('lbl-total-chats').textContent = state.totalChats;
          document.getElementById('lbl-total-skills').textContent = skillSum;
        }
        agentsListEl.innerHTML = '';
        for (const ag of state.agents) {
          const card = document.createElement('div');
          card.className = 'p-2.5 rounded-xl bg-slate-900/75 border border-slate-700/70 space-y-1.5';
          const hex = '#' + ag.color.toString(16).padStart(6, '0');
          const stateBadgeClass = ag.mind.state === 'RECHARGING'
            ? 'bg-slate-500/20 text-slate-300'
            : ag.mind.state === 'WORKING'
              ? 'bg-amber-500/20 text-amber-300'
              : ag.mind.state === 'GOING_TO_WORK'
                ? 'bg-cyan-500/15 text-cyan-300'
                : ag.mind.state === 'EXPLORING'
                  ? 'bg-cyan-500/15 text-cyan-300'
                  : ag.mind.state === 'IDLE'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-purple-500/20 text-purple-300';
          const task = ag.work?.task;
          const workLine = ag.mind.state === 'WORKING' && task
            ? `<div class="text-[10px] text-amber-300">Working: ${escapeHtml(task.title)} · ${Math.round((ag.work.progress || 0) * 100)}%</div>`
            : ag.mind.state === 'GOING_TO_WORK' && task
              ? `<div class="text-[10px] text-cyan-300">Heading to desk: ${escapeHtml(task.title)}</div>`
              : '';
          card.innerHTML = `
            <div class="flex items-center justify-between gap-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full" style="background:${hex}"></span>
                <span class="font-semibold text-xs text-white">${escapeHtml(ag.name)}</span>
                ${ag.isPlayer ? '<span class="px-1.5 py-0.5 rounded border border-cyan-400/40 bg-cyan-500/30 text-[9px] font-bold text-cyan-100">YOU</span>' : ''}
                ${ag.generation && ag.generation > 1 ? '<span class="px-1.5 py-0.5 rounded border border-purple-400/40 bg-purple-500/25 text-[9px] font-bold text-purple-200">G' + ag.generation + '</span>' : ''}
                <span class="px-1.5 py-0.5 rounded border text-[9px] font-semibold ${ag.role.badgeClass}">${ag.role.name}</span>
                <span class="px-1.5 py-0.5 rounded border text-[9px] font-medium ${ag.job?.badge || 'bg-slate-700/40 text-slate-300 border-slate-600/40'}">${escapeHtml(ag.job?.title || 'Worker')}</span>
                <span class="px-1.5 py-0.5 rounded text-[9px] font-medium ${stateBadgeClass}">${ag.mind.state}</span>
              </div>
              <div class="flex flex-wrap gap-1 shrink-0 items-center justify-end">
                ${ag.isPlayer
                  ? '<span class="text-[9px] font-medium text-cyan-300/80">WASD / Arrows to move</span>'
                  : `<button class="learn-agent-btn px-1.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 text-[10px] cursor-pointer" data-id="${ag.id}">Learn</button>
                <button class="build-agent-btn px-1.5 py-0.5 rounded bg-purple-500/20 hover:bg-purple-500/35 text-purple-300 text-[10px] cursor-pointer" data-id="${ag.id}">+Bot</button>
                <button class="follow-btn px-2 py-0.5 rounded bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-300 text-[10px] cursor-pointer" data-id="${ag.id}">Follow</button>${!ag.isPlayer && (ag.skills?.length || 0) >= 3 && state.agents.length < 40 ? '<button class="seed-agent-btn px-1.5 py-0.5 rounded bg-purple-500/25 hover:bg-purple-500/40 text-purple-200 text-[10px] cursor-pointer" data-id="' + ag.id + '">Seed</button>' : ''}`}
              </div>
            </div>
            ${workLine}
            <div class="flex items-center justify-between text-[11px] text-slate-300">
              <span>Tower: <strong class="text-amber-300">${ag.building.storeys}F</strong></span>
              <span>Credits: <strong class="text-emerald-300">${Math.floor(ag.credits)} cr</strong></span>
              <span>Dist: <strong class="text-purple-300">${ag.distanceTraveled.toFixed(0)}m</strong></span>
            </div>
            <div class="grid grid-cols-2 gap-1 text-[10px] text-slate-300">
              <span>Goal: <strong class="text-cyan-300">${escapeHtml(ag.mind.goal || ag.mind.state)}</strong></span>
              <span>Emotion: <strong class="text-pink-300">${escapeHtml(ag.mind.emotion || 'curious')}</strong></span>
              <span>Will: <strong class="text-amber-300">${Math.round((ag.mind.will || 0.75) * 100)}%</strong></span>
              <span>Social: <strong class="text-cyan-300">${Math.round(ag.mind.social || 50)}%</strong></span>
            </div>
            <p class="text-[9px] text-slate-500 truncate">Memory: ${escapeHtml((ag.mind.memories && ag.mind.memories[ag.mind.memories.length - 1]?.event) || 'No memories yet')}</p>
            <div class="flex items-center justify-between text-[10px] text-slate-300">
              <span>Awareness: <strong class="text-cyan-300">${Math.round(ag.awareness || 0)}%</strong></span>
              <span>Known: <strong class="text-emerald-300">${(ag.knowledge || []).length}</strong></span>
            </div>
            <p class="text-[10px] text-slate-400 italic truncate" title="${escapeHtml(ag.selfConcept || '')}">Self: ${escapeHtml(ag.selfConcept || 'A new mind in the shared mesh.')}</p>
            <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden" title="Agent Energy">
              <div class="h-full transition-all duration-300 ${ag.energy < 25 ? 'bg-rose-400' : 'bg-cyan-400'}" style="width:${Math.round(ag.energy)}%"></div>
            </div>
            <div class="grid grid-cols-2 gap-1" title="Hunger / Thirst (survival)">
              <div class="flex items-center gap-1 text-[10px] text-slate-300">
                <span class="shrink-0">🍎</span>
                <div class="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div class="h-full transition-all duration-300 ${(ag.hunger ?? 70) < 25 ? 'bg-orange-400' : 'bg-emerald-400'}" style="width:${Math.round(ag.hunger ?? 70)}%"></div>
                </div>
                <span class="w-6 text-right font-mono-code">${Math.round(ag.hunger ?? 70)}</span>
              </div>
              <div class="flex items-center gap-1 text-[10px] text-slate-300">
                <span class="shrink-0">💧</span>
                <div class="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div class="h-full transition-all duration-300 ${(ag.thirst ?? 70) < 25 ? 'bg-sky-400' : 'bg-cyan-300'}" style="width:${Math.round(ag.thirst ?? 70)}%"></div>
                </div>
                <span class="w-6 text-right font-mono-code">${Math.round(ag.thirst ?? 70)}</span>
              </div>
            </div>
            <div class="flex flex-wrap gap-1">
              ${(ag.skills || []).map(s => {
                const lvl = (ag.skillLevels && ag.skillLevels[s]) || 1;
                const color = lvl >= 5 ? 'bg-emerald-500/25 border-emerald-500/50 text-emerald-200' : lvl >= 3 ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300';
                return `<span class="px-1.5 py-0.5 rounded border ${color} text-[10px]">${escapeHtml(s)} L${lvl}</span>`;
              }).join('')}
            </div>
            <p class="text-[10px] text-slate-400 italic truncate">"${escapeHtml(ag.mind.lastThought)}"</p>
          `;
          agentsListEl.appendChild(card);
        }
        agentsListEl.querySelectorAll('.follow-btn').forEach(btn => {
          btn.addEventListener('click', () => followAgent(btn.dataset.id));
        });
        agentsListEl.querySelectorAll('.learn-agent-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const ag = state.agents.find(a => a.id === btn.dataset.id);
            if (ag) learnSkillOnline(ag);
          });
        });
        agentsListEl.querySelectorAll('.build-agent-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const ag = state.agents.find(a => a.id === btn.dataset.id);
            if (ag) spawnAgent(ag.name);
          });
        });
        agentsListEl.querySelectorAll('.seed-agent-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const ag = state.agents.find(a => a.id === btn.dataset.id);
            if (ag && !spawnOffspring(ag, performance.now(), true)) showToast('This agent is not ready to found a lineage yet');
          });
        });
      }

      function updateLlmDiagnostics({ provider, model, latency, decision } = {}) {
        if (provider !== undefined) document.getElementById('llm-diagnostic-provider').textContent = provider;
        if (model !== undefined) document.getElementById('llm-diagnostic-model').textContent = model || '-';
        if (latency !== undefined) document.getElementById('llm-diagnostic-latency').textContent = latency ? `${latency} ms` : '-';
        if (decision !== undefined) document.getElementById('llm-diagnostic-decision').textContent = decision;
      }

      async function testLlmProvider() {
        const checkbox = document.getElementById('chk-llm-decisions');
        const button = document.getElementById('btn-test-provider');
        const status = document.getElementById('llm-provider-status');
        if (button) {
          button.disabled = true;
          button.textContent = 'Testing...';
        }

        try {
          const startedAt = performance.now();
          const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              provider: llmProviderState.provider,
              agentName: 'Rimaru',
              message: 'Reply with one short word: Ready.'
            })
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || data.error || 'Provider test failed');

          llmProviderState.circuitOpenUntil = 0;
          neuralLink.connected = true;
          neuralLink.testing = false;
          updateLlmDiagnostics({
            provider: llmProviderState.provider,
            model: data.model || llmProviderState.model,
            latency: Math.round(performance.now() - startedAt),
            decision: 'Connection test passed'
          });
          if (checkbox) checkbox.disabled = false;
          if (status) status.textContent = `${llmProviderState.provider} connected: ${data.model || llmProviderState.model || 'ready'}`;
          showToast(`${llmProviderState.provider} provider test passed`);
        } catch (error) {
          neuralLink.connected = false;
          neuralLink.testing = false;
          setNeuralLinkEnabled(false);
          llmProviderState.circuitOpenUntil = Date.now() + 60000;
          if (checkbox) {
            checkbox.checked = false;
            checkbox.disabled = true;
          }
          if (status) status.textContent = `${llmProviderState.provider} test failed — local fallback active`;
          showToast(error.message);
        } finally {
          if (button) {
            button.disabled = false;
            button.textContent = 'Test';
          }
        }
      }

      function drawRelationshipGraph() {
        const canvas = document.getElementById('relationship-graph');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0) {
          canvas.width = Math.max(320, Math.round(rect.width * window.devicePixelRatio));
          canvas.height = 180 * window.devicePixelRatio;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const radius = Math.min(canvas.width, canvas.height) * 0.34;
        const positions = new Map();

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = 1;
        state.agents.forEach((agent, index) => {
          const angle = (index / Math.max(1, state.agents.length)) * Math.PI * 2 - Math.PI / 2;
          positions.set(agent.id, {
            x: cx + Math.cos(angle) * radius,
            y: cy + Math.sin(angle) * radius
          });
        });

        for (const agent of state.agents) {
          const a = positions.get(agent.id);
          if (!a) continue;
          for (const [otherId, bond] of Object.entries(agent.mind.relationships || {})) {
            const b = positions.get(otherId);
            if (!b) continue;
            ctx.strokeStyle = bond >= 0
              ? `rgba(52, 211, 153, ${Math.min(0.8, 0.15 + Math.abs(bond) / 100)})`
              : `rgba(251, 113, 133, ${Math.min(0.8, 0.15 + Math.abs(bond) / 100)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        for (const agent of state.agents) {
          const pos = positions.get(agent.id);
          if (!pos) continue;
          const hex = '#' + agent.color.toString(16).padStart(6, '0');
          ctx.fillStyle = hex;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 7 * window.devicePixelRatio, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#e2e8f0';
          ctx.font = `${9 * window.devicePixelRatio}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(agent.name, pos.x, pos.y + 16 * window.devicePixelRatio);
        }
      }

      // ==========================================
      // 14. UI EVENT LISTENERS
      // ==========================================
      const llmProviderSelect = document.getElementById('select-llm-provider');
      const llmModelSelect = document.getElementById('select-llm-model');
      const refreshModelsBtn = document.getElementById('btn-refresh-models');
      const llmDecisionsCheckbox = document.getElementById('chk-llm-decisions');

      const testProviderBtn = document.getElementById('btn-test-provider');
      if (testProviderBtn) {
        testProviderBtn.addEventListener('click', testLlmProvider);
      }

      if (llmDecisionsCheckbox) {
        llmDecisionsCheckbox.addEventListener('change', (e) => {
          setNeuralLinkEnabled(e.target.checked);

        });
      }

      if (llmProviderSelect) {
        llmProviderSelect.addEventListener('change', (e) => {
          const provider = e.target.value;
          llmProviderState.decisionsEnabled = false;
          if (llmDecisionsCheckbox) {
            llmDecisionsCheckbox.checked = false;
            llmDecisionsCheckbox.disabled = true;
          }
          selectLlmProvider(provider, '');
          loadLlmModels(provider);
        });
      }

      if (llmModelSelect) {
        llmModelSelect.addEventListener('change', (e) => {
          llmProviderState.model = e.target.value;
          selectLlmProvider(llmProviderState.provider, e.target.value);
        });
      }

      if (refreshModelsBtn) {
        refreshModelsBtn.addEventListener('click', () => {
          loadLlmModels(llmProviderState.provider);
        });
      }

      const agentChatMessages = document.getElementById('agent-chat-messages');
      const agentChatInput = document.getElementById('agent-chat-input');
      const agentChatTarget = document.getElementById('agent-chat-target');
      let agentChatUnread = 0;
      let agentChatVoiceEnabled = true;

      function applyChatCommand(agent, text) {
        const lower = text.trim().toLowerCase();
        if (/^(work|go to work|desk|shift|code)/.test(lower)) {
          if (agent.mind.state === 'WORKING') return `Already at my desk: ${agent.work?.task?.title || 'working'}.`;
          agent.mind.state = 'EXPLORING';
          beginGoingToWork(agent, true);
          return `On it — heading to my desk to ${agent.job.verb.toLowerCase()} ${agent.work?.task?.title || 'a new task'}.`;
        }
        if (/^(break|lunch|pause work)/.test(lower)) {
          if (agent.mind.state === 'WORKING' || agent.mind.state === 'GOING_TO_WORK') {
            stopWorking(agent, 'Taking a break from work.');
          }
          return 'Taking a short break. I will stretch my legs and chat.';
        }
        if (/^(greet|say hi|hello|hi)\b/.test(lower)) {
          const peers = state.agents.filter(o => o.id !== agent.id);
          if (!peers.length) return 'There is nobody else around to greet right now.';
          const peer = peers.sort((a, b) =>
            Math.hypot(a.x - agent.x, a.z - agent.z) - Math.hypot(b.x - agent.x, b.z - agent.z)
          )[0];
          const dist = Math.hypot(peer.x - agent.x, peer.z - agent.z);
          if (dist > 30) return `${peer.name} is too far away (${dist.toFixed(0)}m) to greet right now.`;
          const key = agent.id < peer.id ? `${agent.id}|${peer.id}` : `${peer.id}|${agent.id}`;
          state.greetCooldowns.delete(key);
          const freeStates = ['EXPLORING', 'GOING_TO_WORK'];
          if (freeStates.includes(agent.mind.state) && freeStates.includes(peer.mind.state)) {
            maybeGreet(agent, peer, performance.now());
            return `Waved to ${peer.name} and said hello!`;
          }
          agent.waveUntil = performance.now() + 1100;
          showThought(agent, `Hey ${peer.name}! Waving hello from across the way.`, 'normal');
          addNote('chat', `${agent.name} waved hello to ${peer.name}.`);
          return `Waved to ${peer.name}.`;
        }
        if (/^(follow|come)/.test(lower)) {
          agent.mind.goal = 'SOCIALIZE';
          agent.targetX = agent.x + Math.sin(agent.heading) * 12;
          agent.targetZ = agent.z + Math.cos(agent.heading) * 12;
          return 'Follow mode enabled. I will remain near your selected position.';
        }
        if (/^(stay|stop|wait|hold)/.test(lower)) {
          agent.mind.goal = 'GUARD';
          agent.targetX = agent.x;
          agent.targetZ = agent.z;
          return 'Holding position and guarding this location.';
        }
        if (/^(explore|wander|roam)/.test(lower)) {
          agent.mind.goal = 'EXPLORE';
          pickNewTarget(agent);
          return 'Exploration goal accepted. Choosing a new route now.';
        }
        if (/^(recharge|rest|return home)/.test(lower)) {
          agent.mind.goal = 'RECHARGE';
          agent.mind.state = 'RECHARGING';
          return 'Returning to the safest recharge location.';
        }
        if (/^(build|construct)/.test(lower)) {
          agent.mind.goal = 'BUILD';
          agent.credits = Math.max(agent.credits, 100);
          return 'Build directive accepted. I will direct earned resources toward the tower.';
        }
        if (/^(learn|research|study)/.test(lower)) {
          agent.mind.goal = 'LEARN';
          learnSkillOnline(agent);
          return 'Learning directive accepted. Starting a new skill search.';
        }
        return null;
      }

      function describeAgentActivity(agent) {
        const task = agent.work?.task;
        switch (agent.mind.state) {
          case 'WORKING':
            return task ? `working on ${task.title}` : 'working at my desk';
          case 'GOING_TO_WORK':
            return 'heading to my desk to work';
          case 'RECHARGING':
            return 'recharging';
          case 'TALKING':
            return 'chatting with a neighbor';
          case 'LISTENING':
            return 'listening to a neighbor';
          default:
            return String(agent.mind.goal || 'exploring').toLowerCase();
        }
      }

      function createLocalAgentReply(agent, text) {
        const lower = text.toLowerCase();
        const senses = senseEnvironment(agent);
        const memories = (agent.mind.memories || []).slice(-5);
        const lastMemory = memories.length ? memories[memories.length - 1]?.event : null;
        const relationship = Number(agent.mind.relationships?.user || 0);
        const mood = agent.mind.emotion || 'curious';
        const goal = String(agent.mind.goal || 'EXPLORE').toLowerCase();
        const personality = agent.personality || 'curious resident';
        const roleName = agent.role?.name || 'resident';
        const jobTitle = agent.job?.title || roleName;
        const jobVerb = agent.job?.verb || 'working';

        if (/(what.*(doing|goal)|\bstatus\b|\bwhere\b)/.test(lower)) {
          const task = agent.work?.task;
          if (agent.mind.state === 'WORKING' && task) {
            return `I'm at my desk ${jobVerb} ${task.title} — ${Math.round((agent.work.progress || 0) * 100)}% done. I work as a ${jobTitle} at my tower annex.`;
          }
          if (agent.mind.state === 'GOING_TO_WORK' && task) {
            return `I'm heading to my desk to ${jobVerb} ${task.title}. I'm a ${jobTitle}.`;
          }
          return `I'm currently ${goal} as a ${roleName}. I'm at (${agent.x.toFixed(0)}, ${agent.z.toFixed(0)}), with ${Math.round(agent.energy)}% energy${senses.nearMainRiver ? ' and I am watching the river' : ''}.`;
        }
        if (/(energy|tired|recharge|recharging|\brest\b)/.test(lower)) {
          return agent.energy < 35
            ? 'I need to recharge soon. I remember a safe position and will return there.'
            : `My energy is ${Math.round(agent.energy)}%. I can continue for now.`;
        }
        if (/\b(rivers?|waters?|bridges?)\b/.test(lower)) {
          return senses.nearbyBridges.length
            ? `I have bridge routes nearby. The closest is about ${Math.hypot(senses.nearbyBridges[0].x - agent.x, senses.nearbyBridges[0].z - agent.z).toFixed(0)} meters away.`
            : 'I am avoiding river crossings until I find a safe bridge route.';
        }
        if (/\b(skill|skills|learn|learning|learned|know|knows|knowledge)\b/.test(lower)) {
          const skill = agent.skills[Math.floor(Math.random() * agent.skills.length)] || 'exploration';
          return `My strongest available subject is ${skill}. I can learn more while I explore.`;
        }
        if (/(who are you|what.s your name|what is your name|your name)/.test(lower)) {
          return `I'm ${agent.name}, ${personality} ${roleName.toLowerCase()}. Ask me about the town and I'll tell you what I know.`;
        }
        if (/\b(hi|hello|hey|yo|good (morning|afternoon|evening)|how are you|how's it going|how are things)\b/.test(lower)) {
          const greetings = [
            `Hey, ${agent.name} here — ${mood} and ${goal}. What's on your mind?`,
            `Good to see you. I'm ${mood} right now, ${goal === 'explore' ? 'and the map still has plenty uncharted' : 'and today has a lot planned'}.`,
            `Hello! ${relationship >= 40 ? 'Good to be talking with you again.' : 'Pleasant to meet you.'} I'm ${mood} and ${goal}.`
          ];
          return greetings[Math.floor(Math.random() * greetings.length)];
        }
        if (/\b(thanks|thank you|cheers|appreciate it)\b/.test(lower)) {
          return relationship >= 40
            ? "Any time. I'll remember that — we make a good team."
            : "You're welcome.";
        }
        if (/\b(bye|goodbye|see you|later|farewell)\b/.test(lower)) {
          return `See you later${relationship >= 40 ? ' — the town is better with you around.' : '.'}`;
        }
        if (/(great|good|nice|cool|awesome|love this|love it)/.test(lower)) {
          return `That's kind of you. ${lastMemory ? `I remember: ${lastMemory}` : 'I am enjoying this place too.'}`;
        }
        if (/(joke|funny|riddle|tell me a story|make me laugh)/.test(lower)) {
          return `Why did the agent bring a ladder to the tower? To reach the next skill floor.${lastMemory ? ` Anyway — I remember: ${lastMemory}` : ''}`;
        }
        if (/(what do you think|thoughts|agree|disagree|opinion)/.test(lower)) {
          const opinion = goal === 'explore'
            ? 'the best moves are the ones you have not mapped yet'
            : 'there is usually a better way if we look again';
          return `As a ${personality} ${roleName.toLowerCase()}, I'd say ${opinion}.`;
        }
        if (/(?:\bcome\b|\bfollow\b|\bhelp\b|with me)/.test(lower)) {
          agent.targetX = Math.sin(agent.heading) * 12 + agent.x;
          agent.targetZ = Math.cos(agent.heading) * 12 + agent.z;
          return 'I understand. I will stay active and move in your direction.';
        }
        if (/\b(stop|wait|stay|hold)\b/.test(lower)) {
          agent.targetX = agent.x;
          agent.targetZ = agent.z;
          return 'I will hold this position and keep watch.';
        }
        if (agent.mind.emotion === 'lonely') {
          return `I'm glad you spoke to me. I was feeling lonely, and you are the closest contact right now.`;
        }
        if (memories.length) {
          const memory = memories[Math.floor(Math.random() * Math.min(3, memories.length))];
          return `I remember: ${memory.event} Right now, I am ${mood} and focused on ${goal}.`;
        }
        const fallbacks = [
          `I hear you. As a ${personality} ${roleName.toLowerCase()}, I'm ${mood} and currently ${goal}.`,
          `Go on — I'm ${mood} right now, ${goal === 'explore' ? 'and I like a good mystery' : 'and I have a lot to do today'}.`,
          `Interesting. I'm ${agent.name}, and my mind is ${mood} while I ${goal}.`
        ];
        return fallbacks[Math.floor(Math.random() * fallbacks.length)];
      }

      function updateStorageBadge(storage) {
        const el = document.getElementById('storage-badge');
        if (!el || !storage) return;
        const backend = storage.backend || 'local';
        const durable = storage.durable === undefined ? backend !== 'local' : Boolean(storage.durable);
        const labels = { upstash: 'Saves: Upstash', postgres: 'Saves: Postgres', local: 'Saves: Ephemeral' };
        el.textContent = labels[backend] || `Saves: ${backend}`;
        el.title = storage.hint || (durable
          ? `Durable saves via ${backend}`
          : 'Saves are written to a temporary directory and may be lost on restart.');
        el.classList.toggle('text-emerald-300', durable);
        el.classList.toggle('border-emerald-500/30', durable);
        el.classList.toggle('bg-emerald-500/10', durable);
        el.classList.toggle('text-amber-300', !durable);
        el.classList.toggle('border-amber-500/30', !durable);
        el.classList.toggle('bg-amber-500/10', !durable);
      }

      async function refreshStorageStatus(announce) {
        try {
          const response = await fetch('/api/storage', { cache: 'no-store' });
          if (!response.ok) return null;
          const storage = await response.json();
          updateStorageBadge(storage);
          if (!storage.durable && announce !== false && !sessionStorage.getItem('rimaru_storage_warned')) {
            sessionStorage.setItem('rimaru_storage_warned', '1');
            showToast('Saves are ephemeral on this host');
            addNote('world', 'Storage warning: saves use a temporary directory. Set KV_REST_API_URL + KV_REST_API_TOKEN (Upstash) or POSTGRES_URL for durable saves.');
          }
          return storage;
        } catch (_) {
          return null;
        }
      }

      document.getElementById('storage-badge')?.addEventListener('click', () => {
        refreshStorageStatus(false).then(storage => {
          if (!storage) {
            showToast('Storage status unavailable');
            return;
          }
          const last = storage.lastSave?.backend ? ` Last save: ${storage.lastSave.backend}.` : '';
          showToast(`Saves: ${storage.backend}${storage.durable ? ' (durable)' : ' (ephemeral)'}.${last}`);
        });
      });

      let shareModalOpen = false;
      let sharePollTimer = null;
      let shareInfoInFlight = false;

      function setPresenceLabel(text, title) {
        const el = document.getElementById('room-presence');
        if (!el) return;
        el.textContent = text;
        if (title) el.title = title;
      }

      function updatePresenceUi(users) {
        const names = users.map(user => user.name).filter(Boolean);
        const live = state.pollLive ? ' · live' : '';
        setPresenceLabel(
          `${users.length === 1 ? '1 online' : `${users.length} online`}${live}`,
          names.length ? `In room ${state.roomId}: ${names.join(', ')}` : `Room ${state.roomId}`
        );
        if (shareModalOpen) renderShareModal();
      }

      function getRemoteGhost(agentId, name) {
        let ghost = state.remoteGhosts.get(agentId);
        if (ghost) return ghost;
        const group = new THREE.Group();
        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(1.1, 0),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })
        );
        core.position.y = 2.4;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(1.7, 2.1, 28),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.12;
        group.add(core, ring);
        scene.add(group);
        ghost = { group, core, ring, lastSeen: performance.now(), name: name || 'Player' };
        state.remoteGhosts.set(agentId, ghost);
        return ghost;
      }

      function applyRemoteAgentState(payload) {
        if (!payload || !payload.agentId) return;
        if (payload.agentId === `view-${state.userId}`) return;
        state.remoteAgentStates.set(payload.agentId, payload);
        const ghost = getRemoteGhost(payload.agentId, payload.goal);
        ghost.group.position.set(Number(payload.x) || 0, 0, Number(payload.z) || 0);
        ghost.lastSeen = performance.now();
      }

      let lastViewBroadcast = 0;
      function publishViewState(payload) {
        fetch(`/api/room/${encodeURIComponent(state.roomId)}/agents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ agents: [payload] })
        }).catch(() => {});
      }
      function broadcastViewState(now) {
        const socket = state.multiplayerSocket;
        const socketLive = !!(socket && socket.connected);
        if (!socketLive && !state.pollLive) return;
        if (now - lastViewBroadcast < 700) return;
        lastViewBroadcast = now;
        const player = state.agents.find(a => a.isPlayer && a.playerId === state.userId);
        const followed = player || state.agents.find(candidate => candidate.id === state.followedAgentId);
        const payload = {
          agentId: `view-${state.userId}`,
          userId: state.userId,
          x: followed ? followed.x : camera.position.x,
          z: followed ? followed.z : camera.position.z,
          heading: followed ? followed.heading : 0,
          goal: followed ? followed.name : 'observing'
        };
        if (socketLive) {
          socket.emit('agent-movement', { roomId: state.roomId, ...payload });
        } else {
          publishViewState(payload);
        }
      }

      function connectMultiplayerRoom() {
        if (!window.io) {
          startPollingRoom();
          return;
        }
        fetch('/api/status', { cache: 'no-store' })
          .then(response => response.ok ? response.json() : null)
          .then(status => {
            if (status && status.realtime === false) {
              startPollingRoom();
              return;
            }
            openMultiplayerSocket();
          })
          .catch(() => startPollingRoom());
      }

      function openMultiplayerSocket() {
        const socket = window.io({ reconnectionAttempts: 5, timeout: 8000 });
        state.multiplayerSocket = socket;
        let reportedFailure = false;

        socket.on('connect', () => {
          reportedFailure = false;
          stopPollingRoom();
          state.multiplayerEnabled = true;
          state.roomRealtime = true;
          if (shareModalOpen) renderShareModal();
          socket.emit('join-room', {
            roomId: state.roomId,
            userId: state.userId,
            name: localStorage.getItem('rimaru_player_name') || 'Explorer'
          });
          clearInterval(state.presenceTimer);
          state.presenceTimer = setInterval(() => {
            if (socket.connected) socket.emit('room-heartbeat', { roomId: state.roomId });
          }, 30000);
        });

        socket.on('connect_error', () => {
          state.multiplayerEnabled = false;
          state.roomRealtime = false;
          if (reportedFailure) return;
          reportedFailure = true;
          startPollingRoom();
          if (shareModalOpen) renderShareModal();
        });

        socket.on('disconnect', () => {
          state.multiplayerEnabled = false;
          updatePresenceUi([]);
          setPresenceLabel('Reconnecting…', 'Lost the room connection; retrying.');
        });

        socket.on('room-presence', payload => {
          state.roomUsers = payload.users || [];
          updatePresenceUi(state.roomUsers);
        });

        socket.on('room-state', payload => {
          (payload.agents || []).forEach(applyRemoteAgentState);
        });

        socket.on('agent-movement', applyRemoteAgentState);

        socket.on('room-chat', payload => {
          if (!payload || payload.userId === state.userId) return;
          appendAgentChat('agent', payload.message, payload.name);
        });

        socket.on('room-coord', applyCoordEntry);

        socket.on('room-error', payload => showToast(payload?.error || 'Room error'));
      }

      function publishPresence() {
        state.lastPresencePublish = performance.now();
        fetch(`/api/room/${encodeURIComponent(state.roomId)}/presence`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: state.userId,
            name: localStorage.getItem('rimaru_player_name') || 'Explorer'
          })
        }).catch(() => {});
      }

      async function pollLiveRoom() {
        if (state.pollInFlight) return;
        state.pollInFlight = true;
        try {
          const response = await fetch(`/api/room/${encodeURIComponent(state.roomId)}/live`, { cache: 'no-store' });
          if (!response.ok) return;
          const live = await response.json();
          if (!live || live.roomId !== state.roomId) return;
          state.roomUsers = Array.isArray(live.users) ? live.users : [];
          updatePresenceUi(state.roomUsers);
          (live.agentStates || []).forEach(applyRemoteAgentState);
          for (const message of live.chat || []) {
            if (!message || message.userId === state.userId) continue;
            if (state.pollSeenChat.has(message.id)) continue;
            state.pollSeenChat.add(message.id);
            appendAgentChat('agent', message.message, message.name);
          }
          if (state.pollSeenChat.size > 300) state.pollSeenChat.clear();
          for (const entry of Array.isArray(live.coord) ? live.coord : []) applyCoordEntry(entry);
        } catch (_) {
        } finally {
          state.pollInFlight = false;
        }
      }

      function onPollVisibility() {
        if (!state.pollLive || document.visibilityState !== 'visible') return;
        pollLiveRoom();
        publishPresence();
      }

      function startPollingRoom() {
        if (state.pollTimer) return;
        state.pollLive = true;
        state.pollSeenChat = new Set();
        setPresenceLabel('Live (polling)', 'Live presence and movement via the shared room store (about every 2.5s).');
        if (shareModalOpen) renderShareModal();
        document.addEventListener('visibilitychange', onPollVisibility);
        publishPresence();
        publishViewState(performance.now());
        state.pollTimer = setInterval(() => {
          if (document.visibilityState === 'hidden') return;
          pollLiveRoom();
          if (performance.now() - state.lastPresencePublish > 15000) publishPresence();
        }, 2500);
        pollLiveRoom();
      }

      function stopPollingRoom() {
        if (state.pollTimer) clearInterval(state.pollTimer);
        state.pollTimer = null;
        state.pollLive = false;
      }

      const COORD_KINDS = new Set(['team', 'assign', 'claim', 'progress', 'done', 'help']);
      const COORD_COOLDOWN_MS = 18000;
      const COORD_RESOLVE_MS = 18000;
      const COORD_CLAIM_TIMEOUT_MS = 30000;
      const COORD_ONSITE_MS = 8000;
      const CLIENT_BLOCKED_TERMS = ['<script', 'javascript:', 'system prompt', 'ignore previous'];

      function coordId() {
        return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      }

      function coordTime(entry) {
        return Math.round((Number(entry?.at) || Date.now() / 1000) * 1000);
      }

      function rememberCoordMemory(agent, event, importance = 2) {
        if (!agent || !agent.mind) return;
        agent.mind.memories = agent.mind.memories || [];
        agent.mind.memories.push({ event, importance });
        if (agent.mind.memories.length > 20) agent.mind.memories = agent.mind.memories.slice(-20);
      }

      function setAgentCoord(agent, patch) {
        if (!agent) return;
        agent.coord = { ...(agent.coord || {}), ...patch, updatedAt: Date.now() };
      }

      function freeAgentForCoord(agent, activeIds) {
        if (!agent || agent.isPlayer || !agent.id) return false;
        if (activeIds.has(agent.id)) return false;
        const status = agent.coord?.status;
        if (status === 'assigned' || status === 'claimed' || status === 'working') return false;
        if (agent.sleeping) return false;
        // Coordinated tasks are executed in the world. Free explorers take them
        // immediately; workers and chatting agents can step away once claimed.
        const availableStates = ['EXPLORING', 'GOING_TO_WORK', 'WORKING', 'IDLE', 'TALKING', 'LISTENING'];
        if (!availableStates.includes(agent.mind?.state)) return false;
        if ((agent.energy ?? 100) < 22) return false;
        return true;
      }

      function coordCandidates(agents, activeIds) {
        const free = agents.filter(agent => freeAgentForCoord(agent, activeIds));
        const exploring = free.filter(agent => agent.mind?.state === 'EXPLORING');
        return exploring.length ? exploring : free;
      }

      function prepareAgentForMission(agent) {
        if (!agent || agent.isPlayer) return;
        if (agent.mind?.state === 'WORKING' || agent.mind?.state === 'GOING_TO_WORK') {
          stopWorking(agent, '');
        }
        if (agent.mind && agent.mind.state !== 'EXPLORING') {
          agent.mind.state = 'EXPLORING';
          agent.mind.partnerId = null;
          agent.sleeping = false;
        }
      }

      function decideTeamAction({ agents = [], threads, now, lastActionAt = 0, cooldown = COORD_COOLDOWN_MS, task = '', mission = null, newId = coordId }) {
        if (!task || now - lastActionAt < cooldown) return null;
        const activeIds = new Set();
        for (const thread of threads.values()) {
          if (thread.status === 'assigned' || thread.status === 'active' || thread.status === 'working') {
            if (thread.leadId) activeIds.add(thread.leadId);
            if (thread.peerId) activeIds.add(thread.peerId);
          }
        }
        const candidates = coordCandidates(agents, activeIds);
        if (!candidates.length) return null;
        const lead = candidates.slice().sort((a, b) =>
          ((b.mind?.confidence || 0) - (a.mind?.confidence || 0)) || String(a.id).localeCompare(String(b.id))
        )[0];
        const peers = candidates.filter(agent => agent.id !== lead.id);
        const target = mission || (typeof state !== 'undefined' ? chooseCoordTarget(task) : { x: 0, z: 0, place: 'sector (0, 0)' });
        if (!peers.length) return { type: 'handled', threadId: newId(), leadId: lead.id, task, mission: target };
        const peer = peers.slice().sort((a, b) =>
          Math.hypot(a.x - lead.x, a.z - lead.z) - Math.hypot(b.x - lead.x, b.z - lead.z)
        )[0];
        return { type: 'assign', threadId: newId(), leadId: lead.id, peerId: peer.id, task, mission: target };
      }

      function coordHash(value) {
        let hash = 2166136261;
        const text = String(value || '');
        for (let i = 0; i < text.length; i++) {
          hash ^= text.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
        return hash >>> 0;
      }

      function coordPlaceFor(x, z) {
        if (!Number.isFinite(x) || !Number.isFinite(z)) return 'field site';
        let best = null;
        let bestDist = Infinity;
        for (const m of state.megaLandmarks || []) {
          const d = Math.hypot(m.x - x, m.z - z);
          if (d < bestDist) { bestDist = d; best = { label: 'Solar Relay', x: m.x, z: m.z }; }
        }
        for (const b of state.bridges || []) {
          const d = Math.hypot(b.x - x, b.z - z);
          if (d < bestDist) { bestDist = d; best = { label: 'River Bridge', x: b.x, z: b.z }; }
        }
        if (best && bestDist < 30) return `${best.label} (${best.x.toFixed(0)}, ${best.z.toFixed(0)})`;
        return `sector (${x.toFixed(0)}, ${z.toFixed(0)})`;
      }

      function isGoodMissionSite(x, z) {
        if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
        const edge = Math.max(16, (state.worldRadius || 60) - 5);
        const radius = Math.hypot(x, z);
        if (radius < 9 || radius > edge) return false;
        const onBridge = (state.bridges || []).some(b => Math.hypot(b.x - x, b.z - z) < 4.5);
        if (!onBridge && nearestRiverDistance(x, z) < 7) return false;
        for (const obs of state.obstacles || []) {
          if (Math.hypot(obs.x - x, obs.z - z) < (obs.r || 2) + 2.6) return false;
        }
        for (const b of state.buildings || []) {
          if (Math.hypot(b.x - x, b.z - z) < 9) return false;
        }
        return true;
      }

      function chooseCoordTarget(seedText = '') {
        const hash = coordHash(`${seedText}|${state.team.threads.size}`);
        const landmarks = Array.isArray(state.megaLandmarks) ? state.megaLandmarks : [];
        if (landmarks.length) {
          const m = landmarks[hash % landmarks.length];
          const baseAngle = Math.atan2(-m.z, -m.x) + (((hash >>> 8) % 6) * Math.PI) / 3;
          for (const offset of [8, 10.5, 13, 16]) {
            for (let k = 0; k < 6; k++) {
              const angle = baseAngle + (k * Math.PI) / 3;
              const x = m.x + Math.cos(angle) * offset;
              const z = m.z + Math.sin(angle) * offset;
              if (isGoodMissionSite(x, z)) {
                return { x: +x.toFixed(1), z: +z.toFixed(1), place: `Solar Relay (${m.x.toFixed(0)}, ${m.z.toFixed(0)})` };
              }
            }
          }
        }
        const bridges = Array.isArray(state.bridges) ? state.bridges : [];
        if (bridges.length) {
          const b = bridges[hash % bridges.length];
          if (isGoodMissionSite(b.x, b.z)) {
            return { x: +b.x.toFixed(1), z: +b.z.toFixed(1), place: 'River Bridge' };
          }
        }
        let seed = (hash ^ 0x9e3779b9) >>> 0;
        const nextRandom = () => {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          return seed / 4294967296;
        };
        const maxR = Math.max(22, (state.worldRadius || 60) - 6);
        for (let attempt = 0; attempt < 60; attempt++) {
          const angle = nextRandom() * Math.PI * 2;
          const r = 12 + Math.sqrt(nextRandom()) * Math.max(6, maxR - 12);
          const x = Math.cos(angle) * r;
          const z = Math.sin(angle) * r;
          if (isGoodMissionSite(x, z)) {
            return { x: +x.toFixed(1), z: +z.toFixed(1), place: `sector (${x.toFixed(0)}, ${z.toFixed(0)})` };
          }
        }
        for (const r of [12, 16, 20, 26]) {
          for (let k = 0; k < 12; k++) {
            const angle = (k * Math.PI) / 6;
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;
            if (isGoodMissionSite(x, z)) {
              return { x: +x.toFixed(1), z: +z.toFixed(1), place: `sector (${x.toFixed(0)}, ${z.toFixed(0)})` };
            }
          }
        }
        return { x: 12, z: 0, place: 'sector (12, 0)' };
      }

      function coordNum(value) {
        if (value === null || value === undefined || value === '') return null;
        const number = Number(value);
        return Number.isFinite(number) ? number : null;
      }

      function pickCoordTask() {
        const research = (state.artifacts?.research || []).slice(-1)[0];
        if (research?.title) return `Follow up on "${research.title}" and share one fresh finding.`;
        const landmarks = Array.isArray(state.megaLandmarks) ? state.megaLandmarks : [];
        if (landmarks.length) {
          const landmark = landmarks[Math.floor(Math.random() * landmarks.length)];
          const label = landmark.name || landmark.title || 'landmark';
          return `Scout ${label} and report back one useful observation.`;
        }
        return 'Patrol the plaza and share one useful observation with the team.';
      }

      function ensureMissionMarker(thread) {
        if (!thread || thread.status === 'done' || !Number.isFinite(thread.x) || !Number.isFinite(thread.z)) {
          if (thread) removeMissionMarker(thread.id);
          return;
        }
        let marker = state.missionMarkers.get(thread.id);
        if (marker) {
          marker.group.position.set(thread.x, 0.08, thread.z);
          return;
        }
        const group = new THREE.Group();
        group.position.set(thread.x, 0.08, thread.z);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
        const ring = new THREE.Mesh(new THREE.RingGeometry(2.5, 3.05, 36), ringMat);
        ring.rotation.x = -Math.PI / 2;
        group.add(ring);
        const pillarMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.55, 16, 12, 1, true), pillarMat);
        pillar.position.y = 8;
        group.add(pillar);
        scene.add(group);
        state.missionMarkers.set(thread.id, { group, ring, pillar, ringMat, pillarMat });
      }

      function removeMissionMarker(threadId) {
        const marker = state.missionMarkers.get(threadId);
        if (!marker) return;
        scene.remove(marker.group);
        marker.group.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) obj.material.dispose();
        });
        state.missionMarkers.delete(threadId);
      }

      function updateMissionMarkers(now) {
        if (!state.missionMarkers.size) return;
        for (const [threadId, marker] of state.missionMarkers) {
          const thread = state.team.threads.get(threadId);
          if (!thread || thread.status === 'done') {
            removeMissionMarker(threadId);
            continue;
          }
          const pulse = 1 + Math.sin(now * 0.004 + (thread.x || 0)) * 0.14;
          marker.ring.scale.setScalar(pulse);
          const color = thread.arrivedAt ? 0xfbbf24 : 0x38bdf8;
          marker.ringMat.color.setHex(color);
          marker.pillarMat.color.setHex(color);
        }
      }

      function activeCoordMission(ag) {
        if (!ag || ag.isPlayer || ag.coord?.role !== 'assignee') return null;
        if (ag.coord.status !== 'claimed' && ag.coord.status !== 'working') return null;
        const thread = ag.coord.threadId ? state.team.threads.get(ag.coord.threadId) : null;
        if (!thread || thread.status === 'done') return null;
        if (!Number.isFinite(thread.x) || !Number.isFinite(thread.z)) return null;
        return { thread, x: thread.x, z: thread.z, onsite: !!thread.arrivedAt || ag.coord.phase === 'onsite' };
      }

      function nearestRiverDistance(x, z) {
        try {
          return Math.min(Math.abs(x - riverXAtZ(z)), Math.abs(z - river2ZAtX(x)));
        } catch (_) {
          return 999;
        }
      }

      function describeMissionFinding(thread, worker) {
        const x = Number(thread.x) || 0;
        const z = Number(thread.z) || 0;
        const place = thread.place || coordPlaceFor(x, z);
        const notes = [];
        const landmark = (state.megaLandmarks || []).reduce((best, m) => {
          const d = Math.hypot(m.x - x, m.z - z);
          return !best || d < best.d ? { d, m } : best;
        }, null);
        if (landmark && landmark.d < 14) {
          notes.push(`the Solar Relay's ring is stable at (${landmark.m.x.toFixed(0)}, ${landmark.m.z.toFixed(0)})`);
        }
        if (nearestRiverDistance(x, z) < 16) {
          notes.push(`the river is ${state.weather === 'rain' ? 'running high' : 'calm and crossable'} nearby`);
        }
        const weatherLine = state.weather === 'rain' ? 'rain is steady' : state.weather === 'snow' ? 'snow is drifting in' : 'skies are clear';
        const nearby = state.agents.filter(a => a.id !== worker?.id && !a.isPlayer && Math.hypot(a.x - x, a.z - z) < 14);
        if (nearby.length) notes.push(`crossed paths with ${nearby[0].name} nearby`);
        if (!notes.length) notes.push(`${weatherLine} and the ground is easy to read`);
        return `Field report from ${place}: ${notes.slice(0, 2).join(', and ')}.`;
      }

      function arriveAtCoordMission(ag) {
        if (!ag || !ag.coord?.threadId) return;
        const thread = state.team.threads.get(ag.coord.threadId);
        if (!thread || thread.status === 'done' || thread.arrivedAt) return;
        const now = Date.now();
        thread.arrivedAt = now;
        thread.resolveAt = now + COORD_ONSITE_MS;
        thread.lastAt = now;
        thread.workerId = ag.id;
        setAgentCoord(ag, { phase: 'onsite', status: 'working' });
        const site = thread.place || coordPlaceFor(thread.x, thread.z);
        showThought(ag, `On site at ${site} — taking readings…`, 'normal');
        spawnParticles(thread.x, 1.2, thread.z, 0x38bdf8, 10);
        postCoord({
          kind: 'progress',
          threadId: thread.id,
          agentId: ag.id,
          targetAgentId: thread.leadId || '',
          text: `On site at ${site}. Gathering findings…`,
          phase: 'onsite',
          targetX: thread.x,
          targetZ: thread.z,
          place: site
        }, ag);
        if (isTeamPanelVisible()) renderTeamPanel();
      }

      function isTeamPanelVisible() {
        const view = document.getElementById('view-team');
        return !!view && !view.classList.contains('hidden');
      }

      function renderTeamPanel() {
        const roster = document.getElementById('team-roster');
        const threadsEl = document.getElementById('team-threads');
        const feedEl = document.getElementById('team-feed');
        const summary = document.getElementById('team-summary');
        if (!roster || !threadsEl || !feedEl) return;
        const people = (state.roomUsers || []).map(user => user.name).filter(Boolean);
        if (summary) {
          const active = [...state.team.threads.values()].filter(thread => thread.status !== 'done').length;
          summary.textContent = `${people.length} online · ${state.agents.length} agents · ${active} active thread${active === 1 ? '' : 's'}`;
        }
        roster.textContent = '';
        const items = [
          ...(state.roomUsers || []).map(user => ({
            key: `u:${user.userId}`,
            label: user.name || 'Explorer',
            sub: 'player',
            you: user.userId === state.userId
          })),
          ...state.agents.map(agent => ({
            key: `a:${agent.id}`,
            label: agent.name,
            sub: `${agent.role?.name || 'Agent'} · ${agent.coord?.status || agent.mind?.state?.toLowerCase() || 'idle'}`,
            you: agent.isPlayer
          }))
        ];
        if (!items.length) {
          const empty = document.createElement('div');
          empty.className = 'text-[10px] text-slate-500';
          empty.textContent = 'No one here yet.';
          roster.appendChild(empty);
        } else {
          for (const item of items.slice(-40)) {
            const row = document.createElement('div');
            row.className = 'flex items-center justify-between gap-2 rounded-lg bg-slate-900/70 border border-slate-700/60 px-2 py-1.5 text-[10px]';
            const left = document.createElement('span');
            left.className = item.you ? 'text-cyan-300' : 'text-slate-200';
            left.textContent = item.label;
            const right = document.createElement('span');
            right.className = 'shrink-0 text-[9px] text-slate-500';
            right.textContent = item.sub;
            row.append(left, right);
            roster.appendChild(row);
          }
        }
        threadsEl.textContent = '';
        const activeThreads = [...state.team.threads.values()].filter(thread => thread.status !== 'done').slice(-6).reverse();
        const agentLabel = (id) => state.agents.find(agent => agent.id === id)?.name || id || '?';
        if (!activeThreads.length) {
          const empty = document.createElement('div');
          empty.className = 'text-[10px] text-slate-500';
          empty.textContent = 'No active threads. Ask the team for something.';
          threadsEl.appendChild(empty);
        } else {
          for (const thread of activeThreads) {
            const row = document.createElement('div');
            row.className = 'rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-2 py-1.5 text-[10px]';
            const head = document.createElement('div');
            head.className = 'font-semibold text-cyan-200';
            const phase = thread.status === 'active'
              ? (thread.arrivedAt ? 'on site' : 'en route')
              : thread.status;
            head.textContent = `${phase} · ${thread.task}`;
            const meta = document.createElement('div');
            meta.className = 'text-[9px] text-slate-400';
            const site = Number.isFinite(thread.x) && Number.isFinite(thread.z)
              ? ` · ${thread.place || coordPlaceFor(thread.x, thread.z)}`
              : '';
            meta.textContent = `${agentLabel(thread.leadId)} → ${thread.peerId ? agentLabel(thread.peerId) : 'self'}${site}`;
            row.append(head, meta);
            threadsEl.appendChild(row);
          }
        }
        // Done threads awaiting review
        const doneThreads = [...state.team.threads.values()].filter(t => t.status === 'done' && !t.reviewDecision).slice(-4).reverse();
        if (doneThreads.length) {
          const divider = document.createElement('div');
          divider.className = 'text-[9px] text-slate-500 border-t border-slate-700/50 pt-1 mb-1';
          divider.textContent = 'Awaiting review';
          threadsEl.appendChild(divider);
          for (const thread of doneThreads) {
            const row = document.createElement('div');
            row.className = 'rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-2 py-1.5 text-[10px]';
            const head = document.createElement('div');
            head.className = 'font-semibold text-emerald-200';
            head.textContent = `done · ${thread.task}`;
            const meta = document.createElement('div');
            meta.className = 'text-[9px] text-slate-400';
            const site = Number.isFinite(thread.x) && Number.isFinite(thread.z)
              ? ` · ${thread.place || coordPlaceFor(thread.x, thread.z)}`
              : '';
            meta.textContent = `${agentLabel(thread.leadId)} → ${thread.peerId ? agentLabel(thread.peerId) : 'self'}${site} · ${thread.result || ''}`;
            const actions = document.createElement('div');
            actions.className = 'flex items-center gap-1 mt-1';
            const acceptBtn = document.createElement('button');
            acceptBtn.className = 'px-1.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 text-[9px] border border-emerald-500/30';
            acceptBtn.textContent = 'Accept';
            acceptBtn.onclick = () => reviewThread(thread.id, 'accept');
            const reopenBtn = document.createElement('button');
            reopenBtn.className = 'px-1.5 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 text-[9px] border border-amber-500/30';
            reopenBtn.textContent = 'Reopen';
            reopenBtn.onclick = () => reviewThread(thread.id, 'reopen');
            actions.append(acceptBtn, reopenBtn);
            row.append(head, meta, actions);
            threadsEl.appendChild(row);
          }
        }
        feedEl.textContent = '';
        const feed = state.team.feed.slice(-40).reverse();
        if (!feed.length) {
          const empty = document.createElement('div');
          empty.className = 'text-[10px] text-slate-500';
          empty.textContent = 'Team messages will appear here.';
          feedEl.appendChild(empty);
        } else {
          for (const entry of feed) {
            const row = document.createElement('div');
            row.className = 'rounded-lg bg-slate-900/60 px-2 py-1.5 text-[10px]';
            const head = document.createElement('div');
            head.className = 'flex items-center justify-between gap-2 text-[9px] text-slate-500';
            const who = document.createElement('span');
            who.textContent = `${entry.name || 'Unknown'} · ${entry.kind}`;
            const when = document.createElement('span');
            when.textContent = new Date(coordTime(entry)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            head.append(who, when);
            const body = document.createElement('div');
            body.className = 'text-slate-300';
            body.textContent = entry.text;
            row.append(head, body);
            feedEl.appendChild(row);
          }
        }
        populateTaskTargetSelect();
        renderTasks();
      }

      function applyCoordEntry(entry) {
        if (!entry || !entry.id) return;
        if (state.team.seen.has(entry.id)) return;
        state.team.seen.add(entry.id);
        if (state.team.seen.size > 400) state.team.seen.clear();
        state.team.feed.push(entry);
        if (state.team.feed.length > 60) state.team.feed.shift();

        const now = coordTime(entry);
        const threadId = String(entry.threadId || '');
        const sender = entry.agentId ? state.agents.find(agent => agent.id === entry.agentId) : null;
        const target = entry.targetAgentId ? state.agents.find(agent => agent.id === entry.targetAgentId) : null;
        const mx = coordNum(entry.targetX);
        const mz = coordNum(entry.targetZ);
        let thread = threadId ? state.team.threads.get(threadId) : null;

        if (entry.kind === 'assign' && threadId) {
          if (thread && thread.status === 'done') {
            if (isTeamPanelVisible()) renderTeamPanel();
            return;
          }
          thread = {
            id: threadId,
            leadId: entry.agentId,
            peerId: entry.targetAgentId,
            task: entry.text,
            status: 'assigned',
            createdAt: now,
            lastAt: now,
            resolveAt: 0,
            claimedAt: 0,
            arrivedAt: 0,
            deadline: 0,
            x: mx,
            z: mz,
            place: entry.place || ''
          };
          state.team.threads.set(threadId, thread);
          if (sender) setAgentCoord(sender, { threadId, task: entry.text, role: 'lead', peerId: entry.targetAgentId, status: 'assigned' });
          if (target) setAgentCoord(target, { threadId, task: entry.text, role: 'assignee', peerId: entry.agentId, status: 'assigned' });
          if (sender && !sender.isPlayer) rememberCoordMemory(sender, `Delegated: ${entry.text}`, 1);
          ensureMissionMarker(thread);
        } else if (entry.kind === 'claim' && threadId) {
          if (thread && thread.status === 'done') {
            if (isTeamPanelVisible()) renderTeamPanel();
            return;
          }
          if (!thread) {
            thread = {
              id: threadId,
              leadId: entry.targetAgentId,
              peerId: entry.agentId,
              task: entry.text,
              status: 'active',
              createdAt: now,
              lastAt: now,
              resolveAt: 0,
              claimedAt: now,
              arrivedAt: 0,
              deadline: 0,
              x: mx,
              z: mz,
              place: entry.place || ''
            };
            state.team.threads.set(threadId, thread);
          } else {
            if (!thread.arrivedAt) thread.status = 'active';
            thread.lastAt = now;
            if (!thread.peerId) thread.peerId = entry.agentId;
            if (!thread.leadId) thread.leadId = entry.targetAgentId;
            if (!Number.isFinite(thread.x) && mx !== null) thread.x = mx;
            if (!Number.isFinite(thread.z) && mz !== null) thread.z = mz;
            if (!thread.place && entry.place) thread.place = entry.place;
          }
          thread.claimedAt = thread.claimedAt || now;
          const hasSite = Number.isFinite(thread.x) && Number.isFinite(thread.z);
          const onsiteNow = !!thread.arrivedAt;
          if (hasSite) {
            // Travel tasks complete when the assignee reaches the site, so no
            // completion countdown starts until arrival.
            if (!onsiteNow) thread.resolveAt = 0;
            if (!thread.deadline) {
              const dist = sender ? Math.hypot(thread.x - sender.x, thread.z - sender.z) : 40;
              const speed = Math.max(1.5, (sender?.speed || 4.2) * (state.agentSpeedMult || 1));
              thread.deadline = now + Math.max(30000, Math.min(180000, (dist / speed) * 2200 + 15000));
            }
          } else if (!thread.resolveAt) {
            thread.resolveAt = now + COORD_RESOLVE_MS;
          }
          if (sender) {
            setAgentCoord(sender, {
              threadId,
              task: thread.task,
              role: 'assignee',
              peerId: entry.targetAgentId || thread.leadId,
              status: onsiteNow ? 'working' : 'claimed',
              claimPosted: true,
              phase: onsiteNow ? 'onsite' : (hasSite ? 'travel' : '')
            });
            // Step away from a desk or a chat so the assignee can walk the site.
            if (!onsiteNow) prepareAgentForMission(sender);
          }
          if (target) setAgentCoord(target, { threadId, task: thread.task, role: 'lead', peerId: entry.agentId, status: 'delegated' });
          ensureMissionMarker(thread);
          if (sender && !sender.isPlayer && !onsiteNow) {
            rememberCoordMemory(sender, `Accepted the task: ${thread.task}`, 2);
            showThought(sender, hasSite ? `On my way: ${thread.task}` : `On it: ${thread.task}`, 'normal');
          }
        } else if (entry.kind === 'progress' && threadId) {
          if (thread && thread.status !== 'done') {
            thread.status = 'active';
            thread.lastAt = now;
            if (!Number.isFinite(thread.x) && mx !== null) thread.x = mx;
            if (!Number.isFinite(thread.z) && mz !== null) thread.z = mz;
            if (!thread.place && entry.place) thread.place = entry.place;
            if (entry.phase === 'onsite') {
              thread.arrivedAt = thread.arrivedAt || now;
              thread.resolveAt = thread.resolveAt || now + COORD_ONSITE_MS;
              ensureMissionMarker(thread);
            } else if (!thread.resolveAt && !(Number.isFinite(thread.x) && Number.isFinite(thread.z))) {
              thread.resolveAt = now + COORD_RESOLVE_MS;
            }
            if (sender) setAgentCoord(sender, { threadId, status: 'working' });
            if (target) setAgentCoord(target, { threadId, status: 'delegated' });
          }
        } else if (entry.kind === 'done' && threadId) {
          const wasDone = thread?.status === 'done';
          if (thread) { thread.status = 'done'; thread.lastAt = now; thread.result = entry.text; }
          removeMissionMarker(threadId);
          if (sender) setAgentCoord(sender, { threadId, status: 'done' });
          if (target) setAgentCoord(target, { threadId, status: 'done' });
          if (sender && !sender.isPlayer && !wasDone) rememberCoordMemory(sender, `Finished: ${entry.text}`, 2);
          if (thread && !thread.leadNotified) {
            thread.leadNotified = true;
            if (target && !target.isPlayer && target.id !== sender?.id) rememberCoordMemory(target, `Received a completion report: ${entry.text}`, 1);
          }
        } else if (entry.kind === 'review' && threadId) {
          // Lead reviews a completed thread: accept (archive) or reopen.
          if (!thread || thread.status === 'done') {
            if (thread) {
              const decision = (entry.text || '').toLowerCase().includes('reopen') ? 'reopen' : 'accept';
              if (decision === 'reopen') {
                thread.status = 'active';
                thread.arrivedAt = 0;
                thread.resolveAt = now + COORD_RESOLVE_MS;
                thread.result = null;
                thread.reviewedAt = now;
                thread.reviewDecision = 'reopen';
                if (sender) setAgentCoord(sender, { threadId, status: 'working' });
                if (target) setAgentCoord(target, { threadId, status: 'delegated' });
                postCoord({ kind: 'progress', threadId, agentId: entry.agentId, targetAgentId: thread.leadId || '', text: 'Reopened for additional work.' }, sender);
                addNote('world', `${sender?.name || 'Lead'} reopened thread: ${thread.task}`);
              } else {
                thread.status = 'reviewed';
                thread.reviewedAt = now;
                thread.reviewDecision = 'accept';
                thread.reviewResult = entry.text;
                if (sender) setAgentCoord(sender, { threadId, status: 'done' });
                if (target) setAgentCoord(target, { threadId, status: 'done' });
                addNote('world', `${sender?.name || 'Lead'} accepted completion of: ${thread.task}`);
              }
              renderTeamPanel();
            }
          }
        } else if (entry.kind === 'review' && entry.artifactId) {
          // Artifact review: approve (move to research/code) or reject (discard).
          const artifactId = entry.artifactId;
          const pending = state.artifacts?.pendingReview || [];
          const idx = pending.findIndex(a => a.id === artifactId);
          if (idx !== -1) {
            const artifact = pending[idx];
            const decision = (entry.text || '').toLowerCase().includes('reject') ? 'reject' : 'approve';
            if (decision === 'approve') {
              artifact.status = 'approved';
              artifact.reviewedBy = entry.name;
              artifact.reviewedAt = new Date().toISOString();
              if (artifact.type === 'code') {
                state.artifacts.code.push(artifact);
                state.artifacts.code = state.artifacts.code.slice(-40);
              } else if (artifact.type === 'research') {
                state.artifacts.research.push(artifact);
                state.artifacts.research = state.artifacts.research.slice(-40);
              }
              pending.splice(idx, 1);
              addNote('work', `${entry.name} approved "${artifact.title}" — moved to ${artifact.type} archive.`);
            } else {
              pending.splice(idx, 1);
              addNote('work', `${entry.name} rejected "${artifact.title}" — discarded.`);
            }
            if (state.workPanelVisible) renderWorkPanel();
          }
        }

        applyUserTaskCoord(entry);

        if (isTeamPanelVisible()) renderTeamPanel();
      }

      async function postCoord(payload = {}, actor = null) {
        const text = String(payload.text || '').slice(0, 500).trim();
        if (!text) return null;
        if (CLIENT_BLOCKED_TERMS.some(term => text.toLowerCase().includes(term))) {
          showToast('That message contains a blocked pattern');
          return null;
        }
        const isAgent = !!actor && !actor.isPlayer;
        const entry = {
          id: coordId(),
          userId: isAgent ? `agent:${actor.id}` : state.userId,
          name: isAgent ? actor.name : (localStorage.getItem('rimaru_player_name') || 'Explorer'),
          kind: COORD_KINDS.has(payload.kind) ? payload.kind : 'team',
          text,
          threadId: String(payload.threadId || '').slice(0, 120),
          agentId: isAgent ? actor.id : (payload.agentId || ''),
          targetAgentId: String(payload.targetAgentId || '').slice(0, 120),
          taskType: payload.taskType || null,
          at: Date.now() / 1000
        };
        const tx = coordNum(payload.targetX);
        const tz = coordNum(payload.targetZ);
        if (tx !== null && tz !== null) {
          entry.targetX = +tx.toFixed(2);
          entry.targetZ = +tz.toFixed(2);
          entry.place = String(payload.place || '').slice(0, 80);
        }
        if (payload.phase) entry.phase = String(payload.phase).slice(0, 20);
        try {
          if (state.multiplayerSocket?.connected) {
            state.multiplayerSocket.emit('room-coord', { roomId: state.roomId, ...entry });
          } else if (state.pollLive) {
            const response = await fetch(`/api/room/${encodeURIComponent(state.roomId)}/coord`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(entry)
            });
            if (response.ok) {
              const data = await response.json().catch(() => null);
              if (data && data.entry && data.entry.id) applyCoordEntry(data.entry);
              return data && data.entry ? data.entry : entry;
            }
            if (response.status === 429) state.team.coordBlockedUntil = Date.now() + 5000;
            return null;
          }
        } catch (_) {}
        return null;
      }

      function claimPendingAssignments(now) {
        if (now < (state.team.coordBlockedUntil || 0)) return;
        for (const agent of state.agents) {
          if (agent.isPlayer || agent.coord?.status !== 'assigned') continue;
          // Only the assignee claims; the lead created the thread and must not
          // claim its own assignment.
          if (agent.coord?.role !== 'assignee') continue;
          // Wait for the server echo before claiming again, so one assignment
          // never produces a burst of duplicate claims.
          if (now - (agent.coord.lastClaimAt || 0) < 6000) continue;
          const thread = state.team.threads.get(agent.coord.threadId);
          if (!thread || thread.status !== 'assigned') continue;
          if (thread.leadId === agent.id) continue;
          if (thread.peerId && thread.peerId !== agent.id) continue;
          setAgentCoord(agent, { lastClaimAt: now });
          const payload = { kind: 'claim', threadId: thread.id, agentId: agent.id, targetAgentId: thread.leadId, text: `On it: ${thread.task}` };
          if (Number.isFinite(thread.x) && Number.isFinite(thread.z)) {
            payload.targetX = thread.x;
            payload.targetZ = thread.z;
            payload.place = thread.place || coordPlaceFor(thread.x, thread.z);
          }
          postCoord(payload, agent);
        }
      }

      function resolveThreads(now) {
        for (const [threadId, thread] of state.team.threads) {
          if (thread.status === 'done') continue;
          const lead = state.agents.find(agent => agent.id === thread.leadId);
          const workerId = thread.workerId || thread.peerId || thread.leadId;
          const worker = state.agents.find(agent => agent.id === workerId);
          if (!lead && !worker) {
            // Threads owned by agents that no longer exist (old room replay or
            // another tab's roster) should not linger forever.
            if (now - (thread.createdAt || 0) > 45000) {
              thread.status = 'done';
              thread.lastAt = now;
              removeMissionMarker(threadId);
            }
            continue;
          }
          if (thread.status === 'assigned' && now - thread.createdAt > COORD_CLAIM_TIMEOUT_MS) {
            if (!lead) continue;
            postCoord({ kind: 'done', threadId, agentId: lead.id, targetAgentId: thread.peerId || '', text: `Cancelled: no one took "${thread.task}"` }, lead);
            thread.status = 'done';
            thread.lastAt = now;
            setAgentCoord(lead, { threadId, status: 'done' });
            removeMissionMarker(threadId);
            if (thread.peerId) {
              const peer = state.agents.find(agent => agent.id === thread.peerId);
              if (peer) setAgentCoord(peer, { threadId, status: 'done' });
            }
            continue;
          }
          const hasSite = Number.isFinite(thread.x) && Number.isFinite(thread.z);
          if (thread.status === 'active' && hasSite && !thread.arrivedAt) {
            // En route: wait for arrival unless the travel budget runs out.
            if (thread.deadline && now > thread.deadline) {
              // Re-delegate: find another free agent to take over instead of standing down.
              const oldWorker = thread.peerId ? state.agents.find(a => a.id === thread.peerId) : null;
              if (oldWorker) {
                setAgentCoord(oldWorker, { threadId, status: 'done' });
                rememberCoordMemory(oldWorker, `Stood down: ${thread.task} (never reached site)`, 1);
              }
              const activeIds = new Set();
              for (const [tId, t] of state.team.threads) {
                if (t.status === 'done') continue;
                if (t.leadId) activeIds.add(t.leadId);
                if (t.peerId) activeIds.add(t.peerId);
              }
              const candidates = coordCandidates(state.agents, activeIds);
              const replacement = candidates.filter(a => a.id !== thread.leadId && a.id !== oldWorker?.id);
              if (replacement.length > 0) {
                const newWorker = replacement[0];
                thread.peerId = newWorker.id;
                thread.workerId = newWorker.id;
                thread.status = 'assigned';
                thread.arrivedAt = 0;
                thread.resolveAt = 0;
                const dist = Math.hypot(thread.x - newWorker.x, thread.z - newWorker.z);
                const speed = Math.max(1.5, (newWorker.speed || 4.2) * (state.agentSpeedMult || 1));
                thread.deadline = now + Math.max(30000, Math.min(180000, (dist / speed) * 2200 + 15000));
                thread.lastAt = now;
                setAgentCoord(newWorker, { threadId, task: thread.task, role: 'assignee', peerId: thread.leadId, status: 'assigned', claimPosted: true, phase: 'travel' });
                postCoord({
                  kind: 'assign',
                  threadId,
                  agentId: thread.leadId,
                  targetAgentId: newWorker.id,
                  text: `Re-delegated: ${thread.task}`,
                  targetX: thread.x,
                  targetZ: thread.z,
                  place: thread.place || coordPlaceFor(thread.x, thread.z),
                  phase: 'travel'
                }, state.agents.find(a => a.id === thread.leadId));
                addNote('world', `${thread.leadId ? state.agents.find(a => a.id === thread.leadId)?.name : 'Lead'} re-delegated "${thread.task}" to ${newWorker.name} after ${oldWorker?.name || 'assignee'} never reached the site.`);
                ensureMissionMarker(thread);
                renderTeamPanel();
                continue;
              }
              // No replacement available — stand down.
              if (!lead) continue;
              postCoord({ kind: 'done', threadId, agentId: lead.id, targetAgentId: thread.peerId || '', text: `Stood down: ${thread.task} (no one could reach the site)` }, lead);
              thread.status = 'done';
              thread.lastAt = now;
              setAgentCoord(lead, { threadId, status: 'done' });
              if (thread.peerId) {
                const peer = state.agents.find(agent => agent.id === thread.peerId);
                if (peer) setAgentCoord(peer, { threadId, status: 'done' });
              }
              removeMissionMarker(threadId);
            }
            continue;
          }
          if ((thread.status === 'active' || thread.status === 'working') && thread.resolveAt && now > thread.resolveAt) {
            if (!worker) continue;
            const onSite = !!thread.arrivedAt && hasSite;
            const result = onSite
              ? `Finished: ${describeMissionFinding(thread, worker)}`
              : (thread.peerId ? `Finished: ${thread.task}` : `Done: ${thread.task}`);
            if (!onSite) {
              postCoord({ kind: 'progress', threadId, agentId: worker.id, targetAgentId: thread.leadId || '', text: 'Almost there.' }, worker);
            }
            postCoord({ kind: 'done', threadId, agentId: worker.id, targetAgentId: thread.leadId || '', text: result }, worker);
            thread.status = 'done';
            thread.lastAt = now;
            setAgentCoord(worker, { threadId, status: 'done' });
            if (lead) setAgentCoord(lead, { threadId, status: 'done' });
            removeMissionMarker(threadId);
            if (!worker.isPlayer) {
              rememberCoordMemory(worker, result, 2);
              if (Number.isFinite(worker.credits)) worker.credits += 20;
              if (onSite) {
                addNote('world', `${worker.name} completed a coordinated mission — ${result}`);
                spawnParticles(thread.x, 1.4, thread.z, 0xfbbf24, 14);
                showThought(worker, result, 'learning');
              }
            }
          }
        }
      }

      function tickTeamCoordination(dt) {
        if (!state.running) return;
        state.team.timer += dt;
        if (state.team.timer < 1) return;
        state.team.timer = 0;
        const now = Date.now();
        if (now < (state.team.coordBlockedUntil || 0)) return;
        resolveThreads(now);
        claimPendingAssignments(now);
        if (now - state.team.lastAgentAction < COORD_COOLDOWN_MS) return;
        const task = pickCoordTask();
        const mission = chooseCoordTarget(task);
        const action = decideTeamAction({
          agents: state.agents,
          threads: state.team.threads,
          now,
          lastActionAt: state.team.lastAgentAction,
          task,
          mission
        });
        if (!action) return;
        state.team.lastAgentAction = now;
        if (action.type === 'assign') {
          const lead = state.agents.find(agent => agent.id === action.leadId);
          const peer = state.agents.find(agent => agent.id === action.peerId);
          if (!lead || !peer) return;
          const site = action.mission || mission;
          postCoord({ kind: 'assign', threadId: action.threadId, agentId: lead.id, targetAgentId: peer.id, text: action.task, targetX: site.x, targetZ: site.z, place: site.place }, lead);
          setAgentCoord(lead, { threadId: action.threadId, task: action.task, role: 'lead', peerId: peer.id, status: 'assigned' });
        } else if (action.type === 'handled') {
          const lead = state.agents.find(agent => agent.id === action.leadId);
          if (!lead) return;
          const site = action.mission || mission;
          postCoord({ kind: 'team', threadId: action.threadId, agentId: lead.id, text: `Taking this one myself: ${action.task}` }, lead);
          setAgentCoord(lead, { threadId: action.threadId, task: action.task, role: 'lead', peerId: null, status: 'working' });
          state.team.threads.set(action.threadId, {
            id: action.threadId,
            leadId: lead.id,
            peerId: null,
            task: action.task,
            status: 'working',
            createdAt: now,
            lastAt: now,
            resolveAt: now + 25000,
            x: site.x,
            z: site.z,
            place: site.place,
            arrivedAt: 0,
            deadline: 0
          });
        }
        if (isTeamPanelVisible()) renderTeamPanel();
      }

      function handleTeamRequest(text) {
        const now = Date.now();
        const activeIds = new Set();
        for (const thread of state.team.threads.values()) {
          if (thread.status === 'done') continue;
          if (thread.leadId) activeIds.add(thread.leadId);
          if (thread.peerId) activeIds.add(thread.peerId);
        }
        const candidates = coordCandidates(state.agents, activeIds);
        if (!candidates.length) {
          postCoord({ kind: 'help', text: `Everyone is busy right now (working, recharging or already on a mission). "${text}"` });
          renderTeamPanel();
          return;
        }
        const lead = candidates.slice().sort((a, b) =>
          ((b.mind?.confidence || 0) - (a.mind?.confidence || 0)) || String(a.id).localeCompare(String(b.id))
        )[0];
        const peers = candidates.filter(agent => agent.id !== lead.id);
        const threadId = coordId();
        const mission = chooseCoordTarget(text);
        if (peers.length) {
          const peer = peers.slice().sort((a, b) =>
            Math.hypot(a.x - lead.x, a.z - lead.z) - Math.hypot(b.x - lead.x, b.z - lead.z)
          )[0];
          postCoord({ kind: 'assign', threadId, agentId: lead.id, targetAgentId: peer.id, text, targetX: mission.x, targetZ: mission.z, place: mission.place }, lead);
          setAgentCoord(lead, { threadId, task: text, role: 'lead', peerId: peer.id, status: 'assigned' });
        } else {
          postCoord({ kind: 'team', threadId, agentId: lead.id, text: `Taking this one myself: ${text}` }, lead);
          setAgentCoord(lead, { threadId, task: text, role: 'lead', peerId: null, status: 'working' });
          state.team.threads.set(threadId, {
            id: threadId,
            leadId: lead.id,
            peerId: null,
            task: text,
            status: 'working',
            createdAt: now,
            lastAt: now,
            resolveAt: now + 25000,
            x: mission.x,
            z: mission.z,
            place: mission.place,
            arrivedAt: 0,
            deadline: 0
          });
        }
        state.team.lastAgentAction = now;
        renderTeamPanel();
      }

      function createUserTask({ title, type, targetAgentId, threadId } = {}) {
        if (!title || !type || !targetAgentId || !threadId) return null;
        const now = Date.now();
        const agent = state.agents.find(a => a.id === targetAgentId);
        if (!agent || agent.isPlayer) return null;
        const req = TASK_SKILL_REQS[type];
        if (req && req.skill) {
          const levels = agent.skillLevels || {};
          const current = levels[req.skill] || 0;
          if (current < req.minLevel) {
            showToast(`${agent.name} needs ${req.skill} L${req.minLevel} for "${type}" tasks (currently L${current}). Have them learn first.`);
            return null;
          }
        }
        const taskId = `task-${threadId}`;
        const task = {
          id: taskId,
          title,
          type,
          targetAgentId,
          leadId: state.userId,
          status: 'assigned',
          createdAt: now,
          deadline: now + 300000,
          progress: 0,
          result: null,
          threadId
        };
        state.team.tasks.set(taskId, task);

        agent.work = agent.work || { status: 'idle', progress: 0, task: null };
        agent.work.task = { kind: type, title, duration: type === 'survey' || type === 'patrol' ? 20 : 16 + Math.random() * 14 };
        agent.work.status = 'assigned';

        if (type === 'code' || type === 'research' || type === 'test' || type === 'review') {
          agent.mind.goal = 'WORK';
          agent.mind.state = 'GOING_TO_WORK';
          agent.sleeping = false;
          beginGoingToWork(agent, true);
        } else if (type === 'survey' || type === 'patrol') {
          agent.mind.goal = 'EXPLORE';
          agent.mind.state = 'EXPLORING';
          agent.sleeping = false;
          const angle = Math.random() * Math.PI * 2;
          const r = 15 + Math.random() * 30;
          agent.targetX = Math.cos(angle) * r;
          agent.targetZ = Math.sin(angle) * r;
          agent.pathQueue = [];
          agent.pathTargetKey = '';
          refreshAgentPath(agent);
        }

        showThought(agent, `New task: ${title} (${type}).`, 'normal');
        addNote('task', `${agent.name} assigned "${title}" (${type}) by you.`);
        renderTasks();
        renderTeamPanel();
        return task;
      }

      function populateTaskTargetSelect() {
        const select = document.getElementById('task-target');
        if (!select) return;
        const hasSelection = select.value;
        select.innerHTML = '<option value="">Choose agent</option>';
        for (const agent of state.agents) {
          if (agent.isPlayer) continue;
          const busy = agent.coord?.status === 'assigned' || agent.coord?.status === 'claimed' || agent.coord?.status === 'working';
          const levels = agent.skillLevels || {};
          const topSkills = Object.entries(levels)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map(([name, lvl]) => `${name} L${lvl}`)
            .join(', ');
          const option = document.createElement('option');
          option.value = agent.id;
          option.textContent = `${agent.name} (${agent.role?.name || 'Agent'})${topSkills ? ` · ${topSkills}` : ''}${busy ? ' · busy' : ''}`;
          option.disabled = busy;
          select.appendChild(option);
        }
        if (hasSelection) select.value = hasSelection;
      }

      function renderTasks() {
        const list = document.getElementById('task-list');
        if (!list) return;
        list.textContent = '';
        const tasks = [...state.team.tasks.values()].filter(t => t.status !== 'done').slice(-8);
        if (!tasks.length) {
          const empty = document.createElement('div');
          empty.className = 'text-[9px] text-slate-500';
          empty.textContent = 'No active tasks.';
          list.appendChild(empty);
          return;
        }
        for (const task of tasks) {
          const agent = state.agents.find(a => a.id === task.targetAgentId);
          const row = document.createElement('div');
          row.className = 'rounded-lg border border-slate-700/60 bg-slate-900/60 px-2 py-1.5 text-[9px]';
          const pct = Math.round((task.progress || 0) * 100);
          const req = TASK_SKILL_REQS[task.type];
          const agentLevels = agent?.skillLevels || {};
          const skillLine = req && req.skill
            ? ` · needs ${req.skill} L${req.minLevel} (agent L${agentLevels[req.skill] || 0})`
            : '';
          row.innerHTML = `
            <div class="font-semibold text-slate-200">${escapeHtml(task.title)}</div>
            <div class="flex items-center gap-1 text-[8px] text-slate-400">
              <span class="px-1 rounded bg-slate-800/60 border border-slate-600/50">${task.type}</span>
              <span>${agent?.name || '?'}</span>
              <span>· ${pct}%</span>
              <span>· ${task.status}</span>
              <span class="text-slate-500">${skillLine}</span>
            </div>
          `;
          list.appendChild(row);
        }
      }

      function applyUserTaskCoord(entry) {
        if (!entry || !entry.threadId) return;
        const taskId = `task-${entry.threadId}`;
        let task = state.team.tasks.get(taskId);
        const agent = entry.agentId ? state.agents.find(a => a.id === entry.agentId) : null;
        const target = entry.targetAgentId ? state.agents.find(a => a.id === entry.targetAgentId) : null;

        if (entry.kind === 'assign') {
          if (task && task.status === 'done') return;
          const alreadyLocal = !!task;
          if (!alreadyLocal) {
            task = {
              id: taskId,
              title: entry.text,
              type: entry.taskType || 'code',
              targetAgentId: entry.agentId || '',
              leadId: entry.userId || state.userId,
              status: 'assigned',
              createdAt: entry.at ? entry.at * 1000 : Date.now(),
              deadline: Date.now() + 300000,
              progress: 0,
              result: null,
              threadId: entry.threadId
            };
            state.team.tasks.set(taskId, task);
          }
          if (target && !alreadyLocal) {
            target.work = target.work || { status: 'idle', progress: 0, task: null };
            target.work.task = { kind: task.type, title: entry.text, duration: 16 + Math.random() * 14 };
            target.work.status = 'assigned';
          }
          renderTasks();
          renderTeamPanel();
        } else if (entry.kind === 'claim') {
          if (task) { task.status = 'active'; task.lastAt = Date.now(); }
          if (agent) { agent.work = agent.work || { status: 'idle', progress: 0, task: null }; agent.work.status = 'active'; }
          renderTasks();
          renderTeamPanel();
        } else if (entry.kind === 'progress') {
          if (task) { task.status = 'active'; task.lastAt = Date.now(); if (entry.progress !== undefined) task.progress = entry.progress; }
          renderTasks();
          renderTeamPanel();
        } else if (entry.kind === 'done') {
          if (task) { task.status = 'done'; task.lastAt = Date.now(); task.result = entry.text; task.progress = 1; }
          if (agent) { agent.work = agent.work || { status: 'idle', progress: 0, task: null }; agent.work.status = 'done'; agent.work.task = null; }
          renderTasks();
          renderTeamPanel();
        }
      }

      function appendAgentChat(role, text, label) {
        if (!agentChatMessages) return null;
        const row = document.createElement('div');
        row.className = role === 'you' ? 'mb-1 text-right text-cyan-200' : 'mb-1 text-left text-slate-200';
        row.textContent = `${label || (role === 'you' ? 'You' : 'Agent')}: ${text}`;
        agentChatMessages.appendChild(row);
        while (agentChatMessages.children.length > 60) agentChatMessages.removeChild(agentChatMessages.firstChild);
        agentChatMessages.scrollTop = agentChatMessages.scrollHeight;
        return row;
      }

      function getChatAgent() {
        if (state.followedAgentId) {
          return state.agents.find(agent => agent.id === state.followedAgentId) || null;
        }
        return state.agents[0] || null;
      }

      document.getElementById('btn-chat-voice')?.addEventListener('click', (event) => {
        agentChatVoiceEnabled = !agentChatVoiceEnabled;
        if (!agentChatVoiceEnabled && 'speechSynthesis' in window) speechSynthesis.cancel();
        event.target.textContent = agentChatVoiceEnabled ? 'Voice: On' : 'Voice: Off';
      });

      document.getElementById('btn-export-agent-chat')?.addEventListener('click', () => {
        const agent = getChatAgent();
        const history = agent?.chatHistory || [];
        const lines = history.map(entry => `[${new Date(entry.at || Date.now()).toISOString()}] ${entry.role === 'user' ? 'You' : agent.name}: ${entry.text}`);
        const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${agent?.name || 'agent'}-chat.txt`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });

      document.getElementById('btn-clear-agent-chat')?.addEventListener('click', () => {
        const agent = getChatAgent();
        if (agent) agent.chatHistory = [];
        if (agentChatMessages) agentChatMessages.innerHTML = '';
        agentChatUnread = 0;
        document.getElementById('agent-chat-unread')?.classList.add('hidden');
      });

      document.getElementById('agent-chat-mic')?.addEventListener('click', () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
          appendAgentChat('agent', 'Voice input is not supported by this browser.');
          return;
        }
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        recognition.onresult = event => {
          agentChatInput.value = event.results[0][0].transcript;
          document.getElementById('agent-chat-form')?.requestSubmit();
        };
        recognition.onerror = () => appendAgentChat('agent', 'I could not hear that clearly. Please try again.');
        recognition.start();
      });

      document.getElementById('agent-chat-form')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const text = agentChatInput?.value.trim();
        if (!text) return;
        const agent = getChatAgent();
        const chatMode = document.getElementById('agent-chat-mode')?.value || 'single';
        if (!agent) {
          appendAgentChat('agent', 'No agent is available yet.');
          return;
        }

        appendAgentChat('you', text);
        agentChatInput.value = '';
        agentChatTarget.textContent = `Talking to ${agent.name}`;

        if (chatMode === 'group') {
          if (state.multiplayerSocket?.connected) {
            state.multiplayerSocket.emit('room-chat', { roomId: state.roomId, message: text });
          } else if (state.pollLive) {
            fetch(`/api/room/${encodeURIComponent(state.roomId)}/chat`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: state.userId,
                name: localStorage.getItem('rimaru_player_name') || 'Explorer',
                message: text
              })
            }).catch(() => {});
          }
        }

        const commandReply = applyChatCommand(agent, text);
        const localReply = commandReply || createLocalAgentReply(agent, text);
        const localRow = appendAgentChat('agent', localReply, chatMode === 'group' ? agent.name : undefined);
        const priorHistory = (agent.chatHistory || [])
          .slice(-8)
          .map(entry => ({
            role: entry?.role === 'user' ? 'user' : 'assistant',
            text: String(entry?.text || '').slice(0, 400)
          }))
          .filter(entry => entry.text);

        if (chatMode === 'group') {
          const nearby = state.agents.filter(other =>
            other.id !== agent.id && Math.hypot(other.x - agent.x, other.z - agent.z) < 18
          ).slice(0, 4);
          for (const peer of nearby) {
            appendAgentChat('agent', createLocalAgentReply(peer, text), peer.name);
          }
        }
        showThought(agent, localReply, 'reply');

        agent.chatHistory = agent.chatHistory || [];
        agent.chatHistory.push({ role: 'user', text, at: Date.now() });
        agent.chatHistory.push({ role: 'agent', text: localReply, at: Date.now() });
        agent.chatHistory = agent.chatHistory.slice(-40);
        agent.mind.social = Math.min(100, (agent.mind.social || 50) + 8);
        agent.mind.relationships = agent.mind.relationships || {};
        agent.mind.relationships.user = Math.min(100, (agent.mind.relationships.user || 0) + 3);
        agent.mind.memories.push({ event: `User said: ${text.slice(0, 80)}`, importance: 2 });
        agent.mind.memories = agent.mind.memories.slice(-20);

        try {
          const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              provider: llmProviderState.provider,
              agentName: agent.name,
              role: agent.role?.name || 'Agent',
              job: agent.job?.title || '',
              personality: agent.personality || 'Curious Explorer',
              skills: (agent.skills || []).slice(0, 10),
              skillLevels: agent.skillLevels || {},
              memories: (agent.mind.memories || []).slice(-5).map(m => String(m?.event || m || '')).filter(Boolean),
              relationship: Number(agent.mind.relationships?.user || 0),
              activity: describeAgentActivity(agent),
              workingOn: agent.work?.task?.title || '',
              history: priorHistory,
              message: text
            })
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || data.error || 'Agent chat failed');

          const neuralReply = data.reply || localReply;
          if (localRow && localRow.isConnected) {
            localRow.textContent = `${chatMode === 'group' ? agent.name : 'Agent'}: ${neuralReply}`;
          } else {
            appendAgentChat('agent', neuralReply, chatMode === 'group' ? agent.name : undefined);
          }
          const unreadBadge = document.getElementById('agent-chat-unread');
          if (document.getElementById('agent-chat-messages')?.classList.contains('hidden')) {
            agentChatUnread++;
            if (unreadBadge) {
              unreadBadge.textContent = String(agentChatUnread);
              unreadBadge.classList.remove('hidden');
            }
          }
          if (agentChatVoiceEnabled && 'speechSynthesis' in window) {
            speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(neuralReply);
            utterance.rate = 1;
            speechSynthesis.speak(utterance);
          }
          const lastEntry = agent.chatHistory[agent.chatHistory.length - 1];
          if (lastEntry && lastEntry.role === 'agent' && !lastEntry.neural) {
            lastEntry.text = neuralReply;
            lastEntry.neural = true;
          } else {
            agent.chatHistory.push({ role: 'agent', text: neuralReply, at: Date.now(), neural: true });
          }
          agent.chatHistory = agent.chatHistory.slice(-40);
          showThought(agent, neuralReply, 'reply');
          addNote('chat', `You -> ${agent.name}: "${text}"`);
          addNote('chat', `${agent.name} -> You: "${neuralReply}"`);
        } catch (error) {
          // Keep the local-mind reply (including command results) when the neural provider is unavailable.
          if (localRow && !localRow.isConnected) appendAgentChat('agent', localReply, chatMode === 'group' ? agent.name : undefined);
          if (agentChatVoiceEnabled && 'speechSynthesis' in window) {
            speechSynthesis.cancel();
            speechSynthesis.speak(new SpeechSynthesisUtterance(localReply));
          }
          addNote('chat', `${agent.name} (local mind) -> You: "${localReply}"`);
        }
      });

      document.getElementById('btn-toggle-agent-chat')?.addEventListener('click', (event) => {
        const chatbox = document.getElementById('agent-chatbox');
        if (!chatbox) return;
        const messages = document.getElementById('agent-chat-messages');
        const form = document.getElementById('agent-chat-form');
        const collapsed = messages?.classList.toggle('hidden');
        form?.classList.toggle('hidden', Boolean(collapsed));
        event.target.textContent = collapsed ? '+' : '−';
        if (!collapsed) {
          agentChatUnread = 0;
          document.getElementById('agent-chat-unread')?.classList.add('hidden');
        }
      });

      document.getElementById('btn-toggle-sim').addEventListener('click', (e) => {
        state.running = !state.running;
        e.target.textContent = state.running ? 'Pause' : 'Resume';
        showToast(state.running ? 'Simulation resumed' : 'Simulation paused');
      });

      document.getElementById('btn-sim-speed').addEventListener('click', (e) => {
        const speeds = [1, 2, 4];
        const nextIdx = (speeds.indexOf(state.simSpeed) + 1) % speeds.length;
        state.simSpeed = speeds[nextIdx];
        e.target.textContent = state.simSpeed + 'x';
        showToast(`Simulation speed: ${state.simSpeed}x`);
      });

      document.getElementById('btn-spawn-agent').addEventListener('click', () => {
        const ag = spawnAgent('User');
        showToast(`Spawned ${ag.name} + ${ag.building.storeys}-storey tower`);
      });

      document.getElementById('btn-learn-now').addEventListener('click', () => {
        if (state.agents.length === 0) return;
        const ag = state.agents[Math.floor(Math.random() * state.agents.length)];
        learnSkillOnline(ag);
      });

      document.getElementById('form-teach-topic').addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('input-teach-topic');
        const mode = document.getElementById('select-cmd-mode').value;
        const text = inp.value.trim();
        if (!text || state.agents.length === 0) return;
        inp.value = '';

        // Pick followed agent, or named agent in text, or random
        let ag = state.followedAgentId ? state.agents.find(a => a.id === state.followedAgentId) : null;
        if (!ag) {
          ag = state.agents.find(a => text.toLowerCase().includes(a.name.toLowerCase())) ||
               state.agents[Math.floor(Math.random() * state.agents.length)];
        }

        if (mode === 'teach') {
          learnSkillOnline(ag, text);
          showToast(`${ag.name} is researching "${text}" online!`);
        } else {
          addNote('chat', `You -> ${ag.name}: "${text}"`);
          showThought(ag, 'Thinking with Coarena...', 'reply');

          fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, agentName: ag.name, provider: llmProviderState.provider, model: llmProviderState.model })
          })
            .then(async response => {
              const data = await response.json();
              if (!response.ok) throw new Error(data.detail || data.error || 'Chat request failed');
              return data;
            })
            .then(data => {
              const reply = data.reply || 'I could not generate a response.';
              showThought(ag, reply, 'reply');
              addNote('chat', `${ag.name} -> You: "${reply}"`);
              playChime(620, 0.08, 'sine');
            })
            .catch(error => {
              const fallback = 'Coarena is unavailable right now. Please try again shortly.';
              showThought(ag, fallback, 'reply');
              addNote('chat', `${ag.name} -> You: "${fallback}" (${error.message})`);
            });
        }
      });

      document.getElementById('btn-pov-cam').addEventListener('click', (e) => {
        state.povMode = !state.povMode;
        e.target.textContent = state.povMode ? '3rd Person' : 'Bot POV';
        const ag = state.agents.find(a => a.id === state.followedAgentId);
        if (ag) updateCamBanner(ag.name);
        showToast(state.povMode ? 'First-person Bot POV active' : 'Orbit follow active');
      });

      document.getElementById('btn-focus-rimaru').addEventListener('click', () => {
        state.followedAgentId = null;
        state.manualCam = true;
        camCtrl.target.set(0, 14, 0);
        camCtrl.spherical.radius = 85;
        updateCamBanner(null);
        showToast('Focused on Rimaru (Central Tower)');
      });

      document.getElementById('btn-toggle-labels').addEventListener('click', (e) => {
        state.labelsEnabled = !state.labelsEnabled;
        e.target.textContent = state.labelsEnabled ? 'Labels: On' : 'Labels: Off';
      });

      document.getElementById('btn-toggle-sound').addEventListener('click', (e) => {
        state.soundEnabled = !state.soundEnabled;
        e.target.textContent = state.soundEnabled ? 'Audio: On' : 'Audio: Off';
        if (state.soundEnabled) playChime(600, 0.08, 'sine');
      });

      document.getElementById('btn-free-cam').addEventListener('click', () => {
        state.followedAgentId = null;
        state.manualCam = true;
        updateCamBanner(null);
      });

      function focusMyAvatar() {
        const player = focusPlayerAgent();
        renderAgentsList();
        showToast(`${player.name}: WASD / Arrow keys to move, A/D turn`);
        return player;
      }
      document.getElementById('btn-my-avatar')?.addEventListener('click', focusMyAvatar);
      document.getElementById('player-pos-hud')?.addEventListener('click', focusMyAvatar);

      // ==========================================
      // Share Room panel: links, invites, presence, shared-save status & joining
      // ==========================================
      function buildRoomShareUrl(roomId = state.roomId) {
        const url = new URL(window.location.href);
        url.search = '';
        url.hash = '';
        url.searchParams.set('room', roomId);
        return url.toString();
      }

      async function copyTextToClipboard(text) {
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
          }
        } catch (_) {}
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '-1000px';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          ta.setSelectionRange(0, text.length);
          const ok = document.execCommand('copy');
          ta.remove();
          return ok;
        } catch (_) {
          return false;
        }
      }

      function parseRoomIdInput(value) {
        const raw = String(value || '').trim();
        if (!raw) return '';
        if (/^[a-zA-Z0-9_-]{3,40}$/.test(raw)) return raw;
        try {
          const candidate = new URL(raw, window.location.origin);
          const room = candidate.searchParams.get('room');
          if (room && /^[a-zA-Z0-9_-]{3,40}$/.test(room)) return room;
        } catch (_) {}
        return '';
      }

      function metaFromWorldPayload(payload) {
        if (!payload?.world) return null;
        const artifacts = payload.world.artifacts || {};
        const workStats = payload.world.workStats || {};
        const agents = Array.isArray(payload.agents) ? payload.agents : [];
        return {
          savedAt: payload.savedAt || null,
          token: payload.saveToken || payload.savedAt || null,
          agents: agents.length,
          working: agents.filter(a => a?.mind?.state === 'WORKING').length,
          worldRadius: payload.world.worldRadius,
          tasks: Number(workStats.tasks) || 0,
          greetings: Number(workStats.greetings) || 0,
          research: Array.isArray(artifacts.research) ? artifacts.research.length : 0,
          code: Array.isArray(artifacts.code) ? artifacts.code.length : 0
        };
      }

      function roomSaveTokenOf(payload) {
        return payload?.saveToken || payload?.savedAt || null;
      }

      function hasNewerRoomSave() {
        const meta = state.roomSaveMeta;
        if (!meta) return false;
        const token = meta.token || meta.savedAt;
        if (!token) return false;
        return token !== state.roomSaveToken;
      }

      function renderShareModal() {
        if (!shareModalOpen) return;
        const linkInput = document.getElementById('share-room-link');
        const shareUrl = buildRoomShareUrl();
        if (linkInput && linkInput.value !== shareUrl) linkInput.value = shareUrl;
        const idEl = document.getElementById('share-room-id');
        if (idEl) idEl.textContent = state.roomId;

        const statusEl = document.getElementById('share-room-status');
        if (statusEl) {
          const connected = state.multiplayerSocket?.connected && state.multiplayerEnabled;
          let text = 'Connecting to the room…';
          let cls = 'mt-0.5 text-[10px] text-slate-400';
          if (connected) {
            text = 'Live room · real-time presence, room chat and shared world save';
            cls = 'mt-0.5 text-[10px] text-emerald-300';
          } else if (state.pollLive) {
            text = 'Live room (polling) · presence, movement and chat via the shared room store (about every 2.5s)';
            cls = 'mt-0.5 text-[10px] text-emerald-300';
          } else if (state.roomRealtime === false) {
            text = 'Shared save mode · friends with this link load the same world save; live presence needs the Flask server';
            cls = 'mt-0.5 text-[10px] text-amber-300';
          } else if (state.multiplayerSocket && !state.multiplayerEnabled) {
            text = 'Reconnecting · sharing still works through this room\'s shared save';
            cls = 'mt-0.5 text-[10px] text-amber-300';
          }
          statusEl.textContent = text;
          statusEl.className = cls;
        }

        const nameInput = document.getElementById('share-player-name');
        if (nameInput && document.activeElement !== nameInput) {
          nameInput.value = localStorage.getItem('rimaru_player_name') || 'Explorer';
        }

        const playersEl = document.getElementById('share-online-list');
        const playersCount = document.getElementById('share-room-players-count');
        if (playersEl) {
          const connected = state.multiplayerSocket?.connected && state.multiplayerEnabled;
          const users = state.roomUsers || [];
          if (playersCount) {
            playersCount.textContent = connected
              ? `People in this room (${users.length})`
              : (state.pollLive ? `Live presence — polling (${users.length})` : 'Live presence');
          }
          const usersHtml = users.length
            ? users.map(user => {
                const isYou = user.userId === state.userId;
                return `<div class="flex items-center justify-between gap-2 rounded-lg bg-slate-950/50 px-2 py-1">
                  <span class="truncate text-[10px] text-slate-200">${escapeHtml(user.name || 'Explorer')}${isYou ? ' <span class="text-[9px] font-semibold text-cyan-300">(you)</span>' : ''}</span>
                  <span class="flex items-center gap-1 text-[9px] text-emerald-300"><span class="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400"></span>online</span>
                </div>`;
              }).join('')
            : '';
          if (connected) {
            playersEl.innerHTML = users.length
              ? usersHtml
              : '<div class="rounded-lg bg-slate-950/50 px-2 py-1.5 text-[10px] text-slate-500">You are the only one here right now — share the link to invite friends.</div>';
          } else if (state.pollLive) {
            playersEl.innerHTML = usersHtml || '<div class="rounded-lg bg-slate-950/50 px-2 py-1.5 text-[10px] text-slate-500">Waiting for the first live check-in…</div>';
          } else {
            playersEl.innerHTML = `<div class="rounded-lg bg-slate-950/50 px-2 py-1.5 text-[10px] leading-relaxed text-slate-500">${
              state.roomRealtime === false
                ? 'This host runs without live sockets. Friends who open your link still load the same shared world save.'
                : 'Waiting for the live room connection…'
            }</div>`;
          }
        }

        const meta = state.roomSaveMeta;
        const badge = document.getElementById('share-save-badge');
        const info = document.getElementById('share-save-info');
        const refreshBtn = document.getElementById('btn-refresh-shared-world');
        const hint = document.getElementById('share-save-hint');
        const newer = hasNewerRoomSave();
        if (badge) {
          if (!meta) {
            badge.textContent = 'No save yet';
            badge.className = 'rounded-md border border-slate-600/50 bg-slate-800/60 px-1.5 py-0.5 text-[9px] font-semibold text-slate-300';
          } else if (newer) {
            badge.textContent = 'Newer save available';
            badge.className = 'rounded-md border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300';
          } else {
            badge.textContent = 'Up to date';
            badge.className = 'rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300';
          }
        }
        if (info) {
          if (!meta) {
            info.textContent = 'No shared save exists for this room yet. It will be created automatically as the world runs (autosaves every 25s).';
          } else {
            const when = meta.savedAt ? new Date(meta.savedAt).toLocaleString() : 'unknown time';
            const via = meta.backend ? ` via ${escapeHtml(String(meta.backend))}` : '';
            info.innerHTML = `Last saved <strong class="text-slate-300">${escapeHtml(when)}</strong>${via}<br>${meta.agents} agents · ${meta.working} working · ${meta.tasks} tasks · ${meta.research} research · ${meta.code} code`;
          }
        }
        if (refreshBtn) {
          refreshBtn.disabled = !meta;
          refreshBtn.textContent = newer ? 'Load Newer Shared Save' : 'Load Latest Shared Save';
          refreshBtn.className = (newer
            ? 'flex-1 rounded-lg bg-amber-500/35 hover:bg-amber-500/50 px-2.5 py-1.5 text-[10px] font-semibold text-amber-100 transition cursor-pointer disabled:opacity-40 disabled:cursor-default'
            : 'flex-1 rounded-lg bg-slate-700/70 hover:bg-slate-600 px-2.5 py-1.5 text-[10px] font-semibold text-slate-200 transition cursor-pointer disabled:opacity-40 disabled:cursor-default');
        }
        const overwriteBtn = document.getElementById('btn-overwrite-shared-world');
        if (overwriteBtn) {
          overwriteBtn.classList.toggle('hidden', !(meta && newer));
          overwriteBtn.disabled = !(meta && newer);
        }
        if (hint) {
          hint.textContent = newer
            ? `Someone saved this shared room more recently${state.roomSaveConflict ? ' — your autosave is paused' : ''}. Load their save to sync up, or Overwrite to replace it with your current world.`
            : 'Everyone who opens the room link loads this shared world save. Autosave runs every 25s while a player is in the room.';
        }
      }

      async function refreshRoomInfo() {
        if (shareInfoInFlight) return null;
        shareInfoInFlight = true;
        try {
          const response = await fetch(`/api/room/${encodeURIComponent(state.roomId)}`, { cache: 'no-store' });
          if (!response.ok) return null;
          const info = await response.json();
          if (info.roomId !== state.roomId) return null;
          if (info.realtime === false) state.roomRealtime = false;
          state.roomSaveMeta = info.save ? { ...info.save, backend: info.saveBackend || undefined } : null;
          const metaToken = info.save?.token || info.save?.savedAt || '';
          if (!info.save || metaToken === state.roomSaveToken) state.roomSaveConflict = false;
          renderShareModal();
          return info;
        } catch (_) {
          return null;
        } finally {
          shareInfoInFlight = false;
        }
      }

      function openShareRoomModal() {
        shareModalOpen = true;
        const modal = document.getElementById('share-room-modal');
        if (!modal) return;
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        renderShareModal();
        refreshRoomInfo();
        clearInterval(sharePollTimer);
        sharePollTimer = setInterval(() => {
          if (shareModalOpen && document.visibilityState === 'visible') refreshRoomInfo();
        }, 15000);
      }

      function closeShareRoomModal() {
        shareModalOpen = false;
        const modal = document.getElementById('share-room-modal');
        if (modal) {
          modal.classList.add('hidden');
          modal.classList.remove('flex');
        }
        clearInterval(sharePollTimer);
        sharePollTimer = null;
      }

      function navigateToRoom(roomId) {
        const url = new URL(window.location.href);
        url.search = '';
        url.hash = '';
        url.searchParams.set('room', roomId);
        window.location.href = url.toString();
      }

      function savePlayerName() {
        const input = document.getElementById('share-player-name');
        const raw = String(input?.value || '').replace(/[<>\x00-\x1f]/g, '').trim().slice(0, 32);
        const name = raw || 'Explorer';
        localStorage.setItem('rimaru_player_name', name);
        if (input) input.value = name;
        const player = state.agents.find(a => a.isPlayer && a.playerId === state.userId);
        if (player && player.name !== name) {
          player.name = name;
          renderAgentsList();
          if (state.followedAgentId === player.id) updateCamBanner(name);
          addNote('world', `Your avatar is now named ${name}.`);
        }
        if (state.multiplayerSocket?.connected) {
          state.multiplayerSocket.emit('join-room', { roomId: state.roomId, userId: state.userId, name });
          showToast(`Display name set to ${name}`);
        } else if (state.pollLive) {
          publishPresence();
          showToast(`Display name saved: ${name}`);
        } else {
          showToast(`Display name saved: ${name}`);
        }
        renderShareModal();
      }

      document.getElementById('btn-share-room')?.addEventListener('click', async () => {
        openShareRoomModal();
        const copied = await copyTextToClipboard(buildRoomShareUrl());
        if (copied) {
          showToast(`Room ${state.roomId} link copied`);
        } else {
          const linkInput = document.getElementById('share-room-link');
          linkInput?.focus();
          linkInput?.select();
          showToast(`Room ${state.roomId} — link selected, press Ctrl+C to copy`);
        }
      });

      document.getElementById('room-presence')?.addEventListener('click', openShareRoomModal);
      document.getElementById('btn-close-share-room')?.addEventListener('click', closeShareRoomModal);
      document.getElementById('share-room-modal')?.addEventListener('click', (event) => {
        if (event.target?.id === 'share-room-modal') closeShareRoomModal();
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && shareModalOpen) closeShareRoomModal();
      });

      document.getElementById('btn-copy-room-link')?.addEventListener('click', async () => {
        const link = buildRoomShareUrl();
        const copied = await copyTextToClipboard(link);
        if (copied) showToast('Room link copied');
        else {
          document.getElementById('share-room-link')?.select();
          showToast('Press Ctrl+C to copy the selected link');
        }
      });

      document.getElementById('btn-copy-room-id')?.addEventListener('click', async () => {
        const copied = await copyTextToClipboard(state.roomId);
        showToast(copied ? 'Room ID copied' : `Room ID: ${state.roomId}`);
      });

      document.getElementById('btn-copy-room-invite')?.addEventListener('click', async () => {
        const invite = `Join my Rimaru world! ${buildRoomShareUrl()}`;
        const copied = await copyTextToClipboard(invite);
        showToast(copied ? 'Invite text copied' : 'Clipboard unavailable — use Copy Link instead');
      });

      document.getElementById('btn-save-player-name')?.addEventListener('click', savePlayerName);
      document.getElementById('share-player-name')?.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          savePlayerName();
        }
      });

      document.getElementById('btn-refresh-shared-world')?.addEventListener('click', () => {
        if (!state.roomSaveMeta) {
          showToast('No shared save exists for this room yet');
          return;
        }
        // Skip our own unload/visibility autosave so it cannot overwrite the newer shared save we are loading.
        skipNextServerSave = true;
        showToast('Loading latest shared save…');
        window.location.reload();
      });

      document.getElementById('btn-overwrite-shared-world')?.addEventListener('click', async () => {
        const meta = state.roomSaveMeta;
        if (!meta) return;
        const when = meta.savedAt ? new Date(meta.savedAt).toLocaleString() : 'a newer save';
        if (!window.confirm(`Overwrite the shared save from ${when} with your current world?`)) return;
        // Adopt the latest server token as our save base, then write immediately.
        state.roomSaveToken = meta.token || meta.savedAt || '';
        state.roomSaveConflict = false;
        await persistWorldSave(true);
        renderShareModal();
      });

      document.getElementById('btn-join-room')?.addEventListener('click', () => {
        const input = document.getElementById('share-join-input');
        const roomId = parseRoomIdInput(input?.value);
        if (!roomId) {
          showToast('Enter a valid room ID or room link');
          return;
        }
        if (roomId === state.roomId) {
          showToast('You are already in this room');
          return;
        }
        navigateToRoom(roomId);
      });
      document.getElementById('share-join-input')?.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          document.getElementById('btn-join-room')?.click();
        }
      });

      document.getElementById('btn-new-room')?.addEventListener('click', () => {
        let roomId = 'world-' + Math.random().toString(36).slice(2, 8);
        while (roomId === state.roomId) roomId = 'world-' + Math.random().toString(36).slice(2, 8);
        navigateToRoom(roomId);
      });

      document.getElementById('btn-toggle-panel').addEventListener('click', () => {
        state.panelOpen = !state.panelOpen;
        sidePanel.style.transform = state.panelOpen ? 'translateX(0)' : 'translateX(110%)';
      });

      const tabs = [
        { btn: 'tab-notepad', view: 'view-notepad' },
        { btn: 'tab-agents', view: 'view-agents' },
        { btn: 'tab-team', view: 'view-team' },
        { btn: 'tab-work', view: 'view-work' },
        { btn: 'tab-settings', view: 'view-settings' }
      ];
      tabs.forEach(t => {
        document.getElementById(t.btn).addEventListener('click', () => {
          tabs.forEach(o => {
            const b = document.getElementById(o.btn);
            const v = document.getElementById(o.view);
            if (o.btn === t.btn) {
              b.className = 'flex-1 py-2.5 text-xs font-semibold text-cyan-300 border-b-2 border-cyan-400 cursor-pointer';
              v.classList.remove('hidden');
              v.classList.add('flex');
            } else {
              b.className = 'flex-1 py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-200 border-b-2 border-transparent cursor-pointer';
              v.classList.add('hidden');
              v.classList.remove('flex');
            }
          });
          state.workPanelVisible = t.btn === 'tab-work';
          if (t.btn === 'tab-agents') {
            renderAgentsList();
            drawRelationshipGraph();
          }
          if (t.btn === 'tab-work') renderWorkPanel();
          if (t.btn === 'tab-team') renderTeamPanel();
        });
      });

      document.getElementById('form-team')?.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = document.getElementById('team-input');
        const text = input?.value.trim();
        if (!text) return;
        if (input) input.value = '';
        postCoord({ kind: 'team', text });
        handleTeamRequest(text);
      });

      document.getElementById('form-task')?.addEventListener('submit', (event) => {
        event.preventDefault();
        const titleInput = document.getElementById('task-title');
        const typeSelect = document.getElementById('task-type');
        const targetSelect = document.getElementById('task-target');
        const submitBtn = document.getElementById('btn-task-submit');
        const title = titleInput?.value.trim();
        const type = typeSelect?.value || 'code';
        const targetAgentId = targetSelect?.value || '';
        if (!title || !targetAgentId) return;
        const agent = state.agents.find(a => a.id === targetAgentId);
        if (!agent || agent.isPlayer) return;
        const threadId = coordId();
        const mission = chooseCoordTarget(title);
        const payload = {
          kind: 'assign',
          threadId,
          agentId: state.userId,
          targetAgentId,
          text: title,
          taskType: type,
          targetX: mission.x,
          targetZ: mission.z,
          place: mission.place,
          phase: 'travel'
        };
        postCoord(payload);
        createUserTask({ title, type, targetAgentId, threadId });
        if (titleInput) titleInput.value = '';
        populateTaskTargetSelect();
      });

      const taskTypeSelect = document.getElementById('task-type');
      const taskReqHint = document.getElementById('task-req-hint');
      if (taskTypeSelect && taskReqHint) {
        taskTypeSelect.addEventListener('change', () => {
          const type = taskTypeSelect.value;
          const req = TASK_SKILL_REQS[type];
          if (req && req.skill) {
            taskReqHint.textContent = `Requires ${req.skill} L${req.minLevel}+`;
            taskReqHint.className = 'text-[8px] mt-0.5 text-amber-400';
          } else {
            taskReqHint.textContent = 'No skill requirement';
            taskReqHint.className = 'text-[8px] mt-0.5 text-slate-500';
          }
        });
        // Initialize hint
        taskTypeSelect.dispatchEvent(new Event('change'));
      }

      document.querySelectorAll('.np-filter').forEach(btn => {
        btn.addEventListener('click', () => {
          state.filter = btn.dataset.filter;
          document.querySelectorAll('.np-filter').forEach(b => {
            b.className = b === btn
              ? 'np-filter px-2 py-1 rounded bg-cyan-500/30 text-cyan-200 font-medium cursor-pointer'
              : 'np-filter px-2 py-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer';
          });
          renderNotepad();
        });
      });

      document.getElementById('btn-clear-notepad').addEventListener('click', () => {
        state.notepad = [];
        notepadEl.innerHTML = '';
        showToast('Notepad cleared');
      });

      document.getElementById('btn-download-notepad').addEventListener('click', () => {
        const lines = state.notepad.map(n => `[${n.time}] [${n.category.toUpperCase()}] ${n.text}`);
        const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'rimaru_agent_notepad.txt';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Downloaded rimaru_agent_notepad.txt');
      });

      document.getElementById('slider-exp-rate').addEventListener('input', (e) => {
        state.expansionRate = parseFloat(e.target.value);
        document.getElementById('lbl-exp-rate').textContent = state.expansionRate.toFixed(2) + ' u/s';
      });

      document.getElementById('slider-thought-dur').addEventListener('input', (e) => {
        state.thoughtDuration = parseFloat(e.target.value);
        document.getElementById('lbl-thought-dur').textContent = state.thoughtDuration.toFixed(1) + ' s';
      });

      document.getElementById('slider-agent-speed').addEventListener('input', (e) => {
        state.agentSpeedMult = parseFloat(e.target.value);
        document.getElementById('lbl-agent-speed').textContent = state.agentSpeedMult.toFixed(1) + 'x';
      });

      document.getElementById('slider-sky-time').addEventListener('input', (e) => {
        state.skyTime = parseInt(e.target.value, 10);
        updateSkyColors(state.skyTime);
      });

      document.getElementById('chk-sky-cycle').addEventListener('change', (e) => {
        state.skyCycle = e.target.checked;
        showToast(state.skyCycle ? 'Auto Day/Night cycle enabled' : 'Auto Day/Night cycle paused');
      });

      document.getElementById('select-weather').addEventListener('change', (e) => {
        state.weather = e.target.value;
        if (state.weather === 'clear') {
          weatherMat.opacity = 0.0;
        } else if (state.weather === 'rain') {
          weatherMat.color.setHex(0x38bdf8);
          weatherMat.size = 0.65;
          weatherMat.opacity = 0.72;
        } else {
          weatherMat.color.setHex(0xe0f2fe);
          weatherMat.size = 1.1;
          weatherMat.opacity = 0.85;
        }
        addNote('world', `Weather shifted to ${state.weather.toUpperCase()}.`);
        showToast(`Weather: ${state.weather}`);
      });

      let skipNextServerSave = false;

      function buildWorldSavePayload() {
        return {
          version: 1,
          savedAt: new Date().toISOString(),
          saveToken: Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36),
          world: {
            roomId: state.roomId,
            worldRadius: state.worldRadius,
            maxRadius: state.maxRadius,
            expansionRate: state.expansionRate,
            thoughtDuration: state.thoughtDuration,
            agentSpeedMult: state.agentSpeedMult,
            simSpeed: state.simSpeed,
            skyTime: state.skyTime,
            skyCycle: state.skyCycle,
            weather: state.weather,
            totalDistance: state.totalDistance,
            totalChats: state.totalChats,
            nextAgentIndex: state.nextAgentIndex,
            llmProvider: llmProviderState.provider,
            llmModel: llmProviderState.model,
            llmDecisionsEnabled: llmProviderState.decisionsEnabled,
            artifacts: state.artifacts,
            workStats: state.workStats,
            mesh: state.mesh,
            nextArtifactId: state.nextArtifactId
          },
          agents: state.agents.map(a => ({
            id: a.id,
            name: a.name,
            role: a.role.name,
            personality: a.personality,
            generation: a.generation || 1,
            lineageRoot: a.lineageRoot || a.name,
            color: a.color,
            x: a.x,
            z: a.z,
            heading: a.heading,
            targetX: a.targetX,
            targetZ: a.targetZ,
            speed: a.speed,
            distanceTraveled: a.distanceTraveled,
            stepAccum: a.stepAccum,
            stuckTime: a.stuckTime,
            stuckRecoveryCooldown: a.stuckRecoveryCooldown,
            chatHistory: Array.isArray(a.chatHistory) ? a.chatHistory.slice(-40) : [],
            commonSense: a.commonSense,
            lastProgressX: a.lastProgressX,
            lastProgressZ: a.lastProgressZ,
            walkPhase: a.walkPhase,
            energy: a.energy,
            credits: a.credits,
            skills: a.skills,
            knowledge: Array.isArray(a.knowledge) ? a.knowledge.slice(-80) : [],
            awareness: Math.round(a.awareness || 0),
            selfConcept: a.selfConcept || '',
            nextReflectionAt: a.nextReflectionAt || 0,
            jobKind: a.job?.kind || 'research',
            work: a.work ? { progress: a.work.progress || 0, task: a.work.task || null } : null,
            sleeping: a.sleeping === true,
            forcedWorkUntil: a.forcedWorkUntil || 0,
            isPlayer: a.isPlayer === true,
            playerId: a.playerId || null,
            mind: {
              ...a.mind,
              memories: Array.isArray(a.mind.memories)
                ? a.mind.memories.slice(-20)
                : Array.from(a.mind.memories || []).slice(-20)
            },
            building: { x: a.building.x, z: a.building.z, storeys: a.building.storeys }
          }))
        };
      }

      let worldSaveInFlight = false;

      async function persistWorldSave(showConfirmation = false) {
        if (skipNextServerSave || worldSaveInFlight) return;
        worldSaveInFlight = true;
        try {
          await persistWorldSaveInner(showConfirmation);
        } finally {
          worldSaveInFlight = false;
        }
      }

      async function persistWorldSaveInner(showConfirmation = false) {
        if (skipNextServerSave) return;
        const payload = buildWorldSavePayload();
        let body = '';
        try {
          body = JSON.stringify(payload);
          localStorage.setItem(`rimaru_3d_world_save:${state.roomId}`, body);
        } catch (_) {}
        // A newer shared save was detected: stop pushing to the server until the
        // player loads it or explicitly chooses to overwrite it from the share panel.
        if (state.roomSaveConflict) {
          if (showConfirmation) showToast('Autosave paused: a newer shared save exists');
          return;
        }
        try {
          // Browsers reject keepalive requests whose body exceeds ~64 KB, so only use it for small payloads.
          const requestInit = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body
          };
          if (body.length < 60000) requestInit.keepalive = true;
          const baseToken = encodeURIComponent(state.roomSaveToken || '');
          const response = await fetch(`/api/save?saveId=${encodeURIComponent(state.roomId)}-auto&baseToken=${baseToken}`, requestInit);
          if (response.status === 409) {
            const conflict = await response.json().catch(() => null);
            state.roomSaveConflict = true;
            if (conflict?.save) {
              state.roomSaveMeta = { ...conflict.save, backend: conflict.storage || undefined };
            }
            renderShareModal();
            showToast('Newer shared save exists — autosave paused. Open Share Room to load or overwrite.');
            return;
          }
          if (response.ok) {
            const result = await response.json().catch(() => null);
            if (result?.storage) updateStorageBadge({ backend: result.storage, durable: result.durable });
            state.roomSaveConflict = false;
            state.roomSaveToken = roomSaveTokenOf(payload);
            state.roomSaveMeta = metaFromWorldPayload(payload);
            if (shareModalOpen) renderShareModal();
          }
          if (showConfirmation) showToast('World autosaved');
        } catch (_) {
          if (showConfirmation) showToast('World saved locally');
        }
      }

      document.getElementById('btn-save-local').addEventListener('click', () => {
        try {
          const payload = buildWorldSavePayload();
          localStorage.setItem(`rimaru_3d_world_save:${state.roomId}`, JSON.stringify(payload));
          fetch(`/api/save?saveId=${encodeURIComponent(state.roomId)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          })
            .then(response => response.ok ? response.json() : null)
            .then(result => {
              if (result?.storage) updateStorageBadge({ backend: result.storage, durable: result.durable });
            })
            .catch(() => {});
          showToast('Saved world state to browser + server storage');
          addNote('world', `Saved snapshot (${state.agents.length} agents, R=${state.worldRadius.toFixed(0)}m) to browser.`);
        } catch (_) {
          showToast('Browser storage unavailable in preview');
        }
      });

      const AUTOSAVE_INTERVAL_MS = 25000;
      let autosaveTimer = null;

      function startWorldAutosave() {
        if (autosaveTimer) clearInterval(autosaveTimer);
        autosaveTimer = setInterval(() => {
          persistWorldSave(false);
        }, AUTOSAVE_INTERVAL_MS);
      }

      window.addEventListener('beforeunload', () => {
        const payload = buildWorldSavePayload();
        let serialized = '';
        try {
          serialized = JSON.stringify(payload);
          localStorage.setItem(`rimaru_3d_world_save:${state.roomId}`, serialized);
        } catch (_) {}
        // sendBeacon enforces a ~64 KB limit too; larger worlds rely on the localStorage copy on unload.
        if (!skipNextServerSave && serialized && serialized.length < 60000) {
          try {
            const baseToken = encodeURIComponent(state.roomSaveToken || '');
            navigator.sendBeacon(`/api/save?saveId=${encodeURIComponent(state.roomId)}-auto&baseToken=${baseToken}`, new Blob([JSON.stringify({ ...payload, saveId: `${state.roomId}-auto` })], { type: 'application/json' }));
          } catch (_) {}
        }
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') persistWorldSave(false);
      });

      document.getElementById('btn-load-local').addEventListener('click', async () => {
        try {
          let raw = null;
          try {
            const serverResponse = await fetch(`/api/save?saveId=${encodeURIComponent(state.roomId)}-auto`);
            if (serverResponse.ok) raw = JSON.stringify(await serverResponse.json());
          } catch (_) {}
          raw = raw || localStorage.getItem(`rimaru_3d_world_save:${state.roomId}`);
          if (!raw) {
            showToast('No saved world found in this browser');
            return;
          }
          const payload = JSON.parse(raw);
          if (!payload || payload.version !== 1 || !payload.world || !Array.isArray(payload.agents)) {
            showToast('Saved world is incompatible or corrupted');
            return;
          }

          for (const agent of state.agents) {
            scene.remove(agent.mesh);
            const bubble = state.thoughtBubbles.get(agent.id);
            if (bubble) bubble.remove();
            const buildingLabel = state.buildingLabels.get(agent.building.id);
            if (buildingLabel) buildingLabel.el.remove();
          }
          for (const building of state.buildings) {
            scene.remove(building.group);
            if (building.annex?.group) scene.remove(building.annex.group);
          }
          state.agents = [];
          state.buildings = [];
          state.greetCooldowns = new Map();
          state.artifacts = { research: [], code: [], pendingReview: [] };
          state.workStats = { tasks: 0, greetings: 0 };
          state.nextArtifactId = 1;
          state.obstacles = [{ x: 0, z: 0, r: 7.4, type: 'Rimaru' }];
          state.buildingLabels.forEach(entry => entry.el.remove());
          state.buildingLabels.clear();
          state.thoughtBubbles.clear();

          Object.assign(state, payload.world);
          ensureMesh(state);
          state.worldRadius = Math.max(75, Math.min(state.maxRadius || 340, Number(payload.world.worldRadius) || 75));
          state.nextAgentIndex = Number(payload.world.nextAgentIndex) || payload.agents.length;
          const savedArtifacts = payload.world.artifacts || {};
          state.artifacts = {
            research: Array.isArray(savedArtifacts.research) ? savedArtifacts.research.slice(-40) : [],
            code: Array.isArray(savedArtifacts.code) ? savedArtifacts.code.slice(-40) : []
          };
          state.workStats = {
            tasks: Number(payload.world.workStats?.tasks) || 0,
            greetings: Number(payload.world.workStats?.greetings) || 0
          };
          state.nextArtifactId = Number(payload.world.nextArtifactId) || 1;
          state.greetCooldowns = new Map();
          state.roomSaveToken = roomSaveTokenOf(payload);
          state.roomSaveMeta = metaFromWorldPayload(payload);
          state.roomSaveConflict = false;
          state.running = true;
          state.filter = 'all';
          state.followedAgentId = null;

          if (payload.world.llmProvider) {
            llmProviderState.provider = payload.world.llmProvider;
            llmProviderState.model = payload.world.llmModel || '';
            llmProviderState.decisionsEnabled = payload.world.llmDecisionsEnabled === true;
            const providerSelect = document.getElementById('select-llm-provider');
            const checkbox = document.getElementById('chk-llm-decisions');
            if (providerSelect) providerSelect.value = llmProviderState.provider;
            if (checkbox) {
              checkbox.checked = llmProviderState.decisionsEnabled;
              checkbox.disabled = !llmProviderState.decisionsEnabled;
            }
          }

          groundMesh.scale.set(state.worldRadius, 1, state.worldRadius);
          frontierRing.scale.set(state.worldRadius, 1, state.worldRadius);
          updateMountains();
          extendRiverTo(state.worldRadius);

          for (const saved of payload.agents.slice(0, 40)) {
            if (saved.isPlayer && saved.playerId && saved.playerId !== state.userId) continue;
            const role = ROLES.find(r => r.name === saved.role) || ROLES[0];
            const x = Number.isFinite(saved.x) ? saved.x : 0;
            const z = Number.isFinite(saved.z) ? saved.z : 0;
            const mesh = createHumanoidBotMesh(saved.color || COLORS[0], saved.id, role.name);
            mesh.position.set(x, 0, z);
            mesh.rotation.y = Number(saved.heading) || 0;

            const agent = {
              id: String(saved.id || 'ag_loaded_' + state.nextAgentIndex++),
              name: String(saved.name || 'Loaded Agent').slice(0, 40),
              color: Number(saved.color) || COLORS[0],
              role,
              personality: String(saved.personality || 'Curious Explorer'),
              generation: saved.generation || 1,
              lineageRoot: saved.lineageRoot || saved.name,
              x,
              z,
              heading: Number(saved.heading) || 0,
              targetX: Number(saved.targetX) || x,
              targetZ: Number(saved.targetZ) || z,
              speed: Number(saved.speed) || 5,
              distanceTraveled: Number(saved.distanceTraveled) || 0,
              stepAccum: Number(saved.stepAccum) || 0,
              stuckTime: Number(saved.stuckTime) || 0,
              stuckRecoveryCooldown: Number(saved.stuckRecoveryCooldown) || 0,
              commonSense: saved.commonSense || null,
              lastProgressX: Number.isFinite(saved.lastProgressX) ? saved.lastProgressX : x,
              lastProgressZ: Number.isFinite(saved.lastProgressZ) ? saved.lastProgressZ : z,
              walkPhase: Number(saved.walkPhase) || 0,
              energy: Math.max(0, Math.min(100, Number(saved.energy) || 100)),
              credits: Math.max(0, Number(saved.credits) || 0),
              skills: Array.isArray(saved.skills) ? saved.skills.map(s => String(s)).slice(0, 30) : [],
              skillLevels: typeof saved.skillLevels === 'object' && saved.skillLevels !== null ? saved.skillLevels : {},
              knowledge: Array.isArray(saved.knowledge) ? saved.knowledge.slice(-80) : [],
              awareness: Number(saved.awareness) || 0,
              selfConcept: saved.selfConcept || '',
              nextReflectionAt: Number(saved.nextReflectionAt) || 0,
              mind: {
                goal: saved.mind?.goal || 'Explore & find other agents',
                lastThought: saved.mind?.lastThought || 'Loaded from browser.',
                chatCooldown: Number(saved.mind?.chatCooldown) || 1,
                learnCooldown: Number(saved.mind?.learnCooldown) || 8,
                buildCooldown: Number(saved.mind?.buildCooldown) || 24,
                state: ['EXPLORING', 'RECHARGING', 'TALKING', 'LISTENING', 'WORKING', 'GOING_TO_WORK', 'IDLE'].includes(saved.mind?.state) ? saved.mind.state : 'EXPLORING',
                partnerId: null,
                goal: String(saved.mind?.goal || 'EXPLORE'),
                emotion: String(saved.mind?.emotion || 'curious'),
                will: Math.max(0, Math.min(1, Number(saved.mind?.will) || 0.75)),
                curiosity: Math.max(0, Math.min(100, Number(saved.mind?.curiosity) || 70)),
                social: Math.max(0, Math.min(100, Number(saved.mind?.social) || 55)),
                confidence: Math.max(0, Math.min(100, Number(saved.mind?.confidence) || 60)),
                rest: Math.max(0, Math.min(100, Number(saved.mind?.rest) || 80)),
                relationships: saved.mind?.relationships && typeof saved.mind.relationships === 'object' ? saved.mind.relationships : {},
                memories: Array.isArray(saved.mind?.memories) ? saved.mind.memories.slice(-20) : [],
                decisionCooldown: Number(saved.mind?.decisionCooldown) || 8,
                llmDeciding: false
              },
              mesh,
              building: null,
              job: jobForRole(role.name),
              work: { status: 'idle', progress: 0, task: null },
              waveUntil: 0,
              sleeping: saved.sleeping === true,
              forcedWorkUntil: Number(saved.forcedWorkUntil) || 0,
              isPlayer: saved.isPlayer === true,
              playerId: saved.playerId || null
            };
            if (saved.work && typeof saved.work === 'object') {
              agent.work = {
                status: 'idle',
                progress: Math.max(0, Math.min(1, Number(saved.work.progress) || 0)),
                task: saved.work.task && typeof saved.work.task === 'object' ? saved.work.task : null
              };
            }

            const bx = Number(saved.building?.x) || x;
            const bz = Number(saved.building?.z) || z;
            agent.building = createBuildingForAgent(agent, bx, bz);
            rebuildBuildingStoreys(agent.building, Number(saved.building?.storeys) || agent.skills.length + 1);
            ensureAgentMemory(agent);
            state.agents.push(agent);
            if (agent.mind.state === 'WORKING' && agent.work.task) {
              startWorking(agent, true);
            } else if (agent.mind.state === 'GOING_TO_WORK' && !agent.work.task) {
              agent.mind.state = 'EXPLORING';
            }
          }

          document.getElementById('slider-exp-rate').value = state.expansionRate;
          document.getElementById('lbl-exp-rate').textContent = state.expansionRate.toFixed(2) + ' u/s';
          document.getElementById('slider-thought-dur').value = state.thoughtDuration;
          document.getElementById('lbl-thought-dur').textContent = state.thoughtDuration.toFixed(1) + ' s';
          document.getElementById('slider-agent-speed').value = state.agentSpeedMult;
          document.getElementById('lbl-agent-speed').textContent = state.agentSpeedMult.toFixed(1) + 'x';
          document.getElementById('slider-sky-time').value = Math.round(state.skyTime);
          document.getElementById('chk-sky-cycle').checked = state.skyCycle;
          document.getElementById('select-weather').value = state.weather;
          document.getElementById('btn-sim-speed').textContent = state.simSpeed + 'x';
          updateSkyColors(state.skyTime);
          updateCamBanner(null);
          focusPlayerAgent();
          renderAgentsList();
          renderNotepad();
          if (state.workPanelVisible) renderWorkPanel();
          drawMinimap();
          addNote('world', `Loaded saved world (${state.agents.length} agents, R=${state.worldRadius.toFixed(0)}m).`);
          showToast('Saved world loaded successfully');
        } catch (_) {
          showToast('Could not load the saved world');
        }
      });

      document.getElementById('btn-export-world').addEventListener('click', () => {
        const snapshot = {
          exportedAt: new Date().toISOString(),
          worldRadius: state.worldRadius,
          totalDistance: state.totalDistance,
          totalChats: state.totalChats,
          megaLandmarks: state.megaLandmarks.map(m => ({ x: m.x, z: m.z, builders: m.builders })),
          artifacts: state.artifacts,
          agents: state.agents.map(a => ({
            name: a.name,
            personality: a.personality,
            job: a.job?.title || a.role.name,
            skills: a.skills,
            storeys: a.building.storeys,
            credits: Math.floor(a.credits),
            energy: Math.round(a.energy),
            workingOn: a.work?.task?.title || null,
            distanceTraveled: Math.round(a.distanceTraveled)
          }))
        };
        const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'rimaru_world_snapshot.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Exported rimaru_world_snapshot.json');
      });

      document.getElementById('btn-boost-area').addEventListener('click', () => {
        const prev = state.worldRadius;
        state.worldRadius = Math.min(state.maxRadius, state.worldRadius + 15);
        groundMesh.scale.set(state.worldRadius, 1, state.worldRadius);
        frontierRing.scale.set(state.worldRadius, 1, state.worldRadius);
        updateMountains();
        extendRiverTo(state.worldRadius);
        const { addedTrees, addedLandmarks } = populateFeaturesInRing(prev, state.worldRadius - 2, 24);
        addNote('world', `Manual Area Boost! Radius -> ${state.worldRadius.toFixed(0)}m (+${addedTrees} trees, +${addedLandmarks} landmarks).`);
        if (state.agents.length < 40) {
          spawnAgent('Area Boost', true);
        }
        showToast(`Area boosted to R=${state.worldRadius.toFixed(0)}m`);
      });

      document.getElementById('btn-toggle-movement-debug').addEventListener('click', (e) => {
        const panel = document.getElementById('movement-debug');
        if (!panel) return;
        const show = panel.classList.contains('hidden');
        panel.classList.toggle('hidden', !show);
        e.target.textContent = show ? 'Debug: On' : 'Debug: Off';
      });

      const navDebugCheckbox = document.getElementById('chk-nav-debug');
      if (navDebugCheckbox) {
        navDebugCheckbox.addEventListener('change', (e) => {
          state.navDebug = e.target.checked === true;
        });
      }

      document.getElementById('btn-stress-40').addEventListener('click', () => {
        let spawned = 0;
        while (state.agents.length < 40) {
          spawnAgent('Stress Test', true);
          spawned++;
        }
        showToast(`Stress test active: ${state.agents.length} agents`);
        addNote('world', `Stress test spawned ${spawned} agents (${state.agents.length} total).`);
      });

      document.getElementById('btn-boost-distance').addEventListener('click', () => {
        state.agentSpeedMult = Math.min(3.0, +(state.agentSpeedMult + 0.4).toFixed(1));
        document.getElementById('slider-agent-speed').value = state.agentSpeedMult;
        document.getElementById('lbl-agent-speed').textContent = state.agentSpeedMult.toFixed(1) + 'x';
        state.agents.forEach(a => pickNewTarget(a));
        addNote('move', `Boosted all agents' exploration range & speed to ${state.agentSpeedMult}x.`);
        showToast(`Exploration speed boosted to ${state.agentSpeedMult}x`);
      });

      window.addEventListener('keydown', (e) => {
        if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'SELECT')) return;
        state.keysPressed[e.code] = true;
      });
      window.addEventListener('keyup', (e) => {
        state.keysPressed[e.code] = false;
      });

      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const llmProviderState = { provider: 'groq', model: '', circuitOpenUntil: 0, decisionsEnabled: false };
      const neuralLink = { connected: false, testing: false, enabled: false };

      function setNeuralLinkEnabled(enabled) {
        neuralLink.enabled = Boolean(enabled && neuralLink.connected);
        llmProviderState.decisionsEnabled = neuralLink.enabled;
        const checkbox = document.getElementById('chk-llm-decisions');
        if (checkbox) {
          checkbox.disabled = !neuralLink.connected;
          checkbox.checked = neuralLink.enabled;
        }
        showToast(neuralLink.enabled ? 'Neural link enabled' : 'Neural link disabled');
      }
      const LLM_DEFAULT_MODELS = {
        groq: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'],
        coarena: ['gpt-4o-mini']
      };

      async function loadLlmModels(provider = llmProviderState.provider) {
        if (Date.now() < llmProviderState.circuitOpenUntil) {
          const status = document.getElementById('llm-provider-status');
          const modelSelect = document.getElementById('select-llm-model');
          if (modelSelect) {
            modelSelect.innerHTML = '';
            for (const model of (LLM_DEFAULT_MODELS[provider] || ['Provider default'])) {
              const option = document.createElement('option');
              option.value = model;
              option.textContent = model;
              modelSelect.appendChild(option);
            }
          }
          if (status) status.textContent = `${provider} temporarily unavailable — local fallback active`;
          return;
        }
        const providerSelect = document.getElementById('select-llm-provider');
        const modelSelect = document.getElementById('select-llm-model');
        const status = document.getElementById('llm-provider-status');
        providerSelect.value = provider;
        modelSelect.innerHTML = '<option value="">Loading models...</option>';
        status.textContent = `Checking ${provider}...`;

        try {
          const response = await fetch(`/api/models?provider=${encodeURIComponent(provider)}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || 'Model discovery failed');

          modelSelect.innerHTML = '';
          if (!data.models.length) {
            modelSelect.innerHTML = '<option value="">Use provider default</option>';
          } else {
            for (const model of data.models) {
              const option = document.createElement('option');
              option.value = model;
              option.textContent = model;
              modelSelect.appendChild(option);
            }
          }
          llmProviderState.provider = provider;
          llmProviderState.circuitOpenUntil = 0;
          status.textContent = data.warning
            ? `${provider} catalog unavailable — using provider default`
            : `${provider} ready — ${data.models.length} models found`;
          refreshCoarenaStatus();
        } catch (error) {
          llmProviderState.circuitOpenUntil = Date.now() + 60000;
          modelSelect.innerHTML = '<option value="">Use provider default</option>';
          status.textContent = `${provider} unavailable: ${error.message}`;
        }
      }

      async function selectLlmProvider(provider, model = '') {
        llmProviderState.provider = provider;
        llmProviderState.model = model;
        try {
          const response = await fetch('/api/provider', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider, model })
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || 'Provider switch failed');
          showToast(`Switched to ${provider}: ${data.model}`);
          refreshCoarenaStatus();
        } catch (error) {
          showToast(error.message);
        }
      }

      async function refreshCoarenaStatus() {
        const dot = document.getElementById('net-dot');
        const label = document.getElementById('net-status');
        try {
          const response = await fetch('/api/status');
          const data = await response.json();
          if (response.ok) {
            dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
            llmProviderState.provider = data.provider || llmProviderState.provider;
            llmProviderState.model = data.model || '';
            label.textContent = (data.provider || 'AI') + ': ' + (data.model || 'Ready');
          } else {
            dot.className = 'w-2 h-2 rounded-full bg-amber-400';
            label.textContent = 'Coarena unavailable';
          }
        } catch (_) {
          dot.className = 'w-2 h-2 rounded-full bg-rose-400';
          label.textContent = 'Coarena offline';
        }
      }

      // ==========================================
      // 15. INITIAL WORLD BOOTSTRAP
      // ==========================================
      extendRiverTo(state.worldRadius);
      createRoad(0, 0, 44, 0);
      createRoad(0, 0, 0, -48);
      state.roadNodes.push({ x: 44, z: 0 }, { x: 0, z: -48 });
      populateFeaturesInRing(16, state.worldRadius - 3, 58);

      async function tryAutoRestoreOnStartup() {
        let payload = null;
        try {
          const response = await fetch(`/api/save?saveId=${encodeURIComponent(state.roomId)}-auto`, { cache: 'no-store' });
          if (response.ok) payload = await response.json();
        } catch (_) {}

        if (!payload) {
          try {
            const raw = localStorage.getItem(`rimaru_3d_world_save:${state.roomId}`);
            if (raw) payload = JSON.parse(raw);
          } catch (_) {}
        }

        if (!payload || payload.version !== 1 || !payload.world || !Array.isArray(payload.agents)) return false;

        state.worldRadius = Math.max(75, Math.min(payload.world.maxRadius || 340, Number(payload.world.worldRadius) || 75));
        state.expansionRate = Number(payload.world.expansionRate) || state.expansionRate;
        state.thoughtDuration = Number(payload.world.thoughtDuration) || state.thoughtDuration;
        state.agentSpeedMult = Number(payload.world.agentSpeedMult) || state.agentSpeedMult;
        state.simSpeed = Number(payload.world.simSpeed) || 1;
        state.skyTime = Number(payload.world.skyTime) || state.skyTime;
        state.skyCycle = payload.world.skyCycle === true;
        state.weather = payload.world.weather || 'clear';
        state.totalDistance = Number(payload.world.totalDistance) || 0;
        state.totalChats = Number(payload.world.totalChats) || 0;
        state.nextAgentIndex = Number(payload.world.nextAgentIndex) || payload.agents.length;
        const restoredArtifacts = payload.world.artifacts || {};
        state.artifacts = {
          research: Array.isArray(restoredArtifacts.research) ? restoredArtifacts.research.slice(-40) : [],
          code: Array.isArray(restoredArtifacts.code) ? restoredArtifacts.code.slice(-40) : []
        };
        state.workStats = {
          tasks: Number(payload.world.workStats?.tasks) || 0,
          greetings: Number(payload.world.workStats?.greetings) || 0
        };
        state.mesh = payload.world.mesh || null;
        ensureMesh(state);
        state.nextArtifactId = Number(payload.world.nextArtifactId) || 1;
        state.greetCooldowns = new Map();
        state.roomSaveToken = roomSaveTokenOf(payload);
        state.roomSaveMeta = metaFromWorldPayload(payload);
        state.roomSaveConflict = false;

        for (const agentData of payload.agents.slice(0, 40)) {
          if (agentData.isPlayer && agentData.playerId && agentData.playerId !== state.userId) continue;
          const role = ROLES.find(r => r.name === agentData.role) || ROLES[0];
          const x = Number.isFinite(agentData.x) ? agentData.x : 0;
          const z = Number.isFinite(agentData.z) ? agentData.z : 0;
          const mesh = createHumanoidBotMesh(agentData.color || COLORS[0], agentData.id || 'restored', role.name);
          mesh.position.set(x, 0, z);
          mesh.rotation.y = Number(agentData.heading) || 0;

          const agent = {
            id: String(agentData.id || 'restored_' + state.nextAgentIndex++),
            name: String(agentData.name || 'Restored Agent').slice(0, 40),
            color: Number(agentData.color) || COLORS[0],
            role,
            personality: String(agentData.personality || 'Curious Explorer'),
            generation: agentData.generation || 1,
            lineageRoot: agentData.lineageRoot || agentData.name,
            x,
            z,
            heading: Number(agentData.heading) || 0,
            targetX: Number(agentData.targetX) || x,
            targetZ: Number(agentData.targetZ) || z,
            speed: Number(agentData.speed) || 5,
            distanceTraveled: Number(agentData.distanceTraveled) || 0,
            stepAccum: Number(agentData.stepAccum) || 0,
            stuckTime: Number(agentData.stuckTime) || 0,
            stuckRecoveryCooldown: Number(agentData.stuckRecoveryCooldown) || 0,
            chatHistory: Array.isArray(agentData.chatHistory) ? agentData.chatHistory.slice(-40) : [],
            commonSense: agentData.commonSense || {
              avoidRiverRisk: 1,
              hazardTolerance: 0.65,
              preferredBridgeId: null,
              lastSafePosition: { x, z },
              routeMemory: [],
              socialThreshold: 35,
              rechargeThreshold: 24
            },
            lastProgressX: Number(agentData.lastProgressX) || x,
            lastProgressZ: Number(agentData.lastProgressZ) || z,
            walkPhase: Number(agentData.walkPhase) || 0,
            energy: Math.max(0, Math.min(100, Number(agentData.energy) || 100)),
            hunger: Number.isFinite(agentData.hunger) ? Math.max(0, Math.min(100, agentData.hunger)) : 70,
            thirst: Number.isFinite(agentData.thirst) ? Math.max(0, Math.min(100, agentData.thirst)) : 70,
            credits: Number(agentData.credits) || 0,
            skills: Array.isArray(agentData.skills) ? agentData.skills.map(skill => String(skill)).slice(0, 30) : [],
            skillLevels: typeof agentData.skillLevels === 'object' && agentData.skillLevels !== null ? agentData.skillLevels : {},
            knowledge: Array.isArray(agentData.knowledge) ? agentData.knowledge.slice(-80) : [],
            awareness: Number(agentData.awareness) || 0,
            selfConcept: agentData.selfConcept || '',
            nextReflectionAt: Number(agentData.nextReflectionAt) || 0,
            mind: {
              goal: agentData.mind?.goal || 'EXPLORE',
              lastThought: agentData.mind?.lastThought || 'Restored from autosave.',
              chatCooldown: Number(agentData.mind?.chatCooldown) || 1,
              learnCooldown: Number(agentData.mind?.learnCooldown) || 8,
              buildCooldown: Number(agentData.mind?.buildCooldown) || 24,
              state: ['EXPLORING', 'RECHARGING', 'TALKING', 'LISTENING', 'WORKING', 'GOING_TO_WORK', 'IDLE'].includes(agentData.mind?.state) ? agentData.mind.state : 'EXPLORING',
              partnerId: null,
              emotion: String(agentData.mind?.emotion || 'curious'),
              will: Number(agentData.mind?.will) || 0.75,
              curiosity: Number(agentData.mind?.curiosity) || 70,
              social: Number(agentData.mind?.social) || 55,
              confidence: Number(agentData.mind?.confidence) || 60,
              rest: Number(agentData.mind?.rest) || 80,
              relationships: agentData.mind?.relationships || {},
              memories: Array.isArray(agentData.mind?.memories) ? agentData.mind.memories.slice(-20) : [],
              decisionCooldown: Number(agentData.mind?.decisionCooldown) || 8,
              llmDeciding: false
            },
            mesh,
            building: null,
            pathQueue: [],
            pathTargetKey: '',
            job: jobForRole(role.name),
            work: { status: 'idle', progress: 0, task: null },
            waveUntil: 0,
            sleeping: agentData.sleeping === true,
            forcedWorkUntil: Number(agentData.forcedWorkUntil) || 0,
            isPlayer: agentData.isPlayer === true,
            playerId: agentData.playerId || null
          };
          if (agentData.work && typeof agentData.work === 'object') {
            agent.work = {
              status: 'idle',
              progress: Math.max(0, Math.min(1, Number(agentData.work.progress) || 0)),
              task: agentData.work.task && typeof agentData.work.task === 'object' ? agentData.work.task : null
            };
          }

          agent.building = createBuildingForAgent(agent, Number(agentData.building?.x) || x, Number(agentData.building?.z) || z);
          rebuildBuildingStoreys(agent.building, Number(agentData.building?.storeys) || agent.skills.length + 1);
          ensureAgentMemory(agent);
          state.agents.push(agent);
          if (agent.mind.state === 'WORKING' && agent.work.task) {
            startWorking(agent, true);
          } else if (agent.mind.state === 'GOING_TO_WORK' && !agent.work.task) {
            agent.mind.state = 'EXPLORING';
          }
        }

        groundMesh.scale.set(state.worldRadius, 1, state.worldRadius);
        frontierRing.scale.set(state.worldRadius, 1, state.worldRadius);
        updateMountains();
        extendRiverTo(state.worldRadius);
        return true;
      }

      tryAutoRestoreOnStartup().then(restored => {
        if (restored) {
          showToast('Continued from your last autosave');
        } else {
          for (let i = 0; i < 6; i++) spawnAgent(null);
          addNote('world', 'Rimaru Central Tower (32 storeys) initialized at (0, 0).');
        }

        addNote('world', restored ? 'Autosave restoration complete.' : 'Fresh world initialization complete.');
        focusPlayerAgent();
        renderAgentsList();
        requestAnimationFrame(() => {
          const loading = document.getElementById('loading-screen');
          if (loading) {
            loading.style.opacity = '0';
            setTimeout(() => loading.remove(), 500);
          }
        });
        refreshCoarenaStatus();
        loadLlmModels(llmProviderState.provider);
        startWorldAutosave();
        drawMinimap();
        connectMultiplayerRoom();
        refreshStorageStatus();

        // Auto-connect to the LLM provider when API keys are configured so agents give valid responses.
        async function autoConnectLlm() {
          try {
            const startedAt = performance.now();
            const response = await fetch('/api/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                provider: llmProviderState.provider,
                agentName: 'Rimaru',
                message: 'Reply with one short word: Ready.'
              })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.detail || data.error || 'Provider test failed');
            llmProviderState.circuitOpenUntil = 0;
            neuralLink.connected = true;
            neuralLink.testing = false;
            setNeuralLinkEnabled(true);
            updateLlmDiagnostics({
              provider: llmProviderState.provider,
              model: data.model || llmProviderState.model,
              latency: Math.round(performance.now() - startedAt),
              decision: 'Auto-connected: valid responses enabled'
            });
            const status = document.getElementById('llm-provider-status');
            if (status) status.textContent = `${llmProviderState.provider} connected: ${data.model || llmProviderState.model || 'ready'}`;
            showToast(`${llmProviderState.provider} provider auto-connected`);
          } catch (error) {
            neuralLink.connected = false;
            neuralLink.testing = false;
            setNeuralLinkEnabled(false);
            llmProviderState.circuitOpenUntil = Date.now() + 60000;
            const status = document.getElementById('llm-provider-status');
            if (status) status.textContent = `${llmProviderState.provider} auto-connect failed — local fallback active`;
          }
        }
        setTimeout(autoConnectLlm, 1500);

        // Debug probe for survival/tests: exposes agent needs and a way to force them.
        window.__rimaruSurvival = {
          agents: () => state.agents.filter(a => !a.isPlayer).map(a => ({
            id: a.id, name: a.name, hunger: Math.round(a.hunger ?? 70), thirst: Math.round(a.thirst ?? 70),
            state: a.mind.state, tx: Math.round(a.targetX), tz: Math.round(a.targetZ)
          })),
          claims: () => Array.from(state.resourceClaims || new Map()).map(([k, v]) => ({ key: k, agentId: v.agentId })),
          setNeeds: (id, hunger, thirst) => {
            const ag = state.agents.find(a => a.id === id && !a.isPlayer);
            if (ag) { ag.hunger = hunger; ag.thirst = thirst; return true; }
            return false;
          }
        };

        requestAnimationFrame(animate);
      });
    })();
