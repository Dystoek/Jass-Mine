// Game state
let currentLevel = 0;
let canvas, ctx;
let animationFrame = 0;
let pratikPos = { x: 150, y: 350 };
let jasminPos = { x: 550, y: 350 };
let pratikTarget = { x: 150, y: 350 };
let jasminTarget = { x: 550, y: 350 };
let interactiveElements = [];
let levelComplete = false;
let dialogueIndex = 0;
let mousePos = { x: 0, y: 0 };
let currentCursor = 'default';
let kissActive = false;
let kissAnimationFrame = 0;
let particles = [];
let cameraZoom = 1;
let cameraOffset = { x: 0, y: 0 };
let storyText = null;
let storyTextTimer = 0;
let endingActive = false;
let endingType = null;
let endingFrame = 0;
let fairies = [];
let lastMouseMoveTime = Date.now();
let secretEndingUnlocked = false;
let ringPresented = false;
let fadeToWhite = 0;
let ambientParticles = [];
let musicEnabled = true;
let currentMusic = null;
let musicVolume = 0.5;

// Sprite Frame Maps
const PRATIK_FRAMES = {
    idle_soft: [0, 1, 2, 1],
    step_forward_soft: [3, 4, 5],
    hand_reach: [6, 7, 8],
    embrace: [9, 10, 11, 10],
    lean_in: [12, 13],
    kiss: [14, 15, 16, 15],
    forehead_kiss: [17, 18, 19],
    ring_present: [20, 21, 22]
};

const JASMIN_FRAMES = {
    idle_soft: [0, 1, 2, 1],
    step_forward_soft: [3, 4, 5],
    hand_accept: [6, 7, 8],
    embrace: [9, 10, 11, 10],
    lean_in: [12, 13],
    kiss: [14, 15, 16, 15],
    forehead_receive: [17, 18, 19],
    ring_react: [20, 21, 22]
};

const FAIRY_FRAMES = {
    idle_float: [0, 1, 2, 1],
    blessing_spin: [3, 4, 5, 6],
    sparkle_burst: [7, 8, 9]
};

// Character animation states
let pratikAnimation = { sequence: 'idle_soft', frameIndex: 0, frameTimer: 0 };
let jasminAnimation = { sequence: 'idle_soft', frameIndex: 0, frameTimer: 0 };

// Cursor states
const CURSOR_STATES = {
    DEFAULT: 'default',
    MOVE: 'move',
    INTERACT: 'interact',
    OBSERVE: 'observe',
    CONNECT: 'connect',
    KISS: 'kiss',
    STORY_LOCK: 'story_lock'
};

// Level definitions
const levels = [
    {
        name: "The Boot Sequence",
        environment: "startup",
        overlayText: "System initialized. Story loading…",
        dialogues: [
            { speaker: "Pratik", text: "Everything here runs on rules… I just need to find them." },
            { speaker: "Jasmin", text: "And sometimes rules exist to guide, not control." }
        ],
        objective: "Pratik activates pathways by interacting with terminals.",
        characters: "both_separate",
        mood: "exploration",
        allowKiss: false
    },
    {
        name: "The Logic Bridge",
        environment: "bridge",
        overlayText: "",
        dialogues: [
            { speaker: "Pratik", text: "The structure is fragile." },
            { speaker: "Jasmin", text: "Then we trust it — together." }
        ],
        objective: "Pratik decodes switches, Jasmin stabilizes with light.",
        characters: "together",
        mood: "cooperation",
        allowKiss: false
    },
    {
        name: "The Fairy Town",
        environment: "fairy_town",
        overlayText: "Truth restored. Magic stable.",
        dialogues: [
            { speaker: "Jasmin", text: "This place listens to honesty." },
            { speaker: "Pratik", text: "Interesting… the system responds to intent, not input." }
        ],
        objective: "Restore magic by activating truth crystals.",
        characters: "together",
        mood: "magical",
        allowKiss: false
    },
    {
        name: "The Castle of Mirrors",
        environment: "castle",
        overlayText: "",
        dialogues: [
            { speaker: "Jasmin", text: "The real path feels simple." },
            { speaker: "Pratik", text: "So the algorithm rewards sincerity." }
        ],
        objective: "Navigate mirrors — false paths disappear when players act honestly.",
        characters: "together",
        mood: "reflective",
        allowKiss: false
    },
    {
        name: "The Polymath's Sky",
        environment: "sky",
        overlayText: "",
        dialogues: [
            { speaker: "Pratik", text: "Every discipline connects." },
            { speaker: "Jasmin", text: "Just like people do." }
        ],
        objective: "Combine knowledge tiles while jumping together.",
        characters: "together",
        mood: "inspiring",
        allowKiss: false
    },
    {
        name: "The Shared Horizon",
        environment: "horizon",
        overlayText: "When logic meets magic, the journey becomes a story.",
        dialogues: [
            { speaker: "Jasmin", text: "No spells. No secrets." },
            { speaker: "Pratik", text: "Just us — perfectly in sync." }
        ],
        objective: "Walk forward — no puzzles, no systems.",
        characters: "together",
        mood: "quiet_intimate",
        allowKiss: true
    }
];

