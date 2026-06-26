const PRISMA_SCHEMA_CONTENT = `// prisma/schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

/// Core User entity mapping personality to CTP Archetype
model User {
  id             String           @id @default(uuid())
  email          String           @unique
  name           String
  archetype      Archetype        // Fire, Water, Air, Earth, Void
  skills         String[]
  energyHistory  EnergyHistory[]
  projectMembers ProjectMember[]
  createdAt      DateTime         @default(now())
}

/// Links team members to active projects
model ProjectMember {
  id        String    @id @default(uuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id])
  projectId String
  project   Project   @relation(fields: [projectId], references: [id])
  role      String    // e.g., "Flow Facilitator", "Core Builder"
}

/// Project tracked through the 5-phase CTP lifecycle
model Project {
  id             String           @id @default(uuid())
  name           String
  description    String?
  currentPhase   Phase            // INITIATE, TRANSLATE, COORDINATE, BUILD, TRANSFORM
  milestones     Milestone[]
  members        ProjectMember[]
  energyBalance  Float[]          // Vector tracking real-time [Fire, Water, Air, Earth, Void] ratios
  updatedAt      DateTime         @updatedAt
}

model Milestone {
  id          String   @id @default(uuid())
  title       String
  isCompleted Boolean  @default(false)
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id])
}

model EnergyHistory {
  id        String    @id @default(uuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id])
  score     Float     // Coherence intensity
  timestamp DateTime  @default(now())
}

enum Archetype {
  FIRE      // Hare: Opportunity Logging / Ideation
  WATER     // Owl: Specs / Documentation Hub
  AIR       // Squirrel: Communication / Dependency Tracking
  EARTH     // Turtle: Milestones / Deliverables
  VOID      // Phoenix: Analytics / Transformation
}

enum Phase {
  INITIATE
  TRANSLATE
  COORDINATE
  BUILD
  TRANSFORM
}`;

const SEED_PROJECTS = [
    {
        id: "proj-1",
        name: "ARcliner Gravitic Propulsor",
        description: "Developing primary field translators for gravitic resonance flight systems.",
        currentPhase: "TRANSLATE", // Water (Owl) - Specs phase
        members: [
            { name: "Resofactor", archetype: "FIRE", role: "Flow Facilitator" },
            { name: "Alex Chen", archetype: "FIRE", role: "Concept Artist" },
            { name: "Sarah Croft", archetype: "AIR", role: "Task Coordinator" }
        ],
        milestones: [
            { title: "Define C-Domain Frequency Waveforms", isCompleted: true },
            { title: "Draft Blueprint Schematics", isCompleted: false },
            { title: "Synthesize Anomaly Physics Model", isCompleted: false }
        ]
    },
    {
        id: "proj-2",
        name: "Debian USB CTP-OS Bootable Kernel",
        description: "Hardening Debian kernel distribution with live Calamares installer.",
        currentPhase: "BUILD", // Earth (Turtle) - Deliverables phase
        members: [
            { name: "Dev Turtle", archetype: "EARTH", role: "Lead Systems Dev" },
            { name: "Jane Owl", archetype: "WATER", role: "Systems Architect" },
            { name: "Max Fire", archetype: "FIRE", role: "Live Builder Installer" }
        ],
        milestones: [
            { title: "Debian Live-Build environment setup", isCompleted: true },
            { title: "Configure CTuxP Window Manager themes", isCompleted: true },
            { title: "Package physical zinc-alloy USB drives", isCompleted: false }
        ]
    },
    {
        id: "proj-3",
        name: "CTPETEAMS Core Platform SaaS",
        description: "Next.js backend linking Prisma and Void Dashboard widgets.",
        currentPhase: "COORDINATE", // Air (Squirrel) - Comms phase
        members: [
            { name: "Sam Squirrel", archetype: "AIR", role: "Product Scrum Lead" },
            { name: "Jane Owl", archetype: "WATER", role: "Lead Systems Architect" },
            { name: "Dev Turtle", archetype: "EARTH", role: "Fullstack Dev" },
            { name: "Phoenix One", archetype: "VOID", role: "CEO / Analytics Advisor" }
        ],
        milestones: [
            { title: "Generate Postgres Relational Schemas", isCompleted: true },
            { title: "Establish Docker DB Microservices", isCompleted: true },
            { title: "Integrate flow calculations API", isCompleted: false }
        ]
    }
];

