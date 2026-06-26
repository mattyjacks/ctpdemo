const CTP_ASCII_ART = `
██████╗████████╗██████╗        ███████╗ ██████╗ ███████╗
██╔════╝╚══██╔══╝██╔══██╗       ██╔════╝██╔═══██╗██╔════╝
██║        ██║   ██████╔╝ █████╗█████╗  ██║   ██║███████╗
██║        ██║   ██╔═══╝  ╚════╝██╔══╝  ██║   ██║╚════██║
╚██████╗   ██║   ██║            ███████╗╚██████╔╝███████║
 ╚═════╝   ╚═╝   ╚═╝            ╚══════╝ ╚═════╝ ╚══════╝
       OPERATING SYSTEM OF ONTOLOGICAL DISCLOSURE
`;

const COMMAND_RESPONSES = {
    help: `Available commands:
  [about]      - Core philosophy of CTP Energy Science
  [timeline]   - Detailed biography of founder Drazen Premate
  [tesla]      - Nikola Tesla's prophecy of non-physical sciences
  [propulsion] - The mechanics of CTP Gravitic Propulsion
  [c-domain]   - What is the C-domain and the Conscious Body?
  [pm]         - Launch the Ontological Element Project Manager
  [boot]       - Run the Ontological Initialization Sequence
  [clear]      - Clear the console terminal screen
  [help]       - Display this command console help menu`,
    
    about: `--- CTP ENERGY SCIENCE & CTP-EOS ---
CTP (Conscious Technology Paradigm) is the first science that handles
consciousness not as an accidental byproduct of biology, but as the
fundamental field from which all matter and energy emerge.

CTP-EOS is the tactical operating system built to interface human focus
and symbolic computation with this primary layer of causality.`,

    timeline: `--- DRAZEN PREMATE (1956 - 2019) BIOGRAPHY ---
* 1985: First mathematical formulation and discovery of the C-domain.
* 2004: Published initial CTP thesis. Met with severe skepticism.
* 2005: Phase I operations launch under Resofactor.
* 2013: Deep financial hardships; Drazen becomes homeless in Orlando.
* 2019: Passes away in a Florida state ward, destitute but unbroken.
* 2022: Resofactor initiates Phase II.
* 2024: Conception of CTP-EOS (Disclosure Linux).
* 2026: Priority shift to Long Term Support release.
Drazen's legacy is the blueprint of a post-materialist civilization.`,

    tesla: `--- NIKOLA TESLA'S PROPHECY ---
"The day science begins to study non-physical phenomena, it will
make more progress in one decade than in all the previous centuries
of its existence." - Nikola Tesla

CTP Energy Science is the fulfillment of this prophecy, discovering
two additional non-physical forces that govern interdimensional translation.`,

    propulsion: `--- CTP GRAVITIC PROPULSION (ARCLINER CRAFT) ---
Gravity is not merely space-time curvature; it is a secondary force
emerging from C-domain frequency interactions. By modulating non-physical
C-energy via a CTP Ontoenergetic Field Generator, gravity can be
controlled and bent, enabling instant acceleration, inertia cancellation,
and zero-point field transit.`,

    'c-domain': `--- THE C-DOMAIN & THE C-BODY ---
The C-domain is the primary field of consciousness. Every physical particle
has a corresponding holographic node in the C-domain.
The C-body is the non-physical interface layer that links human intention
and biological signals to the C-domain, allowing biocommunication and
direct thought-machine integration.`,

    boot: `[INIT] Booting Ontological Core...
[INFO] Establishing C-Domain Tunnel... SUCCESS (144.11 Hz)
[INFO] Scanning for Conscious Body (C-Body) signature... DETECTED
[INFO] Calibrating Gravitic Field Matrix... 0.001g variance
[INFO] Loading CTuxP Symbolic Interface layers... ACTIVE
[SYS] Welcome to CTP-EOS. You are now synchronized with the C-Domain.`
};

class CTPTerminal {
    constructor() {
        this.screen = document.getElementById('terminal-screen');
        this.input = document.getElementById('terminal-input');
        this.outputContainer = document.getElementById('terminal-output');
        
        if (this.input) {
            this.input.addEventListener('keydown', (e) => this.handleKey(e));
            // Keep focus inside terminal if clicked
            this.screen.addEventListener('click', () => this.input.focus());
        }
    }

    init() {
        this.clear();
        this.print(CTP_ASCII_ART, 'ascii');
        this.print("CTP-EOS Console System v3.5.26-LTS", "system");
        this.print("Type 'help' to review authorized command paths.", "system");
        this.print("");
    }

    clear() {
        this.outputContainer.innerHTML = '';
    }

    print(text, type = '') {
        const line = document.createElement('div');
        line.className = `terminal-line ${type}`;
        line.innerText = text;
        this.outputContainer.appendChild(line);
        this.screen.scrollTop = this.screen.scrollHeight;
    }

    handleKey(e) {
        if (e.key === 'Enter') {
            const cmdText = this.input.value.trim();
            this.input.value = '';
            
            if (cmdText) {
                if (window.ctpAudio) window.ctpAudio.playClick();
                this.executeCommand(cmdText);
            }
        }
    }

    executeCommand(cmdText) {
        this.print(`ctp-eos@c-domain:~$ ${cmdText}`, 'input-echo');
        
        const cleanCmd = cmdText.toLowerCase().trim();
        
        if (cleanCmd === 'clear') {
            this.clear();
            return;
        }

        if (cleanCmd === 'pm') {
            this.print("Establishing interdimensional gateway link...", "success");
            this.print("Redirecting to Ontological Element Project Manager...", "success");
            if (window.ctpAudio) window.ctpAudio.playConfirm();
            setTimeout(() => {
                window.location.href = 'pm/index.html';
            }, 800);
            return;
        }
        
        if (COMMAND_RESPONSES[cleanCmd]) {
            setTimeout(() => {
                if (cleanCmd === 'boot') {
                    if (window.ctpAudio) window.ctpAudio.playConfirm();
                }
                const lines = COMMAND_RESPONSES[cleanCmd].split('\n');
                lines.forEach(line => this.print(line, cleanCmd === 'boot' ? 'success' : ''));
            }, 80);
        } else {
            setTimeout(() => {
                if (window.ctpAudio) window.ctpAudio.playError();
                this.print(`Command not found: '${cmdText}'. Type 'help' for options.`, 'error');
            }, 50);
        }
    }
}

window.CTPTerminal = CTPTerminal;