// Initialize game
document.addEventListener('DOMContentLoaded', () => {
    const startButton = document.getElementById('startButton');
    const continueButton = document.getElementById('continueButton');
    const restartButton = document.getElementById('restartButton');
    const titleScreen = document.getElementById('titleScreen');
    const gameScreen = document.getElementById('gameScreen');
    const endingScreen = document.getElementById('endingScreen');
    
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Set internal canvas size (always 800x500 for consistent rendering)
    canvas.width = 800;
    canvas.height = 500;
    
    // Handle window resize for responsive scaling
    window.addEventListener('resize', handleResize);
    handleResize();
    
    // Handle touch events for mobile
    canvas.addEventListener('touchstart', handleTouch, { passive: false });
    canvas.addEventListener('touchmove', handleTouch, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);
    
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        mousePos.x = (e.clientX - rect.left) * scaleX;
        mousePos.y = (e.clientY - rect.top) * scaleY;
        lastMouseMoveTime = Date.now();
        updateCursor();
    });
    
    canvas.addEventListener('click', (e) => {
        if (endingActive || kissActive) return;
        
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clickX = (e.clientX - rect.left) * scaleX;
        const clickY = (e.clientY - rect.top) * scaleY;
        
        if (currentCursor === CURSOR_STATES.KISS) {
            if (secretEndingUnlocked) {
                playSecretEnding();
            } else {
                playEnding('kiss');
            }
        } else if (currentCursor === CURSOR_STATES.MOVE || currentCursor === CURSOR_STATES.CONNECT) {
            const distToPratik = Math.abs(clickX - pratikPos.x) + Math.abs(clickY - pratikPos.y);
            const distToJasmin = Math.abs(clickX - jasminPos.x) + Math.abs(clickY - jasminPos.y);
            
            if (distToPratik < distToJasmin) {
                pratikTarget.x = Math.max(50, Math.min(canvas.width - 50, clickX));
                pratikTarget.y = Math.max(300, Math.min(canvas.height - 50, clickY));
            } else {
                jasminTarget.x = Math.max(50, Math.min(canvas.width - 50, clickX));
                jasminTarget.y = Math.max(300, Math.min(canvas.height - 50, clickY));
            }
        }
    });
    
    startButton.addEventListener('click', () => {
        titleScreen.style.display = 'none';
        gameScreen.style.display = 'flex';
        currentLevel = 0;
        dialogueIndex = 0;
        levelComplete = false;
        
        // Start music when game begins
        if (musicEnabled) {
            const playPromise = backgroundMusic.play();
            if (playPromise !== undefined) {
                playPromise.catch(e => {
                    console.log('Music autoplay prevented, will play on user interaction');
                });
            }
        }
        
        updateLevel();
        animate();
    });
    
    continueButton.addEventListener('click', () => {
        if (endingActive || kissActive) return;
        
        if (dialogueIndex < levels[currentLevel].dialogues.length - 1) {
            dialogueIndex++;
            updateDialogue();
        } else if (!levelComplete) {
            levelComplete = true;
            updateDialogue();
        } else {
            currentLevel++;
            dialogueIndex = 0;
            levelComplete = false;
            if (currentLevel < levels.length) {
                updateLevel();
            } else {
                showEnding();
            }
        }
    });
    
    restartButton.addEventListener('click', () => {
        endingScreen.style.display = 'none';
        titleScreen.style.display = 'block';
        currentLevel = 0;
        dialogueIndex = 0;
        levelComplete = false;
        endingActive = false;
        kissActive = false;
        particles = [];
    });
    
    createHearts();
    updateCursorStyle(CURSOR_STATES.DEFAULT);
    
    // Music controls
    const musicToggle = document.getElementById('musicToggle');
    const volumeSlider = document.getElementById('volumeSlider');
    const backgroundMusic = document.getElementById('backgroundMusic');
    
    // Load music file
    backgroundMusic.src = 'romantic-piano-431010.mp3';
    backgroundMusic.load();
    
    musicToggle.addEventListener('click', () => {
        musicEnabled = !musicEnabled;
        if (musicEnabled) {
            const playPromise = backgroundMusic.play();
            if (playPromise !== undefined) {
                playPromise.catch(e => {
                    console.log('Music autoplay prevented:', e);
                    // User interaction required - will play on next click
                });
            }
            musicToggle.classList.remove('muted');
        } else {
            backgroundMusic.pause();
            musicToggle.classList.add('muted');
        }
    });
    
    volumeSlider.addEventListener('input', (e) => {
        musicVolume = e.target.value / 100;
        backgroundMusic.volume = musicVolume;
    });
    
    // Initialize music volume
    backgroundMusic.volume = musicVolume;
    
    // Set up music event listeners
    backgroundMusic.addEventListener('ended', () => {
        // Music should loop, but just in case
        if (musicEnabled) {
            backgroundMusic.currentTime = 0;
            backgroundMusic.play();
        }
    });
    
    backgroundMusic.addEventListener('error', (e) => {
        console.log('Music loading error:', e);
        musicToggle.classList.add('muted');
        musicEnabled = false;
    });
    
    backgroundMusic.addEventListener('canplaythrough', () => {
        // Music is ready to play
        if (musicEnabled && document.getElementById('gameScreen').style.display !== 'none') {
            backgroundMusic.play().catch(() => {
                // Autoplay prevented - will play on user interaction
            });
        }
    });
});

function checkSecretEndingUnlock() {
    const level = levels[currentLevel];
    if (!level || level.environment !== 'horizon') return false;
    
    const noCursorMovement = (Date.now() - lastMouseMoveTime) >= 10000;
    const cameraFullyZoomed = cameraZoom >= 1.7;
    const fairyCountNearby = fairies.filter(f => {
        const dist = Math.sqrt(Math.pow(f.x - (pratikPos.x + jasminPos.x) / 2, 2) + 
                              Math.pow(f.y - (pratikPos.y + jasminPos.y) / 2, 2));
        return dist < 150;
    }).length;
    
    return noCursorMovement && cameraFullyZoomed && fairyCountNearby >= 3;
}

function updateCursor() {
    if (endingActive || kissActive) {
        currentCursor = CURSOR_STATES.STORY_LOCK;
        updateCursorStyle(currentCursor);
        return;
    }
    
    const level = levels[currentLevel];
    const distance = Math.abs(pratikPos.x - jasminPos.x);
    
    secretEndingUnlocked = checkSecretEndingUnlock();
    
    const distToPratik = Math.sqrt(Math.pow(mousePos.x - pratikPos.x, 2) + Math.pow(mousePos.y - pratikPos.y, 2));
    const distToJasmin = Math.sqrt(Math.pow(mousePos.x - jasminPos.x, 2) + Math.pow(mousePos.y - jasminPos.y, 2));
    const nearCharacter = distToPratik < 40 || distToJasmin < 40;
    
    if (distance <= 20 && level.mood === 'quiet_intimate' && level.allowKiss && nearCharacter) {
        currentCursor = CURSOR_STATES.KISS;
    } else if (distance <= 40 && level.mood === 'quiet_intimate') {
        currentCursor = CURSOR_STATES.OBSERVE;
    } else if (distance <= 80 && distance > 40) {
        currentCursor = CURSOR_STATES.CONNECT;
    } else {
        currentCursor = CURSOR_STATES.MOVE;
    }
    
    updateCursorStyle(currentCursor);
}

function updateCursorStyle(cursorState) {
    const cursorMap = {
        [CURSOR_STATES.DEFAULT]: 'default',
        [CURSOR_STATES.MOVE]: 'crosshair',
        [CURSOR_STATES.INTERACT]: 'pointer',
        [CURSOR_STATES.OBSERVE]: 'help',
        [CURSOR_STATES.CONNECT]: 'grab',
        [CURSOR_STATES.KISS]: 'pointer',
        [CURSOR_STATES.STORY_LOCK]: 'wait'
    };
    
    canvas.style.cursor = cursorMap[cursorState] || 'default';
}

function updateLevel() {
    const level = levels[currentLevel];
    const levelHeader = document.getElementById('levelHeader');
    levelHeader.textContent = `Level ${currentLevel + 1}: ${level.name}`;
    updateDialogue();
    setupInteractiveElements();
    resetCharacterPositions();
    endingActive = false;
    endingFrame = 0;
    particles = [];
    ambientParticles = [];
    cameraZoom = 1;
    cameraOffset = { x: 0, y: 0 };
    storyText = null;
    
    // Initialize ambient particles for this level
    initAmbientParticles(level.environment);
    
    // Update music for level
    updateMusicForLevel(level);
}

function updateDialogue() {
    const level = levels[currentLevel];
    const dialogueBox = document.getElementById('dialogueText');
    
    if (dialogueIndex < level.dialogues.length) {
        const dialogue = level.dialogues[dialogueIndex];
        dialogueBox.innerHTML = `<strong>${dialogue.speaker}:</strong> "${dialogue.text}"`;
    } else if (levelComplete) {
        dialogueBox.innerHTML = `<em>${level.objective}</em>`;
    }
}

function setupInteractiveElements() {
    interactiveElements = [];
    const level = levels[currentLevel];
    
    if (level.environment === 'startup') {
        interactiveElements.push({ type: 'terminal', x: 300, y: 300, activated: false });
        interactiveElements.push({ type: 'terminal', x: 500, y: 300, activated: false });
    } else if (level.environment === 'bridge') {
        interactiveElements.push({ type: 'switch', x: 200, y: 280, activated: false });
        interactiveElements.push({ type: 'switch', x: 400, y: 280, activated: false });
        interactiveElements.push({ type: 'switch', x: 600, y: 280, activated: false });
    } else if (level.environment === 'fairy_town') {
        interactiveElements.push({ type: 'crystal', x: 250, y: 250, activated: false, color: 'blue' });
        interactiveElements.push({ type: 'crystal', x: 400, y: 250, activated: false, color: 'pink' });
        interactiveElements.push({ type: 'crystal', x: 550, y: 250, activated: false, color: 'gold' });
    }
}