class CTPTeamsDashboard {
    constructor() {
        this.projects = SEED_PROJECTS;
        this.selectedProjectId = SEED_PROJECTS[0].id;
        
        this.radarCanvas = document.getElementById('radar-canvas');
        this.flowCanvas = document.getElementById('flow-canvas');
        
        if (this.radarCanvas && this.flowCanvas) {
            this.ctxRadar = this.radarCanvas.getContext('2d');
            this.ctxFlow = this.flowCanvas.getContext('2d');
        }

        this.init();
        this.resize();
        this.animate();
    }

    init() {
        // Load Prisma Schema
        const schemaContainer = document.getElementById('prisma-schema-code');
        if (schemaContainer) {
            // Apply simple coloring
            let colored = PRISMA_SCHEMA_CONTENT
                .replace(/(model|enum|datasource|generator)/g, '<span class="prisma-keyword">$1</span>')
                .replace(/(String|Int|Float|Boolean|DateTime|Archetype|Phase|ProjectMember|User|Project|Milestone|EnergyHistory)/g, '<span class="prisma-type">$1</span>')
                .replace(/(@id|@default|@unique|@relation|@updatedAt)/g, '<span class="prisma-relation">$1</span>')
                .replace(/(\/\/.*)/g, '<span class="prisma-comment">$1</span>');
            schemaContainer.innerHTML = colored;
        }

        // Render projects list
        this.renderProjectsList();
        this.updateProjectView();
    }

    resize() {
        [this.radarCanvas, this.flowCanvas].forEach(c => {
            if (!c) return;
            const rect = c.getBoundingClientRect();
            c.width = rect.width * window.devicePixelRatio;
            c.height = rect.height * window.devicePixelRatio;
        });
    }

    renderProjectsList() {
        const container = document.getElementById('projects-list-container');
        if (!container) return;

        container.innerHTML = '';
        this.projects.forEach(proj => {
            const card = document.createElement('div');
            card.className = `cyber-panel project-item-card ${proj.id === this.selectedProjectId ? 'active' : ''}`;
            card.setAttribute('data-id', proj.id);
            
            const phaseClass = `phase-${this.getPhaseIndex(proj.currentPhase)}`;
            
            card.innerHTML = `
                <div class="project-item-header">
                    <h4 style="font-size: 0.95rem; font-weight: 600;">${proj.name}</h4>
                    <span class="project-phase-badge ${phaseClass}">${proj.currentPhase}</span>
                </div>
                <p style="font-size: 0.8rem; color: var(--color-text-secondary); line-height: 1.3;">${proj.description}</p>
            `;
            
            card.addEventListener('click', () => {
                if (window.ctpAudio) window.ctpAudio.playClick();
                this.selectedProjectId = proj.id;
                this.renderProjectsList();
                this.updateProjectView();
            });
            
            container.appendChild(card);
        });
    }

    getPhaseIndex(phase) {
        const phases = ["INITIATE", "TRANSLATE", "COORDINATE", "BUILD", "TRANSFORM"];
        return phases.indexOf(phase) + 1;
    }

    getProjectById(id) {
        return this.projects.find(p => p.id === id);
    }

