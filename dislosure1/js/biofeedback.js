class CTPBiofeedback {
    constructor() {
        this.canvas1 = document.getElementById('wave-canvas-1');
        this.canvas2 = document.getElementById('wave-canvas-2');
        if (!this.canvas1 || !this.canvas2) return;

        this.ctx1 = this.canvas1.getContext('2d');
        this.ctx2 = this.canvas2.getContext('2d');

        this.phase1 = 0;
        this.phase2 = 0;
        
        this.alignmentValue = 74;
        this.frequencyValue = 144.11;
        this.resonanceValue = 0.82;
        this.entrainmentValue = 44;

        this.isScanning = false;
        this.webcamStream = null;
        this.videoEl = null;
        this.camera = null;
        this.latestResults = null;

        // Initialize MediaPipe Holistic
        try {
            this.holistic = new Holistic({
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/holistic/${file}`
            });
            this.holistic.setOptions({
                modelComplexity: 1,
                smoothLandmarks: true,
                enableSegmentation: false,
                refineFaceLandmarks: true, // iris tracking
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });
            this.holistic.onResults((results) => {
                this.latestResults = results;
            });
        } catch (err) {
            console.error("Failed to initialize MediaPipe Holistic:", err);
        }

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
            
            if (this.camera) {
                try {
                    await this.camera.stop();
                } catch (e) {
                    console.warn("Error stopping camera utility", e);
                }
                this.camera = null;
            }
            if (this.webcamStream) {
                this.webcamStream.getTracks().forEach(t => t.stop());
                this.webcamStream = null;
            }
            if (this.videoEl) {
                this.videoEl.remove();
                this.videoEl = null;
            }
            this.latestResults = null;
            return;
        }

        if (window.ctpAudio) window.ctpAudio.playSweep();
        this.isScanning = true;
        if (statusText) statusText.innerText = "INITIALIZING BIOMETRIC PLUGINS...";

        try {
            this.webcamStream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
            
            this.videoEl = document.createElement('video');
            this.videoEl.srcObject = this.webcamStream;
            this.videoEl.autoplay = true;
            this.videoEl.muted = true;
            this.videoEl.playsInline = true;
            this.videoEl.width = 640;
            this.videoEl.height = 480;
            
            await new Promise((resolve) => {
                this.videoEl.onloadedmetadata = () => {
                    this.videoEl.play();
                    resolve();
                };
            });

            if (statusText) statusText.innerText = "C-BODY CONNECTED: LIVE SIGNATURE";

            // Start MediaPipe Camera Utility
            if (window.Camera) {
                this.camera = new Camera(this.videoEl, {
                    onFrame: async () => {
                        if (this.isScanning && this.holistic) {
                            try {
                                await this.holistic.send({ image: this.videoEl });
                            } catch (e) {
                                console.error("Error sending frame to MediaPipe:", e);
                            }
                        }
                    },
                    width: 640,
                    height: 480
                });
                await this.camera.start();
            } else {
                // Fallback loop if Camera utility is missing
                const frameLoop = async () => {
                    if (this.isScanning && this.videoEl && this.holistic) {
                        try {
                            await this.holistic.send({ image: this.videoEl });
                        } catch (e) {
                            console.error(e);
                        }
                        requestAnimationFrame(frameLoop);
                    }
                };
                requestAnimationFrame(frameLoop);
            }
        } catch (err) {
            console.warn("Webcam access declined or unavailable. Using holographic noise matrix.", err);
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

        if (this.isScanning) {
            if (this.latestResults && (this.latestResults.faceLandmarks || this.latestResults.poseLandmarks)) {
                ctx.save();
                // Mirror horizontally for natural feedback
                ctx.translate(w, 0);
                ctx.scale(-1, 1);

                // Draw video frame
                if (this.latestResults.image) {
                    ctx.globalAlpha = 0.3;
                    ctx.drawImage(this.latestResults.image, 0, 0, w, h);
                }

                // 1. Draw Face Mesh
                if (this.latestResults.faceLandmarks) {
                    if (window.drawConnectors && window.FACEMESH_TESSELATION) {
                        drawConnectors(ctx, this.latestResults.faceLandmarks, FACEMESH_TESSELATION, {
                            color: 'rgba(157, 78, 221, 0.2)', // translucent purple
                            lineWidth: 0.5
                        });
                    }
                    if (window.drawConnectors && window.FACEMESH_CONTOURS) {
                        drawConnectors(ctx, this.latestResults.faceLandmarks, FACEMESH_CONTOURS, {
                            color: 'rgba(0, 245, 255, 0.4)', // cyan contours
                            lineWidth: 1
                        });
                    }

                    // Eye iris landmark tracking (typically index 468 for left, 473 for right)
                    const leftIris = this.latestResults.faceLandmarks[468];
                    const rightIris = this.latestResults.faceLandmarks[473];

                    if (leftIris) this.drawEyeReticle(ctx, leftIris, w, h, "L");
                    if (rightIris) this.drawEyeReticle(ctx, rightIris, w, h, "R");
                }

                // 2. Draw Body Mesh (Pose)
                if (this.latestResults.poseLandmarks) {
                    if (window.drawConnectors && window.POSE_CONNECTIONS) {
                        drawConnectors(ctx, this.latestResults.poseLandmarks, POSE_CONNECTIONS, {
                            color: 'rgba(0, 245, 255, 0.6)', // glowing cyan skeleton
                            lineWidth: 1.5
                        });
                    }
                    if (window.drawLandmarks) {
                        drawLandmarks(ctx, this.latestResults.poseLandmarks, {
                            color: 'rgba(255, 0, 127, 0.7)', // magenta points
                            lineWidth: 1,
                            radius: 2
                        });
                    }
                }

                // 3. Draw Hands
                if (this.latestResults.leftHandLandmarks && window.drawConnectors && window.HAND_CONNECTIONS) {
                    drawConnectors(ctx, this.latestResults.leftHandLandmarks, HAND_CONNECTIONS, {
                        color: 'rgba(255, 0, 127, 0.8)', // glowing magenta left hand
                        lineWidth: 1.5
                    });
                }
                if (this.latestResults.rightHandLandmarks && window.drawConnectors && window.HAND_CONNECTIONS) {
                    drawConnectors(ctx, this.latestResults.rightHandLandmarks, HAND_CONNECTIONS, {
                        color: 'rgba(255, 0, 127, 0.8)', // glowing magenta right hand
                        lineWidth: 1.5
                    });
                }

                ctx.restore();
            } else {
                // If webcam is active but waiting for MediaPipe model responses, show scanner
                this.drawHolographicPlaceholder(ctx, w, h);
            }
        } else {
            // Idle State: draw regular grid and waves
            ctx.strokeStyle = 'rgba(157, 78, 221, 0.05)';
            ctx.lineWidth = 1;
            for (let x = 0; x < w; x += 30) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, h);
                ctx.stroke();
            }

            ctx.beginPath();
            ctx.strokeStyle = '#9D4EDD';
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(157, 78, 221, 0.5)';
            ctx.lineWidth = 2;

            const amp = h * 0.3;
            const freq = 0.02;
            this.phase2 -= 0.035;

            for (let x = 0; x < w; x++) {
                const noise = Math.cos(x * freq + this.phase2) * Math.sin(x * freq * 0.8 + this.phase2 * 0.5);
                const y = h / 2 + noise * amp * 0.8;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
        }
    }

    drawEyeReticle(ctx, landmark, w, h, label) {
        const x = landmark.x * w;
        const y = landmark.y * h;

        ctx.save();
        ctx.strokeStyle = '#00F5FF';
        ctx.fillStyle = '#00F5FF';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00F5FF';

        // Draw crosshair circle
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw center dot
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Rotating rings
        const angle = (Date.now() * 0.005) % (Math.PI * 2);
        ctx.beginPath();
        ctx.arc(x, y, 16, angle, angle + 0.4 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 16, angle + Math.PI, angle + 1.4 * Math.PI);
        ctx.stroke();

        // Target coordinates
        ctx.shadowBlur = 0;
        ctx.font = '6px Share Tech Mono, monospace';
        ctx.fillText(`${label}-EYE:${x.toFixed(0)},${y.toFixed(0)}`, x + 20, y - 3);
        ctx.fillText(`Z:${(landmark.z * 100).toFixed(1)}`, x + 20, y + 5);

        ctx.restore();
    }

    drawHolographicPlaceholder(ctx, w, h) {
        ctx.fillStyle = 'rgba(157, 78, 221, 0.05)';
        for (let i = 0; i < 30; i++) {
            ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
        }

        const scanY = (Date.now() * 0.15) % h;
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(w, scanY);
        ctx.stroke();

        ctx.fillStyle = 'rgba(0, 245, 255, 0.05)';
        ctx.fillRect(0, scanY - 10, w, 10);

        ctx.fillStyle = '#00F5FF';
        ctx.font = '12px Share Tech Mono, monospace';
        ctx.fillText("CONNECTING BIOMETRIC FEED...", w / 2 - 85, h / 2);
    }

    updateStats() {
        if (!this.isScanning) {
            this.alignmentValue = Math.max(60, Math.min(99, this.alignmentValue + (Math.random() > 0.5 ? 0.2 : -0.2)));
            this.frequencyValue = Math.max(140.0, Math.min(148.0, this.frequencyValue + (Math.random() > 0.5 ? 0.05 : -0.05)));
            this.resonanceValue = Math.max(0.7, Math.min(0.95, this.resonanceValue + (Math.random() > 0.5 ? 0.005 : -0.005)));
            this.entrainmentValue = Math.max(30, Math.min(60, this.entrainmentValue + (Math.random() > 0.5 ? 0.3 : -0.3)));
        } else {
            // If scanning, drive alignment close to high values or lock to 99% + coherence values
            this.alignmentValue = Math.min(99.6, this.alignmentValue + 0.15);
            this.frequencyValue = Math.min(144.11, this.frequencyValue * 0.999 + 144.11 * 0.001);
            this.resonanceValue = Math.min(0.992, this.resonanceValue + 0.002);
            this.entrainmentValue = Math.min(98.4, this.entrainmentValue + 0.5);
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