function resetCharacterPositions() {
    const level = levels[currentLevel];
    if (level.characters === 'both_separate') {
        pratikPos = { x: 150, y: 350 };
        jasminPos = { x: 550, y: 350 };
        pratikTarget = { x: 150, y: 350 };
        jasminTarget = { x: 550, y: 350 };
    } else {
        pratikPos = { x: 300, y: 350 };
        jasminPos = { x: 450, y: 350 };
        pratikTarget = { x: 300, y: 350 };
        jasminTarget = { x: 450, y: 350 };
    }
    
    if (level.environment === 'horizon') {
        fairies = [];
        for (let i = 0; i < 5; i++) {
            fairies.push({
                id: i,
                x: 100 + i * 150,
                y: 200 + Math.sin(i) * 30,
                animation: 'idle_float',
                frameIndex: 0,
                frameTimer: 0,
                color: ['blue', 'pink', 'gold', 'green', 'purple'][i]
            });
        }
    } else {
        fairies = [];
    }
}

function playEnding(type) {
    const level = levels[currentLevel];
    if (!level.allowKiss || endingActive) return;
    
    endingActive = true;
    endingType = type;
    endingFrame = 0;
    particles = [];
    storyText = null;
    storyTextTimer = 0;
    ringPresented = false;
    
    const centerX = canvas.width / 2;
    pratikTarget.x = centerX - 30;
    jasminTarget.x = centerX + 30;
    pratikTarget.y = 350;
    jasminTarget.y = 350;
    
    if (type === 'hand_hold') {
        pratikAnimation.sequence = 'hand_reach';
        jasminAnimation.sequence = 'hand_accept';
    } else if (type === 'embrace') {
        pratikAnimation.sequence = 'step_forward_soft';
        jasminAnimation.sequence = 'step_forward_soft';
    } else if (type === 'kiss') {
        pratikAnimation.sequence = 'lean_in';
        jasminAnimation.sequence = 'lean_in';
    }
    
    pratikAnimation.frameIndex = 0;
    jasminAnimation.frameIndex = 0;
    pratikAnimation.frameTimer = 0;
    jasminAnimation.frameTimer = 0;
}

function playSecretEnding() {
    if (endingActive) return;
    
    endingActive = true;
    endingType = 'secret';
    endingFrame = 0;
    particles = [];
    storyText = null;
    storyTextTimer = 0;
    ringPresented = false;
    fadeToWhite = 0;
    
    const centerX = canvas.width / 2;
    pratikTarget.x = centerX - 30;
    jasminTarget.x = centerX + 30;
    pratikTarget.y = 350;
    jasminTarget.y = 350;
    
    fairies.forEach(fairy => {
        fairy.animation = 'blessing_spin';
        fairy.frameIndex = 0;
    });
}

function drawScene() {
    ctx.save();
    
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-canvas.width / 2 + cameraOffset.x, -canvas.height / 2 + cameraOffset.y);
    
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const level = levels[currentLevel];
    
    switch(level.environment) {
        case 'startup':
            drawStartupField();
            break;
        case 'bridge':
            drawLogicBridge();
            break;
        case 'fairy_town':
            drawFairyTown();
            break;
        case 'castle':
            drawCastleOfMirrors();
            break;
        case 'sky':
            drawPolymathSky();
            break;
        case 'horizon':
            drawSharedHorizon();
            break;
    }
    
    interactiveElements.forEach(element => {
        drawInteractiveElement(element);
    });
    
    const moveSpeed = 2;
    if (Math.abs(pratikPos.x - pratikTarget.x) > 1 || Math.abs(pratikPos.y - pratikTarget.y) > 1) {
        pratikPos.x += (pratikTarget.x - pratikPos.x) * 0.1;
        pratikPos.y += (pratikTarget.y - pratikPos.y) * 0.1;
    }
    if (Math.abs(jasminPos.x - jasminTarget.x) > 1 || Math.abs(jasminPos.y - jasminTarget.y) > 1) {
        jasminPos.x += (jasminTarget.x - jasminPos.x) * 0.1;
        jasminPos.y += (jasminTarget.y - jasminPos.y) * 0.1;
    }
    
    if (endingActive) {
        handleEndingAnimation();
    } else if (kissActive) {
        handleKissAnimation();
    }
    
    updateSpriteAnimation(pratikAnimation);
    updateSpriteAnimation(jasminAnimation);
    
    fairies.forEach(fairy => {
        updateSpriteAnimation(fairy);
        fairy.y += Math.sin(animationFrame * 0.1 + fairy.id) * 0.5;
    });
    
    // Update ambient particles
    updateAmbientParticles();
    
    if (!endingActive) {
        const pratikState = kissActive ? 'kissing' : (Math.abs(pratikPos.x - pratikTarget.x) > 1 ? 'walking' : 'idle');
        const jasminState = kissActive ? 'kissing' : (Math.abs(jasminPos.x - jasminTarget.x) > 1 ? 'walking' : 'idle');
        
        drawPratik(pratikPos.x, pratikPos.y, pratikState);
        drawJasmin(jasminPos.x, jasminPos.y, jasminState);
    } else {
        drawPratikWithFrames(pratikPos.x, pratikPos.y, pratikAnimation);
        drawJasminWithFrames(jasminPos.x, jasminPos.y, jasminAnimation);
    }
    
    if (level.characters === 'together' && !endingActive && !kissActive) {
        const distance = Math.abs(pratikPos.x - jasminPos.x);
        if (distance < 100) {
            drawConnection();
            // Spawn ambient particles when close
            if (animationFrame % 30 === 0) {
                const midX = (pratikPos.x + jasminPos.x) / 2;
                const midY = (pratikPos.y + jasminPos.y) / 2 - 30;
                spawnParticles('magic_dust', { x: midX, y: midY });
            }
        }
    }
    
    fairies.forEach(fairy => {
        drawFairy(fairy);
    });
    
    if (ringPresented) {
        drawRing(pratikPos.x + 15, pratikPos.y - 20);
    }
    
    // Draw ambient particles (behind everything)
    ambientParticles.forEach(particle => {
        drawParticle(particle);
    });
    
    // Draw event particles (on top)
    particles.forEach(particle => {
        drawParticle(particle);
    });
    
    if (storyText) {
        drawStoryText(storyText);
    }
    
    if (level.overlayText && !kissActive && !endingActive) {
        drawOverlayText(level.overlayText);
    }
    
    drawCursorIndicator();
    
    if (fadeToWhite > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${fadeToWhite})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    ctx.restore();
}

function updateSpriteAnimation(animState) {
    const fps = 8;
    animState.frameTimer++;
    
    if (animState.frameTimer >= (60 / fps)) {
        animState.frameTimer = 0;
        const frames = getFramesForSequence(animState.sequence);
        animState.frameIndex = (animState.frameIndex + 1) % frames.length;
    }
}

function getFramesForSequence(sequence) {
    if (pratikAnimation.sequence === sequence) {
        return PRATIK_FRAMES[sequence] || PRATIK_FRAMES.idle_soft;
    } else if (jasminAnimation.sequence === sequence) {
        return JASMIN_FRAMES[sequence] || JASMIN_FRAMES.idle_soft;
    }
    return PRATIK_FRAMES.idle_soft;
}

function handleEndingAnimation() {
    endingFrame++;
    const centerX = (pratikPos.x + jasminPos.x) / 2;
    const centerY = (pratikPos.y + jasminPos.y) / 2;
    
    if (endingType === 'secret') {
        handleSecretEnding();
    } else if (endingType === 'kiss') {
        handleKissEnding();
    }
}