    updateProjectView() {
        const proj = this.getProjectById(this.selectedProjectId);
        if (!proj) return;

        // Update basic details
        document.getElementById('project-view-name').innerText = proj.name;
        document.getElementById('project-view-desc').innerText = proj.description;
        
        // Members list
        const membersList = document.getElementById('project-members-list');
        if (membersList) {
            membersList.innerHTML = '';
            proj.members.forEach(m => {
                const li = document.createElement('li');
                li.style.cssText = "font-size: 0.85rem; padding: 6px 0; border-bottom: 1px dashed rgba(255,255,255,0.05); display: flex; justify-content: space-between;";
                li.innerHTML = `
                    <span>👤 <strong>${m.name}</strong> (${m.role})</span>
                    <span style="color: var(--color-cyan); font-family: var(--font-mono);">${m.archetype}</span>
                `;
                membersList.appendChild(li);
            });
        }

        // Run CTP Archetype Logic Analysis
        this.runStateCalculation(proj);
    }

    runStateCalculation(proj) {
        const alertFeed = document.getElementById('recommendations-feed');
        if (!alertFeed) return;
        alertFeed.innerHTML = '';

        const phase = proj.currentPhase;
        const members = proj.members;

        // Group members by archetype
        const counts = { FIRE: 0, WATER: 0, AIR: 0, EARTH: 0, VOID: 0 };
        members.forEach(m => {
            if (counts[m.archetype] !== undefined) {
                counts[m.archetype]++;
            }
        });

        this.currentRatios = counts;

        // Evaluate phase-specific requirements
        if (phase === "INITIATE" && counts.FIRE === 0) {
            this.addAlert(alertFeed, "warning", "⚠️ Initiate phase active: No Fire (Hare) archetypes present to spark ideation workflow.");
        } else if (phase === "TRANSLATE" && counts.WATER === 0) {
            this.addAlert(alertFeed, "warning", "⚠️ Translate phase active: Lack of Water (Owl) spec-writer. High risk of poor specifications/milestone drifts.");
        } else if (phase === "COORDINATE" && counts.AIR === 0) {
            this.addAlert(alertFeed, "warning", "⚠️ Coordinate phase active: Lack of Air (Squirrel) communicator. High risk of communication breakdown and blocked tasks.");
        } else if (phase === "BUILD" && counts.EARTH === 0) {
            this.addAlert(alertFeed, "warning", "⚠️ Build phase active: No Earth (Turtle) builders assigned. Milestones are stalled. Add delivery developers.");
        } else if (phase === "TRANSFORM" && counts.VOID === 0) {
            this.addAlert(alertFeed, "warning", "⚠️ Transform phase active: Void (Phoenix) analytics coordinator missing. Project is static, lacking AI foresight scaling.");
        } else {
            this.addAlert(alertFeed, "info", "✅ Core Team Flow Balanced. Archetypes present align with current phase requirements.");
        }

        // General recommendations
        if (members.length < 3) {
            this.addAlert(alertFeed, "info", "💡 Synergy tip: Team size is low. Consider onboarding cross-functional archetypes.");
        }
    }

    addAlert(container, type, text) {
        const div = document.createElement('div');
        div.className = `recommendation-alert ${type}`;
        div.innerHTML = `<div>${text}</div>`;
        container.appendChild(div);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.drawRadarChart();
        this.drawFlowVisualizer();
    }

    drawRadarChart() {
        if (!this.ctxRadar) return;
        const ctx = this.ctxRadar;
        const w = this.radarCanvas.width;
        const h = this.radarCanvas.height;
        ctx.clearRect(0, 0, w, h);

        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) * 0.35;

        const labels = ["FIRE", "WATER", "AIR", "EARTH", "VOID"];
        const angles = labels.map((_, i) => (i * Math.PI * 2) / 5 - Math.PI / 2);

