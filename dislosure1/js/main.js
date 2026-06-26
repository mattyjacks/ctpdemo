document.addEventListener('DOMContentLoaded', () => {
    // Initialize components
    const terminal = new window.CTPTerminal();
    terminal.init();

    const triangle = new window.CTPTriangle();
    const biofeedback = new window.CTPBiofeedback();
    const teams = new window.CTPTeamsDashboard();

    // Tab Navigation Routing
    const navButtons = document.querySelectorAll('.nav-links button');
    const tabPanes = document.querySelectorAll('.tab-pane');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            // Audio feed-back
            if (window.ctpAudio) {
                window.ctpAudio.playClick();
            }

            // Remove active status from all buttons
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Hide all tab panes
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === targetTab) {
                    pane.classList.add('active');
                }
            });

            // Specific tab reactions
            if (targetTab === 'triangle-pane') {
                setTimeout(() => triangle.resize(), 100);
            } else if (targetTab === 'biofeedback-pane') {
                setTimeout(() => biofeedback.resize(), 100);
            } else if (targetTab === 'teams-pane') {
                setTimeout(() => teams.resize(), 100);
            }
        });
    });

    // Mute/Unmute Audio Toggle Button
    const audioBtn = document.getElementById('btn-toggle-audio');
    if (audioBtn) {
        audioBtn.addEventListener('click', () => {
            const isMuted = window.ctpAudio.toggleMute();
            if (isMuted) {
                audioBtn.innerText = "🔇 SOUND: MUTED";
                audioBtn.style.borderColor = "var(--color-magenta)";
                audioBtn.style.color = "var(--color-magenta)";
            } else {
                audioBtn.innerText = "🔊 SOUND: ACTIVE";
                audioBtn.style.borderColor = "var(--color-cyan)";
                audioBtn.style.color = "var(--color-cyan)";
                window.ctpAudio.playConfirm();
            }
        });
    }

    // Sidebar Live Telemetry Dynamic Numbers
    setInterval(() => {
        const uapFieldEl = document.getElementById('telemetry-uap');
        const dimensionalEl = document.getElementById('telemetry-dim');
        const warpCoreEl = document.getElementById('telemetry-warp');
        
        if (uapFieldEl) {
            const flux = (1.4 + Math.sin(Date.now() * 0.001) * 0.2).toFixed(3);
            uapFieldEl.innerText = `${flux} Φs`;
        }

        if (dimensionalEl) {
            const drift = (0.0003 + Math.cos(Date.now() * 0.002) * 0.0001).toFixed(6);
            dimensionalEl.innerText = `${drift} Δd`;
        }

        if (warpCoreEl) {
            const alignmentVal = document.getElementById('stat-alignment');
            if (alignmentVal) {
                warpCoreEl.innerText = alignmentVal.innerText === '--' ? 'STABLE' : 'SYNCHRONIZED';
            }
        }
    }, 500);

    // Initial system console prompt alert
    console.log("CTP-EOS Interdimensional OS initialized. Welcome to the C-Domain.");
});