function handleKissEnding() {
    if (endingFrame < 120) {
        if (endingFrame === 60) {
            pratikAnimation.sequence = 'lean_in';
            jasminAnimation.sequence = 'lean_in';
        }
        easeCamera(1.7, 2.5);
    } else if (endingFrame < 250) {
        if (endingFrame === 120) {
            pratikAnimation.sequence = 'kiss';
            jasminAnimation.sequence = 'kiss';
        }
        spawnParticles('pixel_hearts', {
            x: (pratikPos.x + jasminPos.x) / 2,
            y: (pratikPos.y + jasminPos.y) / 2 - 30
        });
        spawnParticles('fairy_glow', jasminPos);
        spawnParticles('stars', {
            x: (pratikPos.x + jasminPos.x) / 2,
            y: (pratikPos.y + jasminPos.y) / 2 - 20
        });
        spawnParticles('magic_dust', {
            x: (pratikPos.x + jasminPos.x) / 2,
            y: (pratikPos.y + jasminPos.y) / 2
        });
        if (endingFrame === 150) {
            storyText = "When logic meets magic, time pauses.";
            storyTextTimer = 120;
        }
    } else if (endingFrame < 400) {
        fadeToWhite = Math.min(1, (endingFrame - 250) / 150);
    } else {
        showFinalText();
    }
}

function handleSecretEnding() {
    const centerX = (pratikPos.x + jasminPos.x) / 2;
    const centerY = (pratikPos.y + jasminPos.y) / 2;
    
    if (endingFrame < 120) {
        if (endingFrame === 30) {
            pratikAnimation.sequence = 'forehead_kiss';
            jasminAnimation.sequence = 'forehead_receive';
        }
        easeCamera(1.85, 3);
        if (endingFrame === 60) {
            storyText = "A promise made without words.";
            storyTextTimer = 90;
        }
    } else if (endingFrame < 240) {
        if (endingFrame === 120) {
            pratikAnimation.sequence = 'ring_present';
            jasminAnimation.sequence = 'ring_react';
            ringPresented = true;
        }
        spawnParticles('gold_sparkle', {
            x: pratikPos.x + 15,
            y: pratikPos.y - 20
        });
        if (endingFrame === 150) {
            storyText = null;
        }
    } else if (endingFrame < 360) {
        fairies.forEach(fairy => {
            fairy.animation = 'blessing_spin';
            const angle = (endingFrame - 240) * 0.05 + fairy.id;
            fairy.x = centerX + Math.cos(angle) * 100;
            fairy.y = centerY - 50 + Math.sin(angle) * 50;
        });
        spawnParticles('fairy_circle', {
            x: centerX,
            y: centerY - 30
        });
        if (endingFrame === 300) {
            storyText = "When honesty meets devotion, even magic bows.";
            storyTextTimer = 120;
        }
    } else if (endingFrame < 600) {
        slowFadeToWhite(6000);
        if (endingFrame === 450) {
            storyText = null;
        }
    } else {
        showFinalText();
    }
}

function easeCamera(targetZoom, duration) {
    const speed = 0.05;
    cameraZoom += (targetZoom - cameraZoom) * speed;
    const centerX = (pratikPos.x + jasminPos.x) / 2;
    const centerY = (pratikPos.y + jasminPos.y) / 2;
    cameraOffset.x += ((canvas.width / 2 - centerX) * 0.1 - cameraOffset.x) * speed;
    cameraOffset.y += ((canvas.height / 2 - centerY) * 0.1 - cameraOffset.y) * speed;
}

function slowFadeToWhite(duration) {
    fadeToWhite = Math.min(1, endingFrame / (duration / 16.67));
}

function showFinalText() {
    storyText = "Some stories end with a kiss.\nOthers begin with a promise.";
    storyTextTimer = 300;
    setTimeout(() => {
        showEnding();
    }, 5000);
}

function spawnParticles(type, position) {
    if (endingFrame % 5 !== 0 && endingActive) return;
    
    if (type === 'pixel_hearts') {
        for (let i = 0; i < 5; i++) {
            particles.push({
                type: 'heart',
                x: position.x + (Math.random() - 0.5) * 30,
                y: position.y + (Math.random() - 0.5) * 30,
                vx: (Math.random() - 0.5) * 2.5,
                vy: -2.5 - Math.random() * 2,
                life: 80,
                size: 8 + Math.random() * 6,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.1
            });
        }
    } else if (type === 'fairy_glow') {
        for (let i = 0; i < 3; i++) {
            particles.push({
                type: 'glow',
                x: position.x + (Math.random() - 0.5) * 20,
                y: position.y - 40 + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -1.5 - Math.random() * 1,
                life: 50,
                size: 4 + Math.random() * 3,
                color: 'rgba(221, 160, 221, 0.6)',
                pulse: Math.random() * Math.PI * 2
            });
        }
    } else if (type === 'gold_sparkle') {
        for (let i = 0; i < 4; i++) {
            particles.push({
                type: 'sparkle',
                x: position.x + (Math.random() - 0.5) * 15,
                y: position.y + (Math.random() - 0.5) * 15,
                vx: (Math.random() - 0.5) * 0.8,
                vy: -0.8 - Math.random() * 0.5,
                life: 40,
                size: 3 + Math.random() * 2,
                twinkle: Math.random() * Math.PI * 2
            });
        }
    } else if (type === 'fairy_circle') {
        for (let i = 0; i < 8; i++) {
            const angle = (endingFrame * 0.1 + i * Math.PI / 4) % (Math.PI * 2);
            particles.push({
                type: 'glow',
                x: position.x + Math.cos(angle) * 60,
                y: position.y + Math.sin(angle) * 60,
                vx: 0,
                vy: 0,
                life: 30,
                size: 8 + Math.sin(angle) * 2,
                color: 'rgba(255, 215, 0, 0.8)'
            });
        }
    } else if (type === 'stars') {
        for (let i = 0; i < 6; i++) {
            particles.push({
                type: 'star',
                x: position.x + (Math.random() - 0.5) * 40,
                y: position.y + (Math.random() - 0.5) * 40,
                vx: (Math.random() - 0.5) * 1,
                vy: -1 - Math.random() * 1,
                life: 70,
                size: 4 + Math.random() * 3,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.15
            });
        }
    } else if (type === 'petals') {
        for (let i = 0; i < 5; i++) {
            particles.push({
                type: 'petal',
                x: position.x + (Math.random() - 0.5) * 30,
                y: position.y + (Math.random() - 0.5) * 30,
                vx: (Math.random() - 0.5) * 1.2,
                vy: 0.5 + Math.random() * 1,
                life: 100,
                size: 6 + Math.random() * 4,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.08,
                color: ['#ffb6c1', '#ff69b4', '#ff1493', '#ffc0cb'][Math.floor(Math.random() * 4)]
            });
        }
    } else if (type === 'magic_dust') {
        for (let i = 0; i < 8; i++) {
            particles.push({
                type: 'dust',
                x: position.x + (Math.random() - 0.5) * 25,
                y: position.y + (Math.random() - 0.5) * 25,
                vx: (Math.random() - 0.5) * 0.8,
                vy: -0.5 - Math.random() * 0.5,
                life: 60,
                size: 2 + Math.random() * 2,
                color: `rgba(${Math.random() > 0.5 ? '255, 182, 193' : '221, 160, 221'}, 0.7)`
            });
        }
    }
    
    // Update and remove dead particles
    particles = particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.rotation !== undefined) p.rotation += p.rotationSpeed || 0;
        if (p.pulse !== undefined) p.pulse += 0.1;
        if (p.twinkle !== undefined) p.twinkle += 0.2;
        p.vy *= 0.98;
        return p.life > 0;
    });
}