        // Draw background pentagons
        ctx.lineWidth = 1;
        for (let level = 1; level <= 4; level++) {
            const r = radius * (level / 4);
            ctx.strokeStyle = `rgba(0, 245, 255, ${0.05 * level})`;
            ctx.beginPath();
            angles.forEach((angle, i) => {
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.closePath();
            ctx.stroke();
        }

        // Draw axes lines
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.1)';
        angles.forEach(angle => {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
            ctx.stroke();
        });

        // Map values
        const values = {
            FIRE: this.currentRatios?.FIRE || 0,
            WATER: this.currentRatios?.WATER || 0,
            AIR: this.currentRatios?.AIR || 0,
            EARTH: this.currentRatios?.EARTH || 0,
            VOID: this.currentRatios?.VOID || 0
        };

        // Scale values (max value count = 3)
        const maxVal = 3;
        const dataPoints = labels.map((lbl, i) => {
            const val = values[lbl];
            const r = radius * (Math.max(0.1, val) / maxVal);
            return {
                x: cx + Math.cos(angles[i]) * r,
                y: cy + Math.sin(angles[i]) * r
            };
        });

        // Draw data shape
        ctx.fillStyle = 'rgba(157, 78, 221, 0.35)';
        ctx.strokeStyle = '#9D4EDD';
        ctx.lineWidth = 2;
        ctx.beginPath();
        dataPoints.forEach((pt, i) => {
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Draw label text
        ctx.font = '10px var(--font-mono)';
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.textAlign = 'center';
        labels.forEach((lbl, i) => {
            const x = cx + Math.cos(angles[i]) * (radius + 20);
            const y = cy + Math.sin(angles[i]) * (radius + 15);
            ctx.fillText(`${lbl} (${values[lbl]})`, x, y);
        });
    }

    drawFlowVisualizer() {
        if (!this.ctxFlow) return;
        const ctx = this.ctxFlow;
        const w = this.flowCanvas.width;
        const h = this.flowCanvas.height;
        ctx.clearRect(0, 0, w, h);

        const nodes = ["Fire", "Water", "Air", "Earth", "Void"];
        const nodeX = nodes.map((_, i) => 60 + (i * (w - 120)) / 4);
        const nodeY = h / 2;
        const radius = 25;

        const proj = this.getProjectById(this.selectedProjectId);
        const activeIdx = this.getPhaseIndex(proj?.currentPhase) - 1;

        // Draw connection lines with animating glowing waves
        ctx.lineWidth = 3;
        for (let i = 0; i < nodeX.length - 1; i++) {
            ctx.strokeStyle = i < activeIdx ? '#00FF87' : 'rgba(0, 245, 255, 0.15)';
            ctx.beginPath();
            ctx.moveTo(nodeX[i], nodeY);
            ctx.lineTo(nodeX[i+1], nodeY);
            ctx.stroke();

            // Glowing moving point
            if (i < activeIdx) {
                const speed = 0.005;
                const offset = (Date.now() * speed) % 1;
                const gx = nodeX[i] + (nodeX[i+1] - nodeX[i]) * offset;
                ctx.fillStyle = '#00FF87';
                ctx.beginPath();
                ctx.arc(gx, nodeY, 4, 0, Math.PI*2);
                ctx.fill();
            }
        }

        // Draw Nodes
        nodes.forEach((name, i) => {
            const x = nodeX[i];
            const y = nodeY;
            const isActive = i === activeIdx;

            // Glow aura
            if (isActive) {
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#00F5FF';
                ctx.fillStyle = '#00F5FF';
            } else {
                ctx.shadowBlur = 0;
                ctx.fillStyle = 'rgba(255,255,255,0.08)';
            }

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            // Node text label
            ctx.font = '10px var(--font-mono)';
            ctx.fillStyle = isActive ? '#020205' : 'rgba(255,255,255,0.7)';
            ctx.textAlign = 'center';
            ctx.fillText(name.toUpperCase(), x, y + 4);

            // Phase number subtitle
            ctx.font = '9px var(--font-mono)';
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.fillText(`P-${i+1}`, x, y - radius - 8);
        });
    }
}

window.CTPTeamsDashboard = CTPTeamsDashboard;
