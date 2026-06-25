class CTPBiofeedback {
    constructor() {
        this.canvas1 = document.getElementById('wave-canvas-1');
        this.canvas2 = document.getElementById('wave-canvas-2');
        if (!this.canvas1 || !this.canvas2) return;

        this.ctx1 = this.canvas1.getContext('2d');
        this.ctx2 = this.canvas2.getContext('2d');

        this.points1 = [];
        this.points2 = [];
        
        this.phase1 = 0;
        this.phase2 = 0;
        
        this.alignmentValue = 74;
        this.frequencyValue = 144.11;
        this.resonanceValue = 0.82;
        this.entrainmentValue = 44;

        this.isScanning = false;
        this.webcamStream = null;
        this.videoEl = null;

        this.initEvents();
        this.resize();
        this.animate();
    }

    initEvents() {
        const scanBtn = document.getElementById('btn-scan-bio');
        if (scanBtn) {
            scanBtn.addEventListener('click', () => this.toggleScanner());
        }

        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        [this.canvas1, this.canvas2].forEach(c => {
            const rect = c.getBoundingClientRect();
            c.width = rect.width * window.devicePixelRatio;
            c.height = rect.height * window.devicePixelRatio;
        });
    }

    async toggleScanner() {
        const statusText = document.getElementById('status-align-text');
        
        if (this.isScanning) {
            this.isScanning = false;
            if (statusText) statusText.innerText = "COGNITIVE RESONANCE IDLE";
            if (window.ctpAudio) window.ctpAudio.playError();
            
            if (this.webcamStream) {
                this.webcamStream.getTracks().forEach(t => t.stop());
                this.webcamStream = null;
            }
            if (this.videoEl) {
                this.videoEl.remove();
                this.videoEl = null;
            }
            return;
        }

        if (window.ctpAudio) window.ctpAudio.playSweep();
        this.isScanning = true;
        if (statusText) statusText.innerText = "ALIGNING QUANTUM MIND STATE...";

        // Attempt webcam for futuristic face overlay matrix
        try {
            this.webcamStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
            this.videoEl = document.createElement('video');
            this.videoEl.srcObject = this.webcamStream;
            this.videoEl.autoplay = true;
            this.videoEl.muted = true;
            this.videoEl.play();
            
            if (statusText) statusText.innerText = "C-BODY CONNECTED: LIVE SIGNATURE";
        } catch (err) {
            console.warn("Webcam access declined or unavailable. Using holographic noise matrix.");
            if (statusText) statusText.innerText = "C-BODY MATRICES SIMULATED (NO CAM)";
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        this.drawWave1();
        this.drawWave2();
        this.updateStats();
    }

    drawWave1() {
        const ctx = this.ctx1;
        const w = this.canvas1.width;
        const h = this.canvas1.height;
        ctx.clearRect(0, 0, w, h);

        // Draw futuristic cyber grid lines
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 30) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        for (let y = 0; y < h; y += 30) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        // Draw C-Domain carrier frequency wave
        ctx.beginPath();
        ctx.strokeStyle = '#00F5FF';
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(0, 245, 255, 0.5)';
        ctx.lineWidth = 2;

        const amp = h * 0.25;
        const freq = 0.015;
        this.phase1 += 0.02;

        for (let x = 0; x < w; x++) {
            const multiWave = Math.sin(x * freq + this.phase1) + 
                              0.5 * Math.sin(x * freq * 2.3 - this.phase1 * 1.5) +
                              0.2 * Math.sin(x * freq * 5.7 + this.phase1 * 2);
            
            const y = h / 2 + multiWave * amp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    drawWave2() {
        const ctx = this.ctx2;
        const w = this.canvas2.width;
        const h = this.canvas2.height;
        ctx.clearRect(0, 0, w, h);

        // If scanning and video available, paint video frame in matrix style
        if (this.isScanning) {
            if (this.videoEl && this.videoEl.readyState === 4) {
                ctx.save();
                ctx.globalAlpha = 0.25;
                // Draw pixelated / monochrome video
                ctx.drawImage(this.videoEl, 0, 0, w, h);
                ctx.restore();
            } else {
                // Draw matrix-style noise
                ctx.fillStyle = 'rgba(157, 78, 221, 0.05)';
                for (let i = 0; i < 50; i++) {
                    ctx.fillRect(Math.random() * w, Math.random() * h, 4, 4);
                }
            }
        }

        // Cyber grid
        ctx.strokeStyle = 'rgba(157, 78, 221, 0.05)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 30) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }

        // Draw mental resonance scan wave
        ctx.beginPath();
        ctx.strokeStyle = '#9D4EDD';
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(157, 78, 221, 0.5)';
        ctx.lineWidth = 2;

        const amp = h * 0.3;
        const freq = 0.02;
        this.phase2 -= 0.035;

        for (let x = 0; x < w; x++) {
            // Sawtooth-like interference
            const noise = Math.cos(x * freq + this.phase2) * Math.sin(x * freq * 0.8 + this.phase2 * 0.5);
            const y = h / 2 + noise * amp * (this.isScanning ? 1.3 : 0.8);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    updateStats() {
        if (!this.isScanning) {
            // Drift slightly
            this.alignmentValue = Math.max(60, Math.min(99, this.alignmentValue + (Math.random() > 0.5 ? 0.2 : -0.2)));
            this.frequencyValue = Math.max(140.0, Math.min(148.0, this.frequencyValue + (Math.random() > 0.5 ? 0.05 : -0.05)));
            this.resonanceValue = Math.max(0.7, Math.min(0.95, this.resonanceValue + (Math.random() > 0.5 ? 0.005 : -0.005)));
            this.entrainmentValue = Math.max(30, Math.min(60, this.entrainmentValue + (Math.random() > 0.5 ? 0.3 : -0.3)));
        } else {
            // Synchronize towards higher values
            this.alignmentValue = Math.min(100, this.alignmentValue + 0.15);
            this.frequencyValue = Math.min(144.11, this.frequencyValue * 0.999 + 144.11 * 0.001);
            this.resonanceValue = Math.min(0.99, this.resonanceValue + 0.002);
            this.entrainmentValue = Math.min(100, this.entrainmentValue + 0.5);
        }

        const alignEl = document.getElementById('stat-alignment');
        const freqEl = document.getElementById('stat-frequency');
        const resonanceEl = document.getElementById('stat-resonance');
        const entrainEl = document.getElementById('stat-entrainment');

        if (alignEl) alignEl.innerText = `${Math.round(this.alignmentValue)}%`;
        if (freqEl) freqEl.innerText = `${this.frequencyValue.toFixed(2)} Hz`;
        if (resonanceEl) resonanceEl.innerText = `${this.resonanceValue.toFixed(3)}`;
        if (entrainEl) entrainEl.innerText = `${Math.round(this.entrainmentValue)}%`;
    }
}

window.CTPBiofeedback = CTPBiofeedback;