// Initialize ambient particles for each level
function initAmbientParticles(environment) {
    ambientParticles = [];
    const count = environment === 'horizon' ? 30 : environment === 'fairy_town' ? 25 : 15;
    
    for (let i = 0; i < count; i++) {
        const types = ['star', 'dust', 'glow'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        ambientParticles.push({
            type: type,
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            life: Infinity,
            size: type === 'star' ? 2 : type === 'dust' ? 1.5 : 3,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.05,
            pulse: Math.random() * Math.PI * 2,
            color: type === 'glow' ? 
                `rgba(255, 182, 193, ${0.3 + Math.random() * 0.3})` :
                type === 'dust' ?
                `rgba(255, 255, 255, ${0.4 + Math.random() * 0.3})` :
                null
        });
    }
}

// Update ambient particles
function updateAmbientParticles() {
    ambientParticles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed || 0;
        p.pulse += 0.05;
        
        // Wrap around screen
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
    });
}

// Music system
function initProceduralMusic() {
    // This is a placeholder - you can replace with actual audio files
    // For now, we'll use Web Audio API to generate simple ambient tones
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        // Music will be handled via HTML5 audio element with actual files
    } catch (e) {
        console.log('Web Audio API not supported, using HTML5 audio fallback');
    }
}

function updateMusicForLevel(level) {
    const backgroundMusic = document.getElementById('backgroundMusic');
    
    // Use the romantic piano music for all levels
    if (backgroundMusic.src && !backgroundMusic.src.includes('romantic-piano-431010.mp3')) {
        // Only change if not already loaded
        backgroundMusic.src = 'romantic-piano-431010.mp3';
        backgroundMusic.load();
    } else if (!backgroundMusic.src) {
        // First time loading
        backgroundMusic.src = 'romantic-piano-431010.mp3';
        backgroundMusic.load();
    }
    
    if (musicEnabled) {
        // Play music with fade in
        const playPromise = backgroundMusic.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log('Music play prevented:', error);
            });
        }
    }
}

function handleKissAnimation() {
    kissAnimationFrame++;
    const distance = Math.abs(pratikPos.x - jasminPos.x);
    
    if (kissAnimationFrame < 60) {
        if (distance > 20) {
            pratikTarget.x = canvas.width / 2 - 15;
            jasminTarget.x = canvas.width / 2 + 15;
        }
    } else if (kissAnimationFrame < 120) {
        cameraZoom = 1 + (kissAnimationFrame - 60) * 0.005;
        const centerX = (pratikPos.x + jasminPos.x) / 2;
        cameraOffset.x = (canvas.width / 2 - centerX) * 0.1;
    } else if (kissAnimationFrame < 250) {
        cameraZoom = 1.3;
        spawnKissParticles();
        if (kissAnimationFrame === 150) {
            storyText = "When logic meets magic, time pauses.";
            storyTextTimer = 120;
        }
    } else if (kissAnimationFrame < 350) {
        cameraZoom = 1.3 - (kissAnimationFrame - 250) * 0.003;
        cameraOffset.x *= 0.95;
        if (storyTextTimer > 0) storyTextTimer--;
        else storyText = null;
    } else {
        kissActive = false;
        kissAnimationFrame = 0;
        cameraZoom = 1;
        cameraOffset = { x: 0, y: 0 };
        storyText = null;
        levels[currentLevel].allowKiss = false;
    }
}

function spawnKissParticles() {
    if (kissAnimationFrame % 5 === 0) {
        const centerX = (pratikPos.x + jasminPos.x) / 2;
        const centerY = (pratikPos.y + jasminPos.y) / 2 - 30;
        
        for (let i = 0; i < 3; i++) {
            particles.push({
                type: 'heart',
                x: centerX + (Math.random() - 0.5) * 20,
                y: centerY + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 2,
                vy: -2 - Math.random() * 2,
                life: 60,
                size: 8 + Math.random() * 4
            });
        }
        
        particles.push({
            type: 'glow',
            x: jasminPos.x,
            y: jasminPos.y - 40,
            vx: (Math.random() - 0.5) * 1,
            vy: -1 - Math.random(),
            life: 40,
            size: 4
        });
    }
    
    particles = particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        p.vy *= 0.98;
        return p.life > 0;
    });
}

function drawPratikWithFrames(x, y, animState) {
    const frames = getFramesForSequence(animState.sequence);
    const currentFrame = frames[animState.frameIndex] || 0;
    
    let visualState = 'idle';
    if (animState.sequence === 'hand_reach' && currentFrame >= 6) visualState = 'reaching';
    else if (animState.sequence === 'embrace' && currentFrame >= 9) visualState = 'embracing';
    else if (animState.sequence === 'lean_in' && currentFrame >= 12) visualState = 'leaning';
    else if (animState.sequence === 'kiss' && currentFrame >= 14) visualState = 'kissing';
    else if (animState.sequence === 'forehead_kiss' && currentFrame >= 17) visualState = 'forehead_kissing';
    else if (animState.sequence === 'ring_present' && currentFrame >= 20) visualState = 'presenting';
    else if (animState.sequence === 'step_forward_soft' && currentFrame >= 3) visualState = 'walking';
    
    drawPratik(x, y, visualState);
}

function drawJasminWithFrames(x, y, animState) {
    const frames = getFramesForSequence(animState.sequence);
    const currentFrame = frames[animState.frameIndex] || 0;
    
    let visualState = 'idle';
    if (animState.sequence === 'hand_accept' && currentFrame >= 6) visualState = 'accepting';
    else if (animState.sequence === 'embrace' && currentFrame >= 9) visualState = 'embracing';
    else if (animState.sequence === 'lean_in' && currentFrame >= 12) visualState = 'leaning';
    else if (animState.sequence === 'kiss' && currentFrame >= 14) visualState = 'kissing';
    else if (animState.sequence === 'forehead_receive' && currentFrame >= 17) visualState = 'forehead_receiving';
    else if (animState.sequence === 'ring_react' && currentFrame >= 20) visualState = 'reacting';
    else if (animState.sequence === 'step_forward_soft' && currentFrame >= 3) visualState = 'walking';
    
    drawJasmin(x, y, visualState);
}

