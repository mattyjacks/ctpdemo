class CTPTriangle {
    constructor() {
        this.canvas = document.getElementById('triangle-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        
        // Initial angles and parameters
        this.angleX = 0.4;
        this.angleY = 0.6;
        this.angleZ = 0.0;
        
        this.resonance = 0.5;
        this.warp = 0.2;
        this.scale = 140;
        
        this.isDragging = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;
        
        this.nodes = [
            { name: "Religion-New Age", x: -1, y: 0.57, z: -0.5, desc: "Subjective, spiritual, experiential knowledge. Inner world focus." },
            { name: "Physical Sciences", x: 1, y: 0.57, z: -0.5, desc: "Objective, measurable, empirical physics. Outer world focus." },
            { name: "CTP-EOS (Apex)", x: 0, y: -1.15, z: 1.0, desc: "Ontological convergence. Conscious energy control, UAPs & postquantum physics." }
        ];

        this.initEvents();
        this.resize();
        this.animate();
    }

    initEvents() {
        this.canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
        });

        window.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return;
            const deltaX = e.clientX - this.lastMouseX;
            const deltaY = e.clientY - this.lastMouseY;
            
            this.angleY += deltaX * 0.01;
            this.angleX += deltaY * 0.01;
            
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
            
            if (window.ctpAudio && Math.random() < 0.1) {
                window.ctpAudio.playClick();
            }
        });

        // Sliders
        const sliderResonance = document.getElementById('resonance-slider');
        const sliderWarp = document.getElementById('warp-slider');
        
        if (sliderResonance) {
            sliderResonance.addEventListener('input', (e) => {
                this.resonance = parseFloat(e.target.value);
                document.getElementById('resonance-val').innerText = `${Math.round(this.resonance * 100)}%`;
            });
        }
        if (sliderWarp) {
            sliderWarp.addEventListener('input', (e) => {
                this.warp = parseFloat(e.target.value);
                document.getElementById('warp-val').innerText = `${Math.round(this.warp * 100)}%`;
            });
        }

        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width * window.devicePixelRatio;
        this.canvas.height = rect.height * window.devicePixelRatio;
    }

    project(x, y, z) {
        // Rotate X
        let y1 = y * Math.cos(this.angleX) - z * Math.sin(this.angleX);
        let z1 = y * Math.sin(this.angleX) + z * Math.cos(this.angleX);
        
        // Rotate Y
        let x2 = x * Math.cos(this.angleY) + z1 * Math.sin(this.angleY);
        let z2 = -x * Math.sin(this.angleY) + z1 * Math.cos(this.angleY);
        
        // Perspective projection
        const dist = 3.5 + this.warp;
        const perspective = 400 / (dist + z2);
        
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;
        
        return {
            x: cx + x2 * this.scale * (perspective / 150),
            y: cy + y1 * this.scale * (perspective / 150),
            z: z2
        };
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        ctx.clearRect(0, 0, width, height);
        
        // Dynamic slow auto rotation when not dragging
        if (!this.isDragging) {
            this.angleY += 0.003 + (this.resonance * 0.005);
            this.angleZ += 0.001;
        }

        // Project nodes
        const projectedNodes = this.nodes.map(node => {
            // Apply resonance ripple to vertex coordinates
            const ripple = Math.sin(Date.now() * 0.003 * this.resonance) * 0.08 * this.resonance;
            return {
                ...node,
                proj: this.project(node.x * (1 + ripple), node.y * (1 + ripple), node.z)
            };
        });

        // Draw connections
        ctx.lineWidth = 2;
        
        // Core triangle lines
        for (let i = 0; i < projectedNodes.length; i++) {
            for (let j = i + 1; j < projectedNodes.length; j++) {
                const n1 = projectedNodes[i].proj;
                const n2 = projectedNodes[j].proj;
                
                // Color gradient depending on node types
                const grad = ctx.createLinearGradient(n1.x, n1.y, n2.x, n2.y);
                grad.addColorStop(0, i === 2 ? '#9D4EDD' : '#00F5FF');
                grad.addColorStop(1, j === 2 ? '#9D4EDD' : '#00F5FF');
                
                ctx.strokeStyle = grad;
                ctx.beginPath();
                ctx.moveTo(n1.x, n1.y);
                ctx.lineTo(n2.x, n2.y);
                ctx.stroke();
            }
        }

        // Draw inter-dimensional aura (semi-transparent filled triangles)
        ctx.fillStyle = 'rgba(0, 245, 255, 0.03)';
        ctx.beginPath();
        ctx.moveTo(projectedNodes[0].proj.x, projectedNodes[0].proj.y);
        ctx.lineTo(projectedNodes[1].proj.x, projectedNodes[1].proj.y);
        ctx.lineTo(projectedNodes[2].proj.x, projectedNodes[2].proj.y);
        ctx.closePath();
        ctx.fill();

        // Draw nodes themselves as glowing sigils
        projectedNodes.forEach((node, index) => {
            const p = node.proj;
            const size = index === 2 ? 14 : 10;
            const glowColor = index === 2 ? 'rgba(157, 78, 221, 0.8)' : 'rgba(0, 245, 255, 0.8)';
            
            // Draw outer glow circle
            ctx.shadowBlur = 15;
            ctx.shadowColor = glowColor;
            ctx.fillStyle = index === 2 ? '#E0AAFF' : '#00F5FF';
            ctx.beginPath();
            ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
            ctx.fill();
            
            // Inner black core
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#020205';
            ctx.beginPath();
            ctx.arc(p.x, p.y, size - 4, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw labels
            ctx.font = `600 ${index === 2 ? '14px' : '12px'} var(--font-sans)`;
            ctx.fillStyle = '#E2E8F0';
            ctx.textAlign = 'center';
            ctx.fillText(node.name, p.x, p.y - size - 10);
            
            // Subtitle info
            ctx.font = '9px var(--font-mono)';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.fillText(index === 2 ? "APEX Paradigm" : "Secondary Domain", p.x, p.y + size + 16);
        });
        
        // Draw center field projection lines
        const center = this.project(0, 0, 0);
        ctx.strokeStyle = 'rgba(255, 0, 127, 0.2)';
        ctx.lineWidth = 1;
        projectedNodes.forEach(node => {
            ctx.beginPath();
            ctx.moveTo(center.x, center.y);
            ctx.lineTo(node.proj.x, node.proj.y);
            ctx.stroke();
        });
    }
}

window.CTPTriangle = CTPTriangle;