function drawPratik(x, y, state) {
    const pixelSize = 3;
    const baseY = y;
    
    ctx.fillStyle = '#ffdbac';
    for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 10; col++) {
            if (row === 0 || row === 9 || col === 0 || col === 9) continue;
            ctx.fillRect(x + col * pixelSize - 15, baseY - 70 + row * pixelSize, pixelSize, pixelSize);
        }
    }
    
    ctx.fillStyle = '#2c1810';
    ctx.fillRect(x - 18, baseY - 70, 36, 8);
    ctx.fillRect(x - 15, baseY - 78, 30, 6);
    
    ctx.fillStyle = '#4169e1';
    ctx.fillRect(x - 12, baseY - 58, 8, 6);
    ctx.fillRect(x + 4, baseY - 58, 8, 6);
    ctx.fillRect(x - 4, baseY - 56, 8, 2);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - 10, baseY - 57, 3, 3);
    ctx.fillRect(x + 6, baseY - 57, 3, 3);
    
    ctx.fillStyle = '#000';
    if (state === 'kissing' || state === 'forehead_kissing') {
        ctx.fillRect(x - 8, baseY - 55, 6, 2);
        ctx.fillRect(x + 2, baseY - 55, 6, 2);
    } else {
        ctx.fillRect(x - 8, baseY - 55, 2, 2);
        ctx.fillRect(x + 6, baseY - 55, 2, 2);
    }
    
    if (state === 'kissing' || state === 'forehead_kissing' || state === 'leaning') {
        ctx.save();
        ctx.translate(x, baseY - 40);
        ctx.rotate(state === 'forehead_kissing' ? -0.15 : -0.1);
        ctx.translate(-x, -(baseY - 40));
    }
    
    ctx.fillStyle = '#5a7ba7';
    ctx.fillRect(x - 14, baseY - 40, 28, 40);
    ctx.fillRect(x - 12, baseY - 48, 24, 12);
    ctx.fillRect(x - 10, baseY - 56, 20, 8);
    
    ctx.fillStyle = '#4a6b8a';
    if (state === 'kissing' || state === 'forehead_kissing') {
        ctx.fillRect(x - 20, baseY - 30, 10, 20);
        ctx.fillRect(x + 10, baseY - 30, 10, 20);
    } else if (state === 'reaching' || state === 'presenting') {
        ctx.fillRect(x - 18, baseY - 30, 8, 24);
        ctx.fillRect(x + 10, baseY - 35, 8, 25);
    } else if (state === 'embracing') {
        ctx.fillRect(x - 22, baseY - 30, 12, 22);
        ctx.fillRect(x + 10, baseY - 30, 12, 22);
    } else if (state === 'leaning') {
        ctx.fillRect(x - 19, baseY - 30, 8, 24);
        ctx.fillRect(x + 11, baseY - 30, 8, 24);
    } else if (state === 'walking') {
        const armOffset = Math.sin(animationFrame * 0.3) * 4;
        ctx.fillRect(x - 18, baseY - 30 + armOffset, 8, 24);
        ctx.fillRect(x + 10, baseY - 30 - armOffset, 8, 24);
    } else {
        ctx.fillRect(x - 18, baseY - 30, 8, 24);
        ctx.fillRect(x + 10, baseY - 30, 8, 24);
    }
    
    ctx.fillStyle = '#ffdbac';
    ctx.fillRect(x - 20, baseY - 6, 6, 4);
    ctx.fillRect(x + 14, baseY - 6, 6, 4);
    
    ctx.fillStyle = '#00ced1';
    ctx.fillRect(x - 18, baseY - 10, 4, 3);
    
    ctx.fillStyle = '#2c3e50';
    if (state === 'walking') {
        const legOffset = Math.sin(animationFrame * 0.3 + Math.PI) * 6;
        ctx.fillRect(x - 10, baseY, 8, 28);
        ctx.fillRect(x + 2, baseY + legOffset, 8, 28);
    } else {
        ctx.fillRect(x - 10, baseY, 8, 28);
        ctx.fillRect(x + 2, baseY, 8, 28);
    }
    
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x - 12, baseY + 28, 12, 6);
    ctx.fillRect(x, baseY + 28, 12, 6);
    
    if (state === 'kissing' || state === 'forehead_kissing' || state === 'leaning') {
        ctx.restore();
    }
}

function drawJasmin(x, y, state) {
    const pixelSize = 3;
    const baseY = y;
    
    ctx.fillStyle = '#ffdbac';
    for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 10; col++) {
            if (row === 0 || row === 9 || col === 0 || col === 9) continue;
            ctx.fillRect(x + col * pixelSize - 15, baseY - 70 + row * pixelSize, pixelSize, pixelSize);
        }
    }
    
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(x - 18, baseY - 70, 36, 10);
    ctx.fillRect(x - 15, baseY - 78, 30, 8);
    ctx.fillRect(x - 12, baseY - 60, 6, 20);
    ctx.fillRect(x + 6, baseY - 60, 6, 20);
    
    ctx.fillStyle = '#000';
    if (state === 'kissing' || state === 'forehead_receiving') {
        ctx.fillRect(x - 8, baseY - 55, 6, 2);
        ctx.fillRect(x + 2, baseY - 55, 6, 2);
    } else {
        ctx.fillRect(x - 8, baseY - 55, 2, 2);
        ctx.fillRect(x + 6, baseY - 55, 2, 2);
    }
    
    if (state !== 'kissing' && state !== 'forehead_receiving') {
        ctx.fillStyle = '#ff69b4';
        ctx.fillRect(x - 4, baseY - 48, 8, 2);
    }
    
    if (state === 'reacting') {
        ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(x, baseY - 50, 12, 0, Math.PI * 2);
        ctx.fill();
    }
    
    if (state === 'kissing' || state === 'forehead_receiving' || state === 'leaning') {
        ctx.save();
        ctx.translate(x, baseY - 40);
        ctx.rotate(state === 'forehead_receiving' ? 0.15 : 0.1);
        ctx.translate(-x, -(baseY - 40));
    }
    
    ctx.fillStyle = '#ffb6c1';
    ctx.fillRect(x - 14, baseY - 40, 28, 44);
    ctx.fillRect(x - 18, baseY + 4, 36, 8);
    
    ctx.fillStyle = '#ff9ec4';
    if (state === 'kissing' || state === 'forehead_receiving') {
        ctx.fillRect(x - 20, baseY - 30, 10, 20);
        ctx.fillRect(x + 10, baseY - 30, 10, 20);
    } else if (state === 'accepting' || state === 'reacting') {
        ctx.fillRect(x - 18, baseY - 30, 8, 20);
        ctx.fillRect(x + 10, baseY - 32, 8, 22);
    } else if (state === 'embracing') {
        ctx.fillRect(x - 22, baseY - 30, 12, 22);
        ctx.fillRect(x + 10, baseY - 30, 12, 22);
    } else if (state === 'leaning') {
        ctx.fillRect(x - 19, baseY - 30, 8, 20);
        ctx.fillRect(x + 11, baseY - 30, 8, 20);
    } else if (state === 'walking') {
        const armOffset = Math.sin(animationFrame * 0.3) * 4;
        ctx.fillRect(x - 18, baseY - 30 + armOffset, 8, 20);
        ctx.fillRect(x + 10, baseY - 30 - armOffset, 8, 20);
    } else {
        ctx.fillRect(x - 18, baseY - 30, 8, 20);
        ctx.fillRect(x + 10, baseY - 30, 8, 20);
    }
    
    ctx.fillStyle = '#ffdbac';
    ctx.fillRect(x - 20, baseY - 10, 6, 4);
    ctx.fillRect(x + 14, baseY - 10, 6, 4);
    
    const wingOffset = Math.sin(animationFrame * 0.2) * 2;
    ctx.fillStyle = 'rgba(221, 160, 221, 0.6)';
    ctx.fillRect(x - 24, baseY - 35, 8, 16);
    ctx.fillRect(x - 28, baseY - 30, 4, 8);
    ctx.fillRect(x + 16, baseY - 35, 8, 16);
    ctx.fillRect(x + 24, baseY - 30, 4, 8);
    
    if (Math.floor(animationFrame / 10) % 3 === 0 && state !== 'kissing' && state !== 'forehead_receiving') {
        ctx.fillStyle = '#fff';
        ctx.fillRect(x - 6, baseY - 50, 2, 2);
        ctx.fillRect(x + 4, baseY - 50, 2, 2);
    }
    
    if (state === 'kissing' || state === 'forehead_receiving' || state === 'leaning') {
        ctx.restore();
    }
}

function drawConnection() {
    const midX = (pratikPos.x + jasminPos.x) / 2;
    const midY = (pratikPos.y + jasminPos.y) / 2 - 30;
    
    ctx.strokeStyle = 'rgba(255, 182, 193, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pratikPos.x + 10, pratikPos.y - 20);
    ctx.lineTo(jasminPos.x - 10, jasminPos.y - 20);
    ctx.stroke();
    
    drawPixelHeart(midX, midY, 6);
}

function drawPixelHeart(x, y, size) {
    ctx.fillStyle = '#ff1493';
    const pixelSize = size / 8;
    
    const heartPattern = [
        [0,1,1,0,0,1,1,0],
        [1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1],
        [0,1,1,1,1,1,1,0],
        [0,0,1,1,1,1,0,0],
        [0,0,0,1,1,0,0,0]
    ];
    
    for (let row = 0; row < heartPattern.length; row++) {
        for (let col = 0; col < heartPattern[row].length; col++) {
            if (heartPattern[row][col] === 1) {
                ctx.fillRect(
                    x + col * pixelSize - size/2,
                    y + row * pixelSize - size/2,
                    pixelSize,
                    pixelSize
                );
            }
        }
    }
}

function drawStartupField() {
    ctx.fillStyle = '#90ee90';
    ctx.fillRect(0, canvas.height - 100, canvas.width, 100);
    ctx.strokeStyle = '#7ccd7c';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, canvas.height - 100);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let i = canvas.height - 100; i < canvas.height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height - 100);
    gradient.addColorStop(0, '#e0f7fa');
    gradient.addColorStop(1, '#b2ebf2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height - 100);
    drawFloatingIcon(100, 100, '[]');
    drawFloatingIcon(600, 150, '{}');
    drawFloatingIcon(300, 80, '<>');
}

function drawLogicBridge() {
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(0, 0, canvas.width, canvas.height - 120);
    const bridgeY = canvas.height - 120;
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(0, bridgeY, canvas.width, 20);
    ctx.fillStyle = '#00ff00';
    ctx.font = '16px monospace';
    for (let i = 0; i < canvas.width; i += 30) {
        const bit = Math.random() > 0.5 ? '1' : '0';
        ctx.fillText(bit, i, bridgeY + 15);
    }
    for (let i = 100; i < canvas.width; i += 200) {
        drawLantern(i, bridgeY - 30);
    }
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(0, canvas.height - 100, canvas.width, 100);
}

function drawFairyTown() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#ffb6c1');
    gradient.addColorStop(0.5, '#ff69b4');
    gradient.addColorStop(1, '#ff1493');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawPixelCastle(100, 200, 'fairy');
    drawPixelCastle(600, 180, 'fairy');
    ctx.fillStyle = '#90ee90';
    ctx.fillRect(0, canvas.height - 80, canvas.width, 80);
    for (let i = 50; i < canvas.width; i += 100) {
        drawFairyLight(i, 150);
    }
}

function drawCastleOfMirrors() {
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, 0, canvas.width, canvas.height - 100);
    drawPixelCastle(200, 150, 'crystal');
    drawPixelCastle(500, 150, 'crystal');
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(0, canvas.height - 100, canvas.width, 100);
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.strokeStyle = '#a0a0a0';
        ctx.beginPath();
        ctx.moveTo(i, canvas.height - 100);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
}

function drawPolymathSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawKnowledgePlatform(150, 200, 'music');
    drawKnowledgePlatform(400, 150, 'art');
    drawKnowledgePlatform(650, 180, 'science');
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * (canvas.height - 100);
        ctx.fillRect(x, y, 2, 2);
    }
}

function drawSharedHorizon() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#ff6b9d');
    gradient.addColorStop(0.3, '#ffb6c1');
    gradient.addColorStop(0.6, '#ffd700');
    gradient.addColorStop(1, '#90ee90');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawPixelCastle(350, 100, 'sky');
    for (let i = 0; i < canvas.width; i += 10) {
        for (let j = canvas.height - 50; j < canvas.height; j += 10) {
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.3})`;
            ctx.fillRect(i, j, 8, 8);
        }
    }
}

function drawFloatingIcon(x, y, symbol) {
    const offset = Math.sin(animationFrame * 0.1 + x) * 5;
    ctx.fillStyle = '#4169e1';
    ctx.font = '20px monospace';
    ctx.fillText(symbol, x, y + offset);
}

function drawLantern(x, y) {
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(x - 5, y, 10, 20);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - 3, y + 2, 6, 16);
    ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(x, y + 10, 15, 0, Math.PI * 2);
    ctx.fill();
}

function drawPixelCastle(x, y, type) {
    const height = type === 'crystal' ? 200 : type === 'sky' ? 180 : 150;
    ctx.fillStyle = type === 'crystal' ? '#e0e0e0' : type === 'sky' ? '#fff' : '#d3d3d3';
    ctx.fillRect(x, y, 60, height);
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(x + 15, y + 40, 12, 16);
    ctx.fillRect(x + 33, y + 40, 12, 16);
    ctx.fillRect(x + 15, y + 80, 12, 16);
    ctx.fillRect(x + 33, y + 80, 12, 16);
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(x - 5, y, 70, 20);
    ctx.fillStyle = '#ff69b4';
    const flagOffset = Math.sin(animationFrame * 0.05) * 3;
    ctx.fillRect(x + 60, y + 5, 15, 10);
    ctx.beginPath();
    ctx.moveTo(x + 60, y + 5);
    ctx.lineTo(x + 60, y + 15);
    ctx.stroke();
}

function drawFairyLight(x, y) {
    const glow = Math.sin(animationFrame * 0.2 + x) * 0.5 + 0.5;
    ctx.fillStyle = `rgba(255, 182, 193, ${glow})`;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - 1, y - 1, 2, 2);
}

function drawKnowledgePlatform(x, y, type) {
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(x - 30, y, 60, 8);
    ctx.fillStyle = '#fff';
    ctx.font = '24px monospace';
    if (type === 'music') ctx.fillText('♪', x - 8, y + 20);
    else if (type === 'art') ctx.fillText('◊', x - 8, y + 20);
    else if (type === 'science') ctx.fillText('⚛', x - 8, y + 20);
}

function drawInteractiveElement(element) {
    if (element.type === 'terminal') {
        ctx.fillStyle = element.activated ? '#00ff00' : '#4a4a4a';
        ctx.fillRect(element.x - 15, element.y - 10, 30, 20);
        ctx.fillStyle = '#000';
        ctx.fillRect(element.x - 12, element.y - 7, 24, 14);
        ctx.fillStyle = element.activated ? '#00ff00' : '#333';
        ctx.font = '10px monospace';
        ctx.fillText('>_', element.x - 8, element.y + 3);
    } else if (element.type === 'switch') {
        ctx.fillStyle = element.activated ? '#00ff00' : '#666';
        ctx.fillRect(element.x - 10, element.y - 15, 20, 30);
        ctx.fillStyle = '#000';
        ctx.fillRect(element.x - 8, element.y - 13, 16, 10);
    } else if (element.type === 'crystal') {
        const colors = { blue: '#4169e1', pink: '#ff69b4', gold: '#ffd700' };
        ctx.fillStyle = element.activated ? colors[element.color] : '#666';
        ctx.fillRect(element.x - 8, element.y - 20, 16, 24);
        if (element.activated) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.beginPath();
            ctx.arc(element.x, element.y - 10, 12, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function drawOverlayText(text) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, 40);
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, canvas.width / 2, 25);
    ctx.textAlign = 'left';
}

function drawFairy(fairy) {
    const baseY = fairy.y;
    
    const colors = {
        blue: '#4169e1',
        pink: '#ff69b4',
        gold: '#ffd700',
        green: '#90ee90',
        purple: '#9370db'
    };
    
    ctx.fillStyle = colors[fairy.color] || '#fff';
    ctx.fillRect(fairy.x - 4, baseY - 4, 8, 8);
    
    ctx.fillStyle = `rgba(255, 255, 255, 0.6)`;
    ctx.fillRect(fairy.x - 8, baseY - 2, 4, 6);
    ctx.fillRect(fairy.x + 4, baseY - 2, 4, 6);
    
    ctx.fillStyle = '#000';
    ctx.fillRect(fairy.x - 2, baseY - 2, 1, 1);
    ctx.fillRect(fairy.x + 1, baseY - 2, 1, 1);
    
    if (fairy.animation === 'blessing_spin') {
        ctx.fillStyle = `rgba(255, 255, 255, 0.3)`;
        ctx.beginPath();
        ctx.arc(fairy.x, baseY, 12, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawRing(x, y) {
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(x - 3, y - 3, 6, 6);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - 2, y - 2, 4, 4);
    
    if (Math.floor(animationFrame / 5) % 2 === 0) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(x, y - 4, 1, 1);
        ctx.fillRect(x, y + 3, 1, 1);
        ctx.fillRect(x - 4, y, 1, 1);
        ctx.fillRect(x + 3, y, 1, 1);
    }
}

function drawParticle(particle) {
    if (particle.type === 'heart') {
        ctx.save();
        ctx.translate(particle.x, particle.y);
        if (particle.rotation) ctx.rotate(particle.rotation);
        drawPixelHeart(0, 0, particle.size);
        ctx.restore();
    } else if (particle.type === 'glow') {
        const alpha = particle.color ? 
            (particle.pulse ? 0.5 + Math.sin(particle.pulse) * 0.3 : 0.7) :
            (particle.life / 40);
        ctx.fillStyle = particle.color || `rgba(255, 182, 193, ${alpha})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
    } else if (particle.type === 'sparkle') {
        const twinkle = particle.twinkle ? Math.sin(particle.twinkle) * 0.5 + 0.5 : 1;
        ctx.fillStyle = `rgba(255, 215, 0, ${twinkle})`;
        ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
        ctx.fillStyle = '#fff';
        ctx.fillRect(particle.x + 1, particle.y, 1, 1);
    } else if (particle.type === 'star') {
        ctx.save();
        ctx.translate(particle.x, particle.y);
        if (particle.rotation) ctx.rotate(particle.rotation);
        const twinkle = particle.twinkle ? Math.sin(particle.twinkle) * 0.5 + 0.5 : 1;
        ctx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
        // Draw 4-pointed star
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const radius = i % 2 === 0 ? particle.size : particle.size * 0.5;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    } else if (particle.type === 'petal') {
        ctx.save();
        ctx.translate(particle.x, particle.y);
        if (particle.rotation) ctx.rotate(particle.rotation);
        ctx.fillStyle = particle.color || '#ffb6c1';
        // Draw simple petal shape
        ctx.beginPath();
        ctx.ellipse(0, 0, particle.size, particle.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    } else if (particle.type === 'dust') {
        const alpha = particle.pulse ? 0.3 + Math.sin(particle.pulse) * 0.2 : 0.5;
        ctx.fillStyle = particle.color || `rgba(255, 255, 255, ${alpha})`;
        ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
}

function drawCursorIndicator() {
    if (kissActive || endingActive) return;
    
    const indicators = {
        [CURSOR_STATES.MOVE]: { symbol: '👣', color: '#4169e1' },
        [CURSOR_STATES.CONNECT]: { symbol: '✨', color: '#ffb6c1' },
        [CURSOR_STATES.OBSERVE]: { symbol: '👁', color: '#ffd700' },
        [CURSOR_STATES.KISS]: { symbol: '💕', color: '#ff1493' }
    };
    
    const indicator = indicators[currentCursor];
    if (indicator) {
        ctx.fillStyle = indicator.color;
        ctx.font = '20px Arial';
        ctx.fillText(indicator.symbol, mousePos.x + 10, mousePos.y - 10);
        
        if (currentCursor === CURSOR_STATES.KISS) {
            const pulse = Math.sin(animationFrame * 0.3) * 0.3 + 0.7;
            ctx.globalAlpha = pulse;
            ctx.fillText('💕', mousePos.x + 10, mousePos.y - 10);
            ctx.globalAlpha = 1;
        }
    }
}

function drawStoryText(text) {
    if (!text) return;
    
    const lines = text.split('\n');
    const lineHeight = 25;
    const boxHeight = 80 + (lines.length - 1) * lineHeight;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, canvas.height - boxHeight, canvas.width, boxHeight);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 18px monospace';
    ctx.textAlign = 'center';
    
    lines.forEach((line, i) => {
        ctx.fillText(line, canvas.width / 2, canvas.height - boxHeight + 40 + i * lineHeight);
    });
    
    ctx.textAlign = 'left';
}

function createHearts() {
    setInterval(() => {
        if (document.getElementById('gameScreen').style.display !== 'none') {
            createFloatingHeart();
        }
    }, 3000);
}

function createFloatingHeart() {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.textContent = '💕';
    heart.style.left = Math.random() * 100 + '%';
    heart.style.animationDelay = Math.random() * 2 + 's';
    heart.style.fontSize = (Math.random() * 15 + 15) + 'px';
    document.getElementById('heartContainer').appendChild(heart);
    setTimeout(() => {
        heart.remove();
    }, 3000);
}

// Handle window resize
function handleResize() {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    
    // Get computed style to get actual display size
    const rect = canvas.getBoundingClientRect();
    const displayWidth = rect.width;
    const displayHeight = rect.height;
    
    // Internal canvas size stays 800x500 for consistent rendering
    // The browser will scale it automatically via CSS
}

// Handle touch events for mobile
function handleTouch(e) {
    e.preventDefault();
    if (endingActive || kissActive) return;
    
    const touch = e.touches[0];
    if (!touch) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    mousePos.x = (touch.clientX - rect.left) * scaleX;
    mousePos.y = (touch.clientY - rect.top) * scaleY;
    lastMouseMoveTime = Date.now();
    updateCursor();
}

function handleTouchEnd(e) {
    e.preventDefault();
    if (endingActive || kissActive) return;
    
    const touch = e.changedTouches[0];
    if (!touch) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const clickX = (touch.clientX - rect.left) * scaleX;
    const clickY = (touch.clientY - rect.top) * scaleY;
    
    if (currentCursor === CURSOR_STATES.KISS) {
        if (secretEndingUnlocked) {
            playSecretEnding();
        } else {
            playEnding('kiss');
        }
    } else if (currentCursor === CURSOR_STATES.MOVE || currentCursor === CURSOR_STATES.CONNECT) {
        const distToPratik = Math.abs(clickX - pratikPos.x) + Math.abs(clickY - pratikPos.y);
        const distToJasmin = Math.abs(clickX - jasminPos.x) + Math.abs(clickY - jasminPos.y);
        
        if (distToPratik < distToJasmin) {
            pratikTarget.x = Math.max(50, Math.min(canvas.width - 50, clickX));
            pratikTarget.y = Math.max(300, Math.min(canvas.height - 50, clickY));
        } else {
            jasminTarget.x = Math.max(50, Math.min(canvas.width - 50, clickX));
            jasminTarget.y = Math.max(300, Math.min(canvas.height - 50, clickY));
        }
    }
}

function animate() {
    animationFrame++;
    const gameScreen = document.getElementById('gameScreen');
    if (gameScreen && gameScreen.style.display !== 'none' && currentLevel < levels.length) {
        drawScene();
        updateCursor();
    }
    requestAnimationFrame(animate);
}

function showEnding() {
    document.getElementById('gameScreen').style.display = 'none';
    document.getElementById('endingScreen').style.display = 'block';
    const endingText = document.getElementById('endingText');
    endingText.innerHTML = "This is just the beginning of our story, Jasmin. Every day with you is a new adventure, a new chapter in our pixelated love story. Where logic meets magic, we create something beautiful together. Thank you for being the most amazing person in my life. I love you! 💕";
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            createFloatingHeart();
        }, i * 100);
    }
}
