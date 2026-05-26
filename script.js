        // Game variables
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const startScreen = document.getElementById('startScreen');
        const gameOverScreen = document.getElementById('gameOverScreen');
        const modeSelectScreen = document.getElementById('modeSelectScreen');
        const shopScreen = document.getElementById('shopScreen');
        const loadingScreen = document.getElementById('loadingScreen');
        const scoreElement = document.getElementById('score');
        const energyElement = document.getElementById('energy');
        const healthElement = document.getElementById('health'); // NEW: Health UI element
        const playerHealthBarFill = document.getElementById('playerHealthBarFill');
        const shopEnergyElement = document.getElementById('shopEnergy');
        const waveProgressElement = document.getElementById('waveProgress');
        const comboCounterElement = document.getElementById('comboCounter');
        const finalScoreElement = document.getElementById('finalScore');
        const waveReachedElement = document.getElementById('waveReached');
        const achievementsEarnedElement = document.getElementById('achievementsEarned');
        const startButton = document.getElementById('startButton');
        const restartButton = document.getElementById('restartButton');
        const modeSelectButton = document.getElementById('modeSelectButton');
        const classicModeButton = document.getElementById('classicMode');
        const survivalModeButton = document.getElementById('survivalMode');
        const bossRushModeButton = document.getElementById('bossRushMode'); // NEW: Boss Rush Button
        const continueButton = document.getElementById('continueButton');
        // REMOVED: soundToggle variable
        const bossHealthElement = document.getElementById('bossHealth');
        const bossHealthBar = document.getElementById('bossHealthBar');
        const bossHealthBarFill = document.getElementById('bossHealthBarFill');
        const bossWarning = document.getElementById('bossWarning');
        const waveNotification = document.getElementById('waveNotification');
        const specialEventElement = document.getElementById('specialEvent');
        const playerShieldElement = document.getElementById('playerShield');
        const achievementPopup = document.getElementById('achievementPopup');

        // NEW: Power Level UI elements
        const powerLevelElement = document.getElementById('powerLevel');
        const powerBarFill = document.getElementById('powerBarFill');

        // Weapon Toggle
        const weaponToggleButton = document.getElementById('weaponToggle');
        const weaponModeText = document.getElementById('weaponModeText');

        // Ability buttons
        const empBlastButton = document.getElementById('empBlast');
        const megaMissileButton = document.getElementById('megaMissile');
        const timeSlowButton = document.getElementById('timeSlow');

        // Upgrade buttons
        const upgradeWeaponButton = document.getElementById('upgradeWeapon');
        const upgradeFireRateButton = document.getElementById('upgradeFireRate');
        const upgradeShieldButton = document.getElementById('upgradeShield');
        const upgradeSpeedButton = document.getElementById('upgradeSpeed');
        const upgradeCooldownButton = document.getElementById('upgradeCooldown');

        // Game state
        let gameRunning = false;
        let score = 0;
        let energy = 0;
        let wave = 1;
        let maxWaves = 10; // Default for classic mode
        let enemiesInWave = 5;
        let enemiesSpawned = 0;
        let enemiesAlive = 0;
        let waveComplete = false;
        let difficulty = 1;
        let enemySpawnTimer = 0;
        let enemySpawnInterval = 60; // frames between spawns
        let animationId;
        let soundEnabled = true; // Sound is always enabled
        let audioContext;
        let assetsLoaded = false;
        let bossActive = false;
        let bossDefeated = false;
        let bossWarningShown = false;
        let gameMode = 'classic'; // 'classic' or 'survival'

        // Player upgrades
        let playerUpgrades = {
            weaponPower: 1,
            fireRate: 1,
            shieldCapacity: 1,
            shipSpeed: 1,
            abilityCooldown: 1
        };

        // Player state
        let playerHealth = 100;
        let playerMaxHealth = 100;
        let playerShield = 0;
        let playerMaxShield = 0;
        let framesSinceLastDamage = 0; // NEW: For passive shield regen
        let doubleDamageActive = false;
        let doubleDamageTimer = 0;
        let magnetActive = false;
        let magnetTimer = 0;

        // NEW: Power Level System
        let playerPower = 0;
        let maxPlayerPower = 15;
        let powerDecreaseOnHit = 2; // Amount of power lost when hit
        let weaponMode = 'spread'; // 'spread' or 'focused'

        // Abilities
        let abilities = {
            empBlast: { cooldown: 0, maxCooldown: 300, active: false },
            megaMissile: { cooldown: 0, maxCooldown: 450, active: false },
            timeSlow: { cooldown: 0, maxCooldown: 600, active: false, timer: 0 }
        };

        // Combo system
        let comboCounter = 0;
        let comboMultiplier = 1;
        let lastHitTime = 0;
        let comboTimeout = 180; // frames before combo resets

        // Achievements
        let achievements = {
            perfectWave: 0,
            speedDestroyer: 0,
            bossSlayer: 0
        };
        let waveStartTime = 0;
        let bossesDefeated = 0;

        // Special events
        let specialEventActive = false;
        let specialEventType = '';
        let specialEventTimer = 0;

        // Background state
        let backgroundState = 0; // 0: Space, 1: Nebula, 2: Asteroid Field, 3: Alien Planet

        // Touch control variables for full screen movement
        let isTouching = false;
        let touchPositionX = null;
        let touchPositionY = null;
        let lastPlayerX = null;
        let lastPlayerY = null;

        // Auto-fire variables
        let autoFireTimer = 0;
        let autoFireInterval = 15; // frames between auto-shots

        // Initialize audio context
        function initAudio() {
            if (!audioContext) {
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
        }

        // Load game assets
        function loadAssets() {
            return new Promise((resolve) => {
                let loadedCount = 0;
                const totalAssets = 12; // For multiple enemy and boss models

                // Load player spaceship image
                const spaceshipImage = new Image();
                spaceshipImage.src = 'https://i.postimg.cc/dtwmKm5x/Nice-Png-spaceship-sprite-png-7857573.png';

                spaceshipImage.onload = () => {
                    loadedCount++;
                    if (loadedCount === totalAssets) {
                        assetsLoaded = true;
                        resolve();
                    }
                };

                // Load enemy spaceship images
                window.enemyImages = [];
                const enemyUrls = [
                    'https://i.postimg.cc/BtPZrmn2/enemy1.png',
                    'https://i.postimg.cc/3dg8RWp5/enemy2.png',
                    'https://i.postimg.cc/3dg8RWGs/enemy3.png',
                    'https://i.postimg.cc/crQxH63F/enemy4.png',
                    'https://i.postimg.cc/dLMQwGh4/enemy5.png',
                    'https://i.postimg.cc/MvkZq1nh/enemy6.png',
                    'https://i.postimg.cc/8j8kNL7d/enemy7.png'
                ];

                enemyUrls.forEach((url, index) => {
                    const img = new Image();
                    img.src = url;
                    img.onload = () => {
                        loadedCount++;
                        if (loadedCount === totalAssets) {
                            assetsLoaded = true;
                            resolve();
                        }
                    };
                    window.enemyImages.push(img);
                });

                // Load boss spaceship images
                window.bossImages = [];
                const bossUrls = [
                    'https://i.postimg.cc/4mC4spY0/boss1.png',
                    'https://i.postimg.cc/QVKN2fdT/boss2.png',
                    'https://i.postimg.cc/fJ4WDYV3/boss3.png',
                    'https://i.postimg.cc/xcrjnLXJ/boss4.png'
                ];

                bossUrls.forEach((url, index) => {
                    const img = new Image();
                    img.src = url;
                    img.onload = () => {
                        loadedCount++;
                        if (loadedCount === totalAssets) {
                            assetsLoaded = true;
                            resolve();
                        }
                    };
                    window.bossImages.push(img);
                });

                // Load main boss image
                window.mainBossImage = new Image();
                window.mainBossImage.src = 'https://i.postimg.cc/Lhg4cx6c/mainboss.png';

                window.mainBossImage.onload = () => {
                    loadedCount++;
                    if (loadedCount === totalAssets) {
                        assetsLoaded = true;
                        resolve();
                    }
                };

                // Store the player image
                window.spaceshipImage = spaceshipImage;
            });
        }

        // Enhanced sound system with more effects
        class SoundSystem {
            constructor() {
                this.context = null;
                this.moveSoundTimeout = null;
                this.backgroundMusic = null;
            }

            init() {
                if (!this.context) {
                    this.context = new (window.AudioContext || window.webkitAudioContext)();
                }
            }

            // Laser shooting sound - high frequency pulse
            playLaserShoot() {
                if (!soundEnabled) return;
                this.init();

                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();
                const filter = this.context.createBiquadFilter();

                oscillator.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(this.context.destination);

                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(800, this.context.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, this.context.currentTime + 0.1);

                filter.type = 'highpass';
                filter.frequency.value = 1000;

                gainNode.gain.setValueAtTime(0.3, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);

                oscillator.start(this.context.currentTime);
                oscillator.stop(this.context.currentTime + 0.1);
            }

            // Explosion sound - noise burst with low frequency
            playExplosion() {
                if (!soundEnabled) return;
                this.init();

                const bufferSize = this.context.sampleRate * 0.2;
                const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
                const output = buffer.getChannelData(0);

                for (let i = 0; i < bufferSize; i++) {
                    output[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
                }

                const noise = this.context.createBufferSource();
                const filter = this.context.createBiquadFilter();
                const gainNode = this.context.createGain();

                noise.buffer = buffer;
                noise.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(this.context.destination);

                filter.type = 'lowpass';
                filter.frequency.value = 400;
                filter.Q.value = 10;

                gainNode.gain.setValueAtTime(0.5, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.2);

                noise.start(this.context.currentTime);

                // Add low frequency boom
                const boom = this.context.createOscillator();
                const boomGain = this.context.createGain();

                boom.connect(boomGain);
                boomGain.connect(this.context.destination);

                boom.type = 'sine';
                boom.frequency.value = 60;

                boomGain.gain.setValueAtTime(0.4, this.context.currentTime);
                boomGain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.3);

                boom.start(this.context.currentTime);
                boom.stop(this.context.currentTime + 0.3);
            }

            // Game over sound - descending tones
            playGameOver() {
                if (!soundEnabled) return;
                this.init();

                const frequencies = [523, 392, 262, 131]; // C5, G4, C4, C3

                frequencies.forEach((freq, index) => {
                    const oscillator = this.context.createOscillator();
                    const gainNode = this.context.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(this.context.destination);

                    oscillator.type = 'sawtooth';
                    oscillator.frequency.value = freq;

                    const startTime = this.context.currentTime + index * 0.15;
                    gainNode.gain.setValueAtTime(0.3, startTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);

                    oscillator.start(startTime);
                    oscillator.stop(startTime + 0.5);
                });
            }

            // Button click sound - soft click
            playButtonClick() {
                if (!soundEnabled) return;
                this.init();

                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.context.destination);

                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(600, this.context.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, this.context.currentTime + 0.05);

                gainNode.gain.setValueAtTime(0.2, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.05);

                oscillator.start(this.context.currentTime);
                oscillator.stop(this.context.currentTime + 0.05);
            }

            // Power up sound - ascending arpeggio
            playPowerUp() {
                if (!soundEnabled) return;
                this.init();

                const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6

                notes.forEach((freq, index) => {
                    const oscillator = this.context.createOscillator();
                    const gainNode = this.context.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(this.context.destination);

                    oscillator.type = 'triangle';
                    oscillator.frequency.value = freq;

                    const startTime = this.context.currentTime + index * 0.1;
                    gainNode.gain.setValueAtTime(0.2, startTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

                    oscillator.start(startTime);
                    oscillator.stop(startTime + 0.3);
                });
            }

            // Background music loop - simple ambient space music
            playBackgroundMusic() {
                if (!soundEnabled || this.backgroundMusic) return;
                this.init();

                const playNote = (frequency, startTime, duration) => {
                    const oscillator = this.context.createOscillator();
                    const gainNode = this.context.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(this.context.destination);

                    oscillator.type = 'sine';
                    oscillator.frequency.value = frequency;

                    gainNode.gain.setValueAtTime(0, startTime);
                    gainNode.gain.linearRampToValueAtTime(0.05, startTime + 0.1);
                    gainNode.gain.linearRampToValueAtTime(0.05, startTime + duration - 0.1);
                    gainNode.gain.linearRampToValueAtTime(0, startTime + duration);

                    oscillator.start(startTime);
                    oscillator.stop(startTime + duration);
                };

                const melody = [
                    { freq: 130.81, duration: 2 }, // C3
                    { freq: 146.83, duration: 2 }, // D3
                    { freq: 164.81, duration: 2 }, // E3
                    { freq: 130.81, duration: 2 }, // C3
                    { freq: 196.00, duration: 2 }, // G3
                    { freq: 164.81, duration: 2 }, // E3
                    { freq: 146.83, duration: 2 }, // D3
                    { freq: 130.81, duration: 2 }, // C3
                ];

                const loopMusic = () => {
                    if (!soundEnabled || !gameRunning) {
                        this.backgroundMusic = null;
                        return;
                    }

                    let currentTime = this.context.currentTime;
                    melody.forEach(note => {
                        playNote(note.freq, currentTime, note.duration);
                        currentTime += note.duration;
                    });

                    this.backgroundMusic = setTimeout(loopMusic, currentTime * 1000 - this.context.currentTime * 1000);
                };

                loopMusic();
            }

            stopBackgroundMusic() {
                if (this.backgroundMusic) {
                    clearTimeout(this.backgroundMusic);
                    this.backgroundMusic = null;
                }
            }

            // Enemy hit sound - short impact
            playEnemyHit() {
                if (!soundEnabled) return;
                this.init();

                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();
                const filter = this.context.createBiquadFilter();

                oscillator.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(this.context.destination);

                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(200, this.context.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(50, this.context.currentTime + 0.1);

                filter.type = 'bandpass';
                filter.frequency.value = 300;
                filter.Q.value = 5;

                gainNode.gain.setValueAtTime(0.3, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);

                oscillator.start(this.context.currentTime);
                oscillator.stop(this.context.currentTime + 0.1);
            }

            // Score increase sound - positive chime
            playScoreIncrease() {
                if (!soundEnabled) return;
                this.init();

                const oscillator1 = this.context.createOscillator();
                const oscillator2 = this.context.createOscillator();
                const gainNode = this.context.createGain();

                oscillator1.connect(gainNode);
                oscillator2.connect(gainNode);
                gainNode.connect(this.context.destination);

                oscillator1.type = 'sine';
                oscillator1.frequency.value = 523; // C5

                oscillator2.type = 'sine';
                oscillator2.frequency.value = 659; // E5

                gainNode.gain.setValueAtTime(0.2, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.2);

                oscillator1.start(this.context.currentTime);
                oscillator2.start(this.context.currentTime);
                oscillator1.stop(this.context.currentTime + 0.2);
                oscillator2.stop(this.context.currentTime + 0.2);
            }

            // Left movement sound - thruster effect
            playMoveLeft() {
                if (!soundEnabled) return;
                this.init();

                // Clear any existing move sound
                if (this.moveSoundTimeout) {
                    clearTimeout(this.moveSoundTimeout);
                }

                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();
                const filter = this.context.createBiquadFilter();

                oscillator.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(this.context.destination);

                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(150, this.context.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, this.context.currentTime + 0.1);

                filter.type = 'lowpass';
                filter.frequency.value = 200;
                filter.Q.value = 2;

                gainNode.gain.setValueAtTime(0.15, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);

                oscillator.start(this.context.currentTime);
                oscillator.stop(this.context.currentTime + 0.1);

                // Create a subtle whoosh effect
                const noise = this.context.createBufferSource();
                const noiseBuffer = this.context.createBuffer(1, this.context.sampleRate * 0.1, this.context.sampleRate);
                const noiseData = noiseBuffer.getChannelData(0);

                for (let i = 0; i < noiseData.length; i++) {
                    noiseData[i] = (Math.random() - 0.5) * 0.1;
                }

                noise.buffer = noiseBuffer;
                const noiseGain = this.context.createGain();
                noise.connect(noiseGain);
                noiseGain.connect(this.context.destination);

                noiseGain.gain.setValueAtTime(0.05, this.context.currentTime);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.1);

                noise.start(this.context.currentTime);
            }

            // Right movement sound - thruster effect (slightly different pitch)
            playMoveRight() {
                if (!soundEnabled) return;
                this.init();

                // Clear any existing move sound
                if (this.moveSoundTimeout) {
                    clearTimeout(this.moveSoundTimeout);
                }

                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();
                const filter = this.context.createBiquadFilter();

                oscillator.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(this.context.destination);

                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(180, this.context.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(120, this.context.currentTime + 0.1);

                filter.type = 'lowpass';
                filter.frequency.value = 250;
                filter.Q.value = 2;

                gainNode.gain.setValueAtTime(0.15, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);

                oscillator.start(this.context.currentTime);
                oscillator.stop(this.context.currentTime + 0.1);

                // Create a subtle whoosh effect
                const noise = this.context.createBufferSource();
                const noiseBuffer = this.context.createBuffer(1, this.context.sampleRate * 0.1, this.context.sampleRate);
                const noiseData = noiseBuffer.getChannelData(0);

                for (let i = 0; i < noiseData.length; i++) {
                    noiseData[i] = (Math.random() - 0.5) * 0.1;
                }

                noise.buffer = noiseBuffer;
                const noiseGain = this.context.createGain();
                noise.connect(noiseGain);
                noiseGain.connect(this.context.destination);

                noiseGain.gain.setValueAtTime(0.05, this.context.currentTime);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.1);

                noise.start(this.context.currentTime);
            }

            // Hover sound for buttons
            playButtonHover() {
                if (!soundEnabled) return;
                this.init();

                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.context.destination);

                oscillator.type = 'sine';
                oscillator.frequency.value = 800;

                gainNode.gain.setValueAtTime(0.05, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.03);

                oscillator.start(this.context.currentTime);
                oscillator.stop(this.context.currentTime + 0.03);
            }

            // Boss warning sound
            playBossWarning() {
                if (!soundEnabled) return;
                this.init();

                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.context.destination);

                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(100, this.context.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(50, this.context.currentTime + 0.5);

                gainNode.gain.setValueAtTime(0.4, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.5);

                oscillator.start(this.context.currentTime);
                oscillator.stop(this.context.currentTime + 0.5);
            }

            // Boss defeated sound
            playBossDefeated() {
                if (!soundEnabled) return;
                this.init();

                const notes = [262, 330, 392, 523, 659, 784]; // C4, E4, G4, C5, E5, G5

                notes.forEach((freq, index) => {
                    const oscillator = this.context.createOscillator();
                    const gainNode = this.context.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(this.context.destination);

                    oscillator.type = 'sine';
                    oscillator.frequency.value = freq;

                    const startTime = this.context.currentTime + index * 0.1;
                    gainNode.gain.setValueAtTime(0.3, startTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);

                    oscillator.start(startTime);
                    oscillator.stop(startTime + 0.5);
                });
            }

            // Wave complete sound
            playWaveComplete() {
                if (!soundEnabled) return;
                this.init();

                const notes = [392, 523, 659, 784]; // G4, C5, E5, G5

                notes.forEach((freq, index) => {
                    const oscillator = this.context.createOscillator();
                    const gainNode = this.context.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(this.context.destination);

                    oscillator.type = 'triangle';
                    oscillator.frequency.value = freq;

                    const startTime = this.context.currentTime + index * 0.15;
                    gainNode.gain.setValueAtTime(0.2, startTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);

                    oscillator.start(startTime);
                    oscillator.stop(startTime + 0.4);
                });
            }

            // Ability sound
            playAbilitySound() {
                if (!soundEnabled) return;
                this.init();

                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.context.destination);

                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(300, this.context.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, this.context.currentTime + 0.3);

                gainNode.gain.setValueAtTime(0.3, this.context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.3);

                oscillator.start(this.context.currentTime);
                oscillator.stop(this.context.currentTime + 0.3);
            }
        }

        const soundSystem = new SoundSystem();

        // Set canvas size
        function resizeCanvas() {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Player spaceship
        const player = {
            x: canvas.width / 2 - 40,
            y: canvas.height - 120,
            width: 80,
            height: 80,
            speed: 7,
            movingLeft: false,
            movingRight: false,
            color: '#00ffff'
        };

        // Arrays for game objects
        let lasers = [];
        let enemies = [];
        let boss = null;
        let stars = [];
        let particles = [];
        let enemyLasers = [];
        let powerUps = [];
        let asteroids = [];
        let megaMissiles = [];
        let damageTexts = []; // NEW: Damage text array

        // Initialize stars for background (Parallax)
        function initStars() {
            stars = [];
            for (let i = 0; i < 150; i++) {
                const depth = Math.random(); // 0 to 1
                stars.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: depth * 2 + 1, // Larger stars are closer
                    speed: depth * 2 + 0.5, // Closer stars move faster
                    alpha: depth * 0.5 + 0.3, // Closer stars are brighter
                    depth: depth
                });
            }
        }

        // Damage Text Class
        class DamageText {
            constructor(x, y, damage, color) {
                this.x = x;
                this.y = y;
                this.damage = Math.round(damage);
                this.color = color;
                this.life = 1.0;
                this.velocityY = -2;
                this.velocityX = (Math.random() - 0.5) * 2;
                this.size = 20 + Math.min(20, this.damage / 2);
            }

            update() {
                this.x += this.velocityX;
                this.y += this.velocityY;
                this.life -= 0.02;
                this.velocityY *= 0.95; // Slow down ascent
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = Math.max(0, this.life);
                ctx.fillStyle = this.color;
                ctx.strokeStyle = 'black';
                ctx.lineWidth = 2;
                ctx.font = `bold ${this.size}px Arial`;
                ctx.textAlign = 'center';
                ctx.shadowBlur = 5;
                ctx.shadowColor = this.color;
                ctx.strokeText(this.damage, this.x, this.y);
                ctx.fillText(this.damage, this.x, this.y);
                ctx.restore();
            }
        }

        // Laser class
        class Laser {
            constructor(x, y, isEnemy = false) {
                this.x = x;
                this.y = y;
                this.width = 4;
                this.height = 20;
                this.speed = isEnemy ? 5 : 10;
                this.color = this.getLaserColor();
                this.isEnemy = isEnemy;
                this.damage = playerUpgrades.weaponPower;
            }

            // NEW: Get laser color based on player power level
            getLaserColor() {
                if (this.isEnemy) return '#ff0000';

                // Color progression based on power level
                if (playerPower <= 2) return '#00ffff'; // Blue
                if (playerPower <= 5) return '#00ff00'; // Green
                if (playerPower <= 8) return '#ffff00'; // Yellow
                if (playerPower <= 11) return '#ff9900'; // Orange
                if (playerPower <= 14) return '#ff0000'; // Red
                return '#ff00ff'; // Purple (Ultimate)
            }

            update() {
                if (this.isEnemy) {
                    this.y += this.speed;
                } else {
                    this.y -= this.speed;
                }
            }

            draw() {
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
                ctx.fillRect(this.x, this.y, this.width, this.height);
                ctx.shadowBlur = 0;
            }
        }

        // Mega Missile class
        class MegaMissile {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.width = 15;
                this.height = 30;
                this.speed = 8;
                this.color = '#ff6600';
                this.damage = 50;
                this.explosionRadius = 100;
            }

            update() {
                this.y -= this.speed;
            }

            draw() {
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 15;
                ctx.shadowColor = this.color;
                ctx.fillRect(this.x, this.y, this.width, this.height);

                // Draw flame
                ctx.fillStyle = '#ff9900';
                ctx.beginPath();
                ctx.moveTo(this.x + this.width/2, this.y + this.height);
                ctx.lineTo(this.x + this.width/2 - 10, this.y + this.height + 15);
                ctx.lineTo(this.x + this.width/2, this.y + this.height);
                ctx.lineTo(this.x + this.width/2 + 10, this.y + this.height + 15);
                ctx.lineTo(this.x + this.width/2, this.y + this.height);
                ctx.closePath();
                ctx.fill();

                ctx.shadowBlur = 0;
            }
        }

        // PowerUp class
        class PowerUp {
            constructor(x, y, type) {
                this.x = x;
                this.y = y;
                this.width = 30;
                this.height = 30;
                this.speed = 2;
                this.type = type; // 'health', 'shield', 'doubleDamage', 'magnet', 'power'
                this.color = this.getColor();
            }

            getColor() {
                switch(this.type) {
                    case 'health': return '#ff0000';
                    case 'shield': return '#00ffff';
                    case 'doubleDamage': return '#ffff00';
                    case 'magnet': return '#ff00ff';
                    case 'power': return '#ff9900'; // NEW: Power-up color
                    default: return '#ffffff';
                }
            }

            update() {
                this.y += this.speed;

                // Magnet effect
                if (magnetActive) {
                    const dx = player.x + player.width/2 - (this.x + this.width/2);
                    const dy = player.y + player.height/2 - (this.y + this.height/2);
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 200) {
                        this.x += dx * 0.05;
                        this.y += dy * 0.05;
                    }
                }
            }

            draw() {
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
                ctx.beginPath();
                ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;

                // Draw icon based on type
                ctx.fillStyle = 'white';
                ctx.font = '16px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

                let symbol = '';
                switch(this.type) {
                    case 'health': symbol = '❤️'; break;
                    case 'shield': symbol = '🛡️'; break;
                    case 'doubleDamage': symbol = '⚡'; break;
                    case 'magnet': symbol = '🧲'; break;
                    case 'power': symbol = '🔋'; break; // NEW: Power symbol
                }

                ctx.fillText(symbol, this.x + this.width/2, this.y + this.height/2);
            }

            isCollected() {
                return (
                    this.x < player.x + player.width &&
                    this.x + this.width > player.x &&
                    this.y < player.y + player.height &&
                    this.y + this.height > player.y
                );
            }
        }

        // Asteroid class for special events
        class Asteroid {
            constructor() {
                this.width = Math.random() * 50 + 30;
                this.height = this.width;
                this.x = Math.random() * (canvas.width - this.width);
                this.y = -this.height;
                this.speedX = (Math.random() - 0.5) * 3;
                this.speedY = Math.random() * 3 + 2;
                this.rotation = 0;
                this.rotationSpeed = (Math.random() - 0.5) * 0.05;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                this.rotation += this.rotationSpeed;
            }

            draw() {
                ctx.save();
                ctx.translate(this.x + this.width/2, this.y + this.height/2);
                ctx.rotate(this.rotation);

                ctx.fillStyle = '#888888';
                ctx.shadowBlur = 5;
                ctx.shadowColor = '#444444';
                ctx.beginPath();
                ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
                ctx.fill();

                // Add some crater details
                ctx.fillStyle = '#666666';
                ctx.beginPath();
                ctx.arc(-this.width/4, -this.width/4, this.width/6, 0, Math.PI * 2);
                ctx.fill();

                ctx.beginPath();
                ctx.arc(this.width/4, this.width/5, this.width/8, 0, Math.PI * 2);
                ctx.fill();

                ctx.restore();
            }

            isOutOfBounds() {
                return this.y > canvas.height || this.x < -this.width || this.x > canvas.width;
            }
        }

        // Enemy types with different behaviors
        const EnemyType = {
            TOP_ATTACKER: 'top_attacker',      // Comes from top, moves down
            BOTTOM_ATTACKER: 'bottom_attacker', // Comes from bottom, moves up
            LEFT_ATTACKER: 'left_attacker',     // Comes from left, moves right
            RIGHT_ATTACKER: 'right_attacker',   // Comes from right, moves left
            DIAGONAL_ATTACKER: 'diagonal_attacker', // Moves diagonally
            ZIGZAG_ATTACKER: 'zigzag_attacker',   // Moves in zigzag pattern
            KAMIKAZE: 'kamikaze',              // Moves directly toward player
            CIRCLE_ATTACKER: 'circle_attacker',    // Moves in circular pattern
            SNIPER: 'sniper',                   // Shoots powerful, slow shots from a distance
            SHIELDED: 'shielded',               // Has a shield that must be destroyed first
            SPLITTER: 'splitter'                // Splits into smaller units when destroyed
        };

        // Enemy class with different types and behaviors
        class Enemy {
            constructor(type = EnemyType.TOP_ATTACKER) {
                this.type = type;
                this.width = 50;
                this.height = 50;
                this.shootTimer = 0;
                this.shootInterval = Math.floor(Math.random() * 100) + 100;
                this.movementTimer = 0;
                this.baseSpeed = Math.random() * 2 + 1 + difficulty * 0.5;
                this.imageIndex = Math.floor(Math.random() * window.enemyImages.length);
                this.healthBar = null;

                // Special properties for certain enemy types
                this.hasShield = this.type === EnemyType.SHIELDED;
                this.shieldHealth = this.hasShield ? 3 : 0;
                this.willSplit = this.type === EnemyType.SPLITTER;
                this.splitCount = this.willSplit ? 2 : 0;

                // Set enemy health based on wave and game mode
                this.setHealth();

                // Initialize position and movement based on type
                this.initializeByType();
            }

            setHealth() {
                if (gameMode === 'classic') {
                    this.health = 1;
                    this.maxHealth = 1;
                } else {
                    // Survival mode health scaling
                    if (wave <= 3) {
                        // Waves 1-3: All enemies are one-shot
                        this.health = 1;
                        this.maxHealth = 1;
                    } else {
                        // Waves 4-49: Varying durability
                        const healthOptions = [2, 4, 5, 6];
                        this.health = healthOptions[Math.floor(Math.random() * healthOptions.length)];
                        this.maxHealth = this.health;

                        // Increase health further in later waves
                        if (wave > 20) {
                            this.health += Math.floor(wave / 10);
                            this.maxHealth = this.health;
                        }
                    }
                }

                // Special enemies have more health
                if (this.type === EnemyType.SHIELDED || this.type === EnemyType.SNIPER) {
                    this.health += 2;
                    this.maxHealth = this.health;
                }
            }

            initializeByType() {
                switch(this.type) {
                    case EnemyType.TOP_ATTACKER:
                        this.x = Math.random() * (canvas.width - this.width);
                        this.y = -this.height;
                        this.speedX = 0;
                        this.speedY = this.baseSpeed;
                        break;

                    case EnemyType.BOTTOM_ATTACKER:
                        this.x = Math.random() * (canvas.width - this.width);
                        this.y = canvas.height;
                        this.speedX = 0;
                        this.speedY = -this.baseSpeed;
                        break;

                    case EnemyType.LEFT_ATTACKER:
                        this.x = -this.width;
                        this.y = Math.random() * (canvas.height - this.height);
                        this.speedX = this.baseSpeed;
                        this.speedY = 0;
                        break;

                    case EnemyType.RIGHT_ATTACKER:
                        this.x = canvas.width;
                        this.y = Math.random() * (canvas.height - this.height);
                        this.speedX = -this.baseSpeed;
                        this.speedY = 0;
                        break;

                    case EnemyType.DIAGONAL_ATTACKER:
                        // Start from random corner
                        const corner = Math.floor(Math.random() * 4);
                        switch(corner) {
                            case 0: // Top-left
                                this.x = 0;
                                this.y = 0;
                                this.speedX = this.baseSpeed;
                                this.speedY = this.baseSpeed;
                                break;
                            case 1: // Top-right
                                this.x = canvas.width - this.width;
                                this.y = 0;
                                this.speedX = -this.baseSpeed;
                                this.speedY = this.baseSpeed;
                                break;
                            case 2: // Bottom-left
                                this.x = 0;
                                this.y = canvas.height - this.height;
                                this.speedX = this.baseSpeed;
                                this.speedY = -this.baseSpeed;
                                break;
                            case 3: // Bottom-right
                                this.x = canvas.width - this.width;
                                this.y = canvas.height - this.height;
                                this.speedX = -this.baseSpeed;
                                this.speedY = -this.baseSpeed;
                                break;
                        }
                        break;

                    case EnemyType.ZIGZAG_ATTACKER:
                        this.x = Math.random() * (canvas.width - this.width);
                        this.y = -this.height;
                        this.speedX = this.baseSpeed;
                        this.speedY = this.baseSpeed;
                        this.zigzagAmplitude = 50;
                        this.zigzagFrequency = 0.05;
                        this.initialX = this.x;
                        break;

                    case EnemyType.KAMIKAZE:
                        this.x = Math.random() * (canvas.width - this.width);
                        this.y = -this.height;
                        this.speedX = 0;
                        this.speedY = this.baseSpeed;
                        break;

                    case EnemyType.CIRCLE_ATTACKER:
                        this.centerX = canvas.width / 2;
                        this.centerY = canvas.height / 2;
                        this.radius = Math.min(canvas.width, canvas.height) / 3;
                        this.angle = Math.random() * Math.PI * 2;
                        this.angleSpeed = 0.02;
                        this.x = this.centerX + Math.cos(this.angle) * this.radius - this.width / 2;
                        this.y = this.centerY + Math.sin(this.angle) * this.radius - this.height / 2;
                        break;

                    case EnemyType.SNIPER:
                        this.x = Math.random() * (canvas.width - this.width);
                        this.y = -this.height;
                        this.speedX = 0;
                        this.speedY = this.baseSpeed * 0.5; // Slower movement
                        this.shootInterval = 180; // Slower but more powerful shots
                        break;

                    case EnemyType.SHIELDED:
                        this.x = Math.random() * (canvas.width - this.width);
                        this.y = -this.height;
                        this.speedX = 0;
                        this.speedY = this.baseSpeed * 0.7;
                        break;

                    case EnemyType.SPLITTER:
                        this.x = Math.random() * (canvas.width - this.width);
                        this.y = -this.height;
                        this.speedX = 0;
                        this.speedY = this.baseSpeed;
                        break;
                }
            }

            update() {
                this.movementTimer++;

                switch(this.type) {
                    case EnemyType.TOP_ATTACKER:
                    case EnemyType.BOTTOM_ATTACKER:
                    case EnemyType.LEFT_ATTACKER:
                    case EnemyType.RIGHT_ATTACKER:
                    case EnemyType.DIAGONAL_ATTACKER:
                        // Simple linear movement
                        this.x += this.speedX;
                        this.y += this.speedY;
                        break;

                    case EnemyType.ZIGZAG_ATTACKER:
                        // Zigzag movement
                        this.y += this.speedY;
                        this.x = this.initialX + Math.sin(this.movementTimer * this.zigzagFrequency) * this.zigzagAmplitude;
                        break;

                    case EnemyType.KAMIKAZE:
                        // Move directly toward player
                        const dx = player.x + player.width/2 - (this.x + this.width/2);
                        const dy = player.y + player.height/2 - (this.y + this.height/2);
                        const distance = Math.sqrt(dx * dx + dy * dy);

                        if (distance > 0) {
                            this.speedX = (dx / distance) * this.baseSpeed * 1.5;
                            this.speedY = (dy / distance) * this.baseSpeed * 1.5;
                        }

                        this.x += this.speedX;
                        this.y += this.speedY;
                        break;

                    case EnemyType.CIRCLE_ATTACKER:
                        // Circular movement
                        this.angle += this.angleSpeed;
                        this.x = this.centerX + Math.cos(this.angle) * this.radius - this.width / 2;
                        this.y = this.centerY + Math.sin(this.angle) * this.radius - this.height / 2;

                        // Occasionally shoot toward player
                        if (this.movementTimer % 120 === 0) {
                            this.shootAtPlayer();
                        }
                        break;

                    case EnemyType.SNIPER:
                        // Move slowly and stop to shoot
                        this.y += this.speedY;

                        if (this.y > canvas.height * 0.3 && this.movementTimer % 120 === 0) {
                            this.speedY = 0;
                        }
                        break;

                    case EnemyType.SHIELDED:
                    case EnemyType.SPLITTER:
                        // Standard movement
                        this.x += this.speedX;
                        this.y += this.speedY;
                        break;
                }

                // Enemy shooting logic
                this.shootTimer++;
                if (this.shootTimer >= this.shootInterval) {
                    this.shoot();
                    this.shootTimer = 0;

                    // Reset sniper movement after shooting
                    if (this.type === EnemyType.SNIPER) {
                        this.speedY = this.baseSpeed * 0.5;
                    }
                }

                // Update health bar position
                if (this.healthBar) {
                    this.healthBar.style.left = (this.x + this.width/2 - 20) + 'px';
                    this.healthBar.style.top = (this.y - 10) + 'px';
                }
            }

            shoot() {
                if (bossActive) return; // Don't shoot when boss is active

                // After Wave 4 Enemy's Lasers also double , 2 , 3 , 4 ,5 lasers
                let laserCount = 1;
                if (wave > 4) {
                    // "2 , 3 , 4 , 5 lasers" scaling
                    laserCount = Math.min(5, Math.max(1, wave - 3));
                }

                const createLasers = (count, x, y, dirX, dirY) => {
                     const spread = 15;
                     const startX = x - ((count - 1) * spread) / 2;
                     for(let i=0; i<count; i++) {
                         const l = new Laser(startX + i * spread, y, true);
                         if(dirX !== undefined && dirY !== undefined) {
                            l.speedX = dirX;
                            l.speedY = dirY;
                            l.update = function() {
                                this.x += this.speedX;
                                this.y += this.speedY;
                            };
                         }
                         enemyLasers.push(l);
                     }
                };

                switch(this.type) {
                    case EnemyType.TOP_ATTACKER:
                    case EnemyType.ZIGZAG_ATTACKER:
                    case EnemyType.SHIELDED:
                    case EnemyType.SPLITTER:
                        // Shoot downward
                        createLasers(laserCount, this.x + this.width/2 - 2, this.y + this.height);
                        break;

                    case EnemyType.BOTTOM_ATTACKER:
                        // Shoot upward
                        enemyLasers.push(new Laser(this.x + this.width/2 - 2, this.y, true));
                        break;

                    case EnemyType.LEFT_ATTACKER:
                        // Shoot rightward
                        const leftLaser = new Laser(this.x + this.width, this.y + this.height/2 - 10, true);
                        leftLaser.width = 20;
                        leftLaser.height = 4;
                        leftLaser.speed = 5;
                        leftLaser.update = function() {
                            this.x += this.speed;
                        };
                        enemyLasers.push(leftLaser);
                        break;

                    case EnemyType.RIGHT_ATTACKER:
                        // Shoot leftward
                        const rightLaser = new Laser(this.x, this.y + this.height/2 - 10, true);
                        rightLaser.width = 20;
                        rightLaser.height = 4;
                        rightLaser.speed = 5;
                        rightLaser.update = function() {
                            this.x -= this.speed;
                        };
                        enemyLasers.push(rightLaser);
                        break;

                    case EnemyType.DIAGONAL_ATTACKER:
                    case EnemyType.CIRCLE_ATTACKER:
                        // Shoot toward player
                        this.shootAtPlayer();
                        break;

                    case EnemyType.KAMIKAZE:
                        // Kamikaze doesn't shoot, just crashes into player
                        break;

                    case EnemyType.SNIPER:
                        // Shoot powerful, slow laser
                        const sniperLaser = new Laser(this.x + this.width/2 - 2, this.y + this.height, true);
                        sniperLaser.width = 6;
                        sniperLaser.height = 30;
                        sniperLaser.speed = 7;
                        sniperLaser.damage = 2;
                        enemyLasers.push(sniperLaser);
                        break;
                }
            }

            shootAtPlayer() {
                // Calculate angle to player
                const dx = player.x + player.width/2 - (this.x + this.width/2);
                const dy = player.y + player.height/2 - (this.y + this.height/2);
                const angle = Math.atan2(dy, dx);

                // Create laser that moves toward player
                const laser = new Laser(this.x + this.width/2 - 2, this.y + this.height/2 - 10, true);
                laser.speedX = Math.cos(angle) * 5;
                laser.speedY = Math.sin(angle) * 5;
                laser.update = function() {
                    this.x += this.speedX;
                    this.y += this.speedY;
                };
                enemyLasers.push(laser);
            }

            takeDamage(amount) {
                // Handle shielded enemies
                if (this.hasShield && this.shieldHealth > 0) {
                    this.shieldHealth -= amount;
                    if (this.shieldHealth <= 0) {
                        this.hasShield = false;
                        createExplosion(this.x + this.width/2, this.y + this.height/2, '#00ffff', 10);
                    }
                    return false;
                }

                this.health -= amount;

                // Update health bar
                if (this.healthBar) {
                    const healthPercent = (this.health / this.maxHealth) * 100;
                    this.healthBar.querySelector('.enemyHealthBarFill').style.width = healthPercent + '%';
                }

                return this.health <= 0;
            }

            draw() {
                if (!window.enemyImages || !window.enemyImages[this.imageIndex]) return;

                ctx.save();

                // Draw shield for shielded enemies
                if (this.hasShield) {
                    ctx.strokeStyle = '#00ffff';
                    ctx.lineWidth = 3;
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = '#00ffff';
                    ctx.beginPath();
                    ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2 + 5, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.shadowBlur = 0;
                }

                // Draw the enemy image
                ctx.drawImage(
                    window.enemyImages[this.imageIndex],
                    this.x,
                    this.y,
                    this.width,
                    this.height
                );

                ctx.restore();

                // Create health bar if needed and doesn't exist
                if (this.maxHealth > 1 && !this.healthBar) {
                    this.healthBar = document.createElement('div');
                    this.healthBar.className = 'enemyHealthBar';
                    this.healthBar.innerHTML = '<div class="enemyHealthBarFill"></div>';
                    document.getElementById('gameContainer').appendChild(this.healthBar);

                    // Set initial position
                    this.healthBar.style.left = (this.x + this.width/2 - 20) + 'px';
                    this.healthBar.style.top = (this.y - 10) + 'px';

                    // Set initial health
                    const healthPercent = (this.health / this.maxHealth) * 100;
                    this.healthBar.querySelector('.enemyHealthBarFill').style.width = healthPercent + '%';
                }
            }

            isOutOfBounds() {
                return (
                    this.x < -this.width - 50 ||
                    this.x > canvas.width + 50 ||
                    this.y < -this.height - 50 ||
                    this.y > canvas.height + 50
                );
            }

            destroy() {
                // Remove health bar if it exists
                if (this.healthBar) {
                    this.healthBar.remove();
                    this.healthBar = null;
                }

                // Handle splitter enemies
                if (this.willSplit && this.splitCount > 0) {
                    for (let i = 0; i < this.splitCount; i++) {
                        const smallEnemy = new Enemy(EnemyType.TOP_ATTACKER);
                        smallEnemy.x = this.x + (i * 20);
                        smallEnemy.y = this.y;
                        smallEnemy.width = 30;
                        smallEnemy.height = 30;
                        smallEnemy.health = 1;
                        smallEnemy.maxHealth = 1;
                        smallEnemy.baseSpeed = this.baseSpeed * 1.5;
                        enemies.push(smallEnemy);
                        enemiesAlive++;
                    }
                }
            }
        }

        // Boss class
        class Boss {
            constructor(bossLevel = 1) {
                this.bossLevel = bossLevel;
                this.width = 120 + (bossLevel * 10);
                this.height = 120 + (bossLevel * 10);
                this.x = canvas.width / 2 - this.width / 2;
                this.y = -this.height;
                this.speed = 1;

                // wave 10 Boss Health - 1000
                // wave 20 Boss Health - 10000
                // wave 30 Boss Health - 1000000
                // wave 40 Boss Health - 10000000
                // wave 50 He Final Boss Health - 100000000
                const bossHealthMap = {
                    1: 1000,
                    2: 10000,
                    3: 1000000,
                    4: 10000000,
                    5: 100000000
                };

                this.health = bossHealthMap[bossLevel] || (1000 + (bossLevel * 500));
                this.maxHealth = this.health;
                this.movePattern = 0;
                this.moveTimer = 0;
                this.shootTimer = 0;
                this.shootInterval = 50 - (bossLevel * 5);
                this.entering = true;
                this.isMainBoss = bossLevel === 5; // Level 5 is the final boss
                this.imageIndex = this.isMainBoss ? 0 : (bossLevel - 1) % window.bossImages.length;
                this.phase = 1;
                this.phaseTimer = 0;
                this.weakPointActive = false;
                this.weakPointTimer = 0;
                this.weakPointX = 0;
                this.weakPointY = 0;
                this.weakPointRadius = 15;

                if (this.isMainBoss) {
                    this.health = 100000000;
                    this.maxHealth = 100000000;
                    this.width = 180;
                    this.height = 180;
                }
            }

            update() {
                // Boss movement patterns
                this.moveTimer++;
                this.phaseTimer++;

                if (this.entering) {
                    // Enter the screen
                    this.y += this.speed;
                    if (this.y >= 100) {
                        this.entering = false;
                    }
                } else {
                    this.updateBossBehavior();

                    // Phase transitions
                    if (this.phaseTimer > 600) {
                        this.phaseTimer = 0;
                        this.phase = (this.phase % 3) + 1;
                        // Activate weak point on phase change
                        this.activateWeakPoint();
                    }
                }

                // Weak point logic
                if (this.weakPointActive) {
                    this.weakPointTimer++;
                    if (this.weakPointTimer > 120) {
                        this.weakPointActive = false;
                    }
                } else if (this.phaseTimer % 180 === 0) {
                    this.activateWeakPoint();
                }

                // Boss shooting logic
                this.shootTimer++;
                if (this.shootTimer >= this.shootInterval) {
                    this.shoot();
                    this.shootTimer = 0;
                }

                // Update health bar
                const healthPercent = (this.health / this.maxHealth) * 100;
                bossHealthBarFill.style.width = healthPercent + '%';
            }

            updateBossBehavior() {
                // Common Movement (Hover)
                const hoverY = Math.sin(this.moveTimer * 0.05) * 2;
                this.y = 100 + hoverY;

                // Boss 1: Magnoid (Wave 10)
                if (this.bossLevel === 1) {
                    // Magnetic Pull
                    if (this.moveTimer % 300 > 200) {
                        const dx = (this.x + this.width/2) - (player.x + player.width/2);
                        const dy = (this.y + this.height/2) - (player.y + player.height/2);
                        const dist = Math.sqrt(dx*dx + dy*dy);
                        player.x += (dx / dist) * 2;
                        player.y += (dy / dist) * 2;

                        // Visual for magnetism
                        if (this.moveTimer % 5 === 0) {
                             particles.push(new Particle(player.x + player.width/2, player.y + player.height/2, '#00ffff'));
                        }
                    }
                    // Dash Strike
                    if (this.moveTimer % 400 === 350) {
                         this.x += (player.x - this.x) * 0.1;
                    } else {
                         this.x += Math.sin(this.moveTimer * 0.02) * 3;
                    }
                }

                // Boss 2: Inferno Core (Wave 20)
                else if (this.bossLevel === 2) {
                    this.x += Math.sin(this.moveTimer * 0.03) * 4;
                    // Fireball Rain handled in shoot()
                    // Flame Wave
                    if (this.moveTimer % 500 === 0) {
                        // Create a row of lasers at bottom moving up?
                        // Or just visual shockwave
                        createExplosion(canvas.width/2, canvas.height, '#ff4400', 50);
                    }
                }

                // Boss 3: Spectron (Wave 30)
                else if (this.bossLevel === 3) {
                    // Teleport
                    if (this.moveTimer % 300 === 0) {
                        createExplosion(this.x + this.width/2, this.y + this.height/2, '#ffffff', 20);
                        this.x = Math.random() * (canvas.width - this.width);
                        this.y = 50 + Math.random() * 150;
                        createExplosion(this.x + this.width/2, this.y + this.height/2, '#ffffff', 20);
                    }
                    // Web Trap (Slow Player)
                    if (this.moveTimer % 400 > 300) {
                        // Slow player
                        // We can't easily modify player speed directly without reset, but we can drag them back
                         player.x *= 0.99; // subtle drag? No that pulls to left.
                         // Maybe just set a flag?
                    }
                }

                // Boss 4: Cryon Prime (Wave 40)
                else if (this.bossLevel === 4) {
                    // Color Phase
                    const colors = ['#ff0000', '#0000ff', '#00ff00'];
                    const phaseColor = colors[Math.floor((this.moveTimer / 200) % 3)];
                    // Just visual for now, logic in shoot

                    // Wind Shockwave (Push player down)
                    if (this.moveTimer % 250 === 0) {
                        player.y = Math.min(canvas.height - player.height, player.y + 100);
                        createExplosion(player.x, player.y, '#ffffff', 10);
                    }

                    this.x += Math.cos(this.moveTimer * 0.04) * 5;
                }

                // Boss 5: Galactron X (Wave 50)
                else if (this.bossLevel === 5) {
                     // Black Hole Vortex
                     if (this.moveTimer % 600 > 450) {
                        const dx = (canvas.width/2) - (player.x + player.width/2);
                        const dy = (canvas.height/2) - (player.y + player.height/2);
                        const dist = Math.sqrt(dx*dx + dy*dy);
                        if (dist > 10) {
                            player.x += (dx / dist) * 3;
                            player.y += (dy / dist) * 3;
                        }

                        // Visual
                        ctx.fillStyle = 'rgba(0,0,0,0.1)';
                        ctx.beginPath();
                        ctx.arc(canvas.width/2, canvas.height/2, 50, 0, Math.PI*2);
                        ctx.fill();
                     }

                     this.x = (canvas.width - this.width)/2 + Math.sin(this.moveTimer * 0.05) * 100;
                }
                else {
                    // Default fallback
                    this.x += Math.sin(this.moveTimer * 0.02) * 3;
                }

                // Keep boss in bounds
                if (this.x < 0) this.x = 0;
                if (this.x > canvas.width - this.width) this.x = canvas.width - this.width;
            }

            activateWeakPoint() {
                this.weakPointActive = true;
                this.weakPointTimer = 0;
                this.weakPointX = this.x + Math.random() * this.width;
                this.weakPointY = this.y + Math.random() * this.height;
            }

            shoot() {
                // Boss shoots multiple lasers in a pattern
                const positions = [
                    this.x + this.width / 2 - 2, // Center
                    this.x + this.width / 4 - 2, // Left
                    this.x + 3 * this.width / 4 - 2 // Right
                ];

                // Basic Pattern for all
                positions.forEach(pos => {
                    enemyLasers.push(new Laser(pos, this.y + this.height, true));
                });

                // Magnoid (Wave 10) - Spiral Laser Storm
                if (this.bossLevel === 1) {
                    if (this.shootTimer % 10 === 0) {
                        const angle = (this.moveTimer * 0.1);
                        const l = new Laser(this.x + this.width/2, this.y + this.height/2, true);
                        l.speedX = Math.cos(angle) * 5;
                        l.speedY = Math.sin(angle) * 5;
                        l.update = function() { this.x += this.speedX; this.y += this.speedY; };
                        enemyLasers.push(l);
                    }
                }

                // Inferno Core (Wave 20) - Fireball Rain
                if (this.bossLevel === 2) {
                    if (this.shootTimer % 15 === 0) {
                         const fireball = new Laser(Math.random() * canvas.width, 0, true);
                         fireball.width = 15; fireball.height = 15; fireball.color = '#ff4400';
                         fireball.speed = 4;
                         enemyLasers.push(fireball);
                    }
                    // Bomb Drones (simulate with slow tracking shots)
                    if (this.shootTimer % 60 === 0) {
                        const drone = new Laser(this.x + this.width/2, this.y + this.height, true);
                        drone.color = '#555'; drone.width = 20; drone.height = 20;
                        drone.speed = 2;
                        // Tracking
                        drone.update = function() {
                            this.y += this.speed;
                            if (player.x > this.x) this.x += 1;
                            else this.x -= 1;
                        };
                        enemyLasers.push(drone);
                    }
                }

                // Spectron (Wave 30) - Clone Illusion Shots
                if (this.bossLevel === 3) {
                     // 3-way shot
                     for(let i=-1; i<=1; i++) {
                         const l = new Laser(this.x + this.width/2, this.y + this.height, true);
                         l.speedX = i * 3;
                         l.speedY = 6;
                         l.update = function() { this.x += this.speedX; this.y += this.speedY; };
                         enemyLasers.push(l);
                     }
                     // Homing Beam
                     if (this.shootTimer % 45 === 0) {
                         const dx = (player.x + player.width/2) - (this.x + this.width/2);
                         const dy = (player.y + player.height/2) - (this.y + this.height/2);
                         const angle = Math.atan2(dy, dx);
                         const homing = new Laser(this.x + this.width/2, this.y + this.height/2, true);
                         homing.color = '#aa00ff';
                         homing.speedX = Math.cos(angle) * 8;
                         homing.speedY = Math.sin(angle) * 8;
                         homing.update = function() { this.x += this.speedX; this.y += this.speedY; };
                         enemyLasers.push(homing);
                     }
                }

                // Cryon Prime (Wave 40) - Elemental
                if (this.bossLevel === 4) {
                    const phase = Math.floor((this.moveTimer / 200) % 3);
                    // 0: Red (Rapid), 1: Blue (Ice), 2: Green (Magnet/Scatter)
                    if (phase === 0) { // Red Rapid
                         if (this.moveTimer % 5 === 0) {
                             enemyLasers.push(new Laser(this.x + Math.random()*this.width, this.y + this.height, true));
                         }
                    } else if (phase === 1) { // Blue Ice (Slow big beams)
                         if (this.moveTimer % 30 === 0) {
                             const beam = new Laser(this.x + this.width/2, this.y + this.height, true);
                             beam.width = 40; beam.color = '#00ffff'; beam.speed = 4;
                             enemyLasers.push(beam);
                         }
                    } else { // Green (Scatter)
                         if (this.moveTimer % 20 === 0) {
                             for(let i=0; i<8; i++) {
                                 const angle = i * (Math.PI/4);
                                 const sc = new Laser(this.x + this.width/2, this.y + this.height/2, true);
                                 sc.color = '#00ff00';
                                 sc.speedX = Math.cos(angle) * 4;
                                 sc.speedY = Math.sin(angle) * 4;
                                 sc.update = function() { this.x += this.speedX; this.y += this.speedY; };
                                 enemyLasers.push(sc);
                             }
                         }
                    }
                    // Meteor Summon
                    if (this.shootTimer % 100 === 0) {
                         const m = new Asteroid();
                         m.speedY = 6;
                         asteroids.push(m);
                    }
                }

                // Galactron X (Wave 50)
                if (this.isMainBoss) {
                     // Eye Beam Focus (Huge Laser)
                     if (this.shootTimer % 120 === 0) {
                         const beam = new Laser(this.x + this.width/2 - 25, this.y + this.height, true);
                         beam.width = 50; beam.height = 500; beam.color = '#ff00ff';
                         beam.speed = 15;
                         beam.damage = 50; // Huge damage
                         enemyLasers.push(beam);
                     }
                     // Clone Illusion (Fake shots)
                     if (this.shootTimer % 20 === 0) {
                         const l1 = new Laser(this.x - 100, this.y + 50, true);
                         const l2 = new Laser(this.x + this.width + 100, this.y + 50, true);
                         l1.speedX = 1; l2.speedX = -1;
                         enemyLasers.push(l1); enemyLasers.push(l2);
                     }
                     // Electric Storm (Random lightning)
                     if (this.phase === 3 && this.moveTimer % 10 === 0) {
                         const lx = Math.random() * canvas.width;
                         const l = new Laser(lx, 0, true);
                         l.height = canvas.height; l.width = 5; l.color = '#ffff00'; l.speed = 0;
                         l.life = 10;
                         l.update = function() { this.life--; if(this.life<=0) this.y = canvas.height + 100; };
                         enemyLasers.push(l);
                     }
                }
            }

            takeDamage(amount, hitWeakPoint = false) {
                const damage = hitWeakPoint ? amount * 3 : amount;
                this.health -= damage;
                if (this.health <= 0) {
                    return true; // Boss defeated
                }
                return false;
            }

            draw() {
                ctx.save();

                if (this.isMainBoss && window.mainBossImage) {
                    // Draw the main boss
                    ctx.drawImage(
                        window.mainBossImage,
                        this.x,
                        this.y,
                        this.width,
                        this.height
                    );
                } else if (window.bossImages && window.bossImages[this.imageIndex]) {
                    // Draw regular boss
                    ctx.drawImage(
                        window.bossImages[this.imageIndex],
                        this.x,
                        this.y,
                        this.width,
                        this.height
                    );
                }

                // Draw weak point if active
                if (this.weakPointActive) {
                    ctx.fillStyle = '#ff0000';
                    ctx.shadowBlur = 15;
                    ctx.shadowColor = '#ff0000';
                    ctx.beginPath();
                    ctx.arc(this.weakPointX, this.weakPointY, this.weakPointRadius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.shadowBlur = 0;
                }

                ctx.restore();
            }

            checkWeakPointHit(x, y) {
                if (!this.weakPointActive) return false;

                const dx = x - this.weakPointX;
                const dy = y - this.weakPointY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                return distance < this.weakPointRadius;
            }
        }

        // Particle class for explosions
        class Particle {
            constructor(x, y, color) {
                this.x = x;
                this.y = y;
                this.vx = (Math.random() - 0.5) * 8;
                this.vy = (Math.random() - 0.5) * 8;
                this.size = Math.random() * 5 + 2;
                this.life = 1;
                this.decay = 0.02;
                this.color = color;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.life -= this.decay;
                this.size *= 0.98;
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = this.life;
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        // Create explosion effect
        function createExplosion(x, y, color, size = 15) {
            for (let i = 0; i < size; i++) {
                particles.push(new Particle(x, y, color));
            }
        }

        // Draw player spaceship using the loaded image
        function drawPlayer() {
            if (!window.spaceshipImage) return;

            ctx.save();

            // Draw engine flames
            if (gameRunning) {
                ctx.fillStyle = '#ff6600';
                ctx.globalAlpha = Math.random() * 0.5 + 0.5;
                ctx.beginPath();
                ctx.moveTo(player.x + player.width/2 - 10, player.y + player.height);
                ctx.lineTo(player.x + player.width/2 - 5, player.y + player.height + Math.random() * 10 + 5);
                ctx.lineTo(player.x + player.width/2, player.y + player.height);
                ctx.lineTo(player.x + player.width/2 + 5, player.y + player.height + Math.random() * 10 + 5);
                ctx.lineTo(player.x + player.width/2 + 10, player.y + player.height);
                ctx.closePath();
                ctx.fill();
            }

            // Draw the spaceship image
            ctx.globalAlpha = 1;
            ctx.drawImage(
                window.spaceshipImage,
                player.x,
                player.y,
                player.width,
                player.height
            );

            ctx.restore();
        }

        // Update and draw stars with dynamic background
        function updateStars() {
            // Change background based on wave
            if (wave <= 10) {
                // Space background
                ctx.fillStyle = 'rgba(0, 4, 40, 0.1)';
            } else if (wave <= 20) {
                // Nebula background
                ctx.fillStyle = 'rgba(40, 0, 80, 0.1)';
            } else if (wave <= 30) {
                // Asteroid field background
                ctx.fillStyle = 'rgba(80, 40, 0, 0.1)';
            } else {
                // Alien planet background
                ctx.fillStyle = 'rgba(0, 80, 40, 0.1)';
            }
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            stars.forEach(star => {
                star.y += star.speed;
                if (star.y > canvas.height) {
                    star.y = 0;
                    star.x = Math.random() * canvas.width;
                }

                ctx.fillStyle = 'white';
                // Twinkle effect based on alpha
                ctx.globalAlpha = Math.max(0, Math.min(1, star.alpha + (Math.random() - 0.5) * 0.2));
                ctx.fillRect(star.x, star.y, star.size, star.size);
                ctx.globalAlpha = 1;
            });
        }

        // Handle keyboard input for desktop
        document.addEventListener('keydown', (e) => {
            if (!gameRunning) return;

            if (e.key === 'ArrowLeft') {
                player.movingLeft = true;
                soundSystem.playMoveLeft(); // Sound for left movement
            } else if (e.key === 'ArrowRight') {
                player.movingRight = true;
                soundSystem.playMoveRight(); // Sound for right movement
            } else if (e.key === 'ArrowUp') {
                if (player.y > 0) {
                    player.y -= player.speed;
                    if (Math.random() < 0.1) {
                        soundSystem.playMoveLeft();
                    }
                }
            } else if (e.key === 'ArrowDown') {
                if (player.y < canvas.height - player.height) {
                    player.y += player.speed;
                    if (Math.random() < 0.1) {
                        soundSystem.playMoveRight();
                    }
                }
            } else if (e.key === ' ') {
                // Space bar for abilities
                activateEMPBlast();
            } else if (e.key === 'm') {
                // M key for mega missile
                activateMegaMissile();
            } else if (e.key === 't') {
                // T key for time slow
                activateTimeSlow();
            } else if (e.key === 'x' || e.key === 'X') {
                // X key for weapon toggle
                toggleWeaponMode();
            }
        });

        document.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowLeft') {
                player.movingLeft = false;
            } else if (e.key === 'ArrowRight') {
                player.movingRight = false;
            }
        });

        // Handle touch controls for mobile - FULL SCREEN MOVEMENT
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const rect = canvas.getBoundingClientRect();
            const touch = e.touches[0];

            // Store the initial touch position relative to the canvas
            touchPositionX = touch.clientX - rect.left;
            touchPositionY = touch.clientY - rect.top;
            isTouching = true;
            lastPlayerX = player.x;
            lastPlayerY = player.y;
        });

        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!isTouching || touchPositionX === null || touchPositionY === null) return;

            const rect = canvas.getBoundingClientRect();
            const touch = e.touches[0];
            const currentTouchX = touch.clientX - rect.left;
            const currentTouchY = touch.clientY - rect.top;

            // Calculate the difference in touch position
            const deltaX = currentTouchX - touchPositionX;
            const deltaY = currentTouchY - touchPositionY;

            // Move the spaceship by the same amount
            player.x = lastPlayerX + deltaX;
            player.y = lastPlayerY + deltaY;

            // Keep spaceship within canvas bounds
            if (player.x < 0) player.x = 0;
            if (player.x > canvas.width - player.width) player.x = canvas.width - player.width;
            if (player.y < 0) player.y = 0;
            if (player.y > canvas.height - player.height) player.y = canvas.height - player.height;

            // Play movement sound occasionally
            if ((Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) && Math.random() < 0.1) {
                if (deltaX > 0) {
                    soundSystem.playMoveRight();
                } else {
                    soundSystem.playMoveLeft();
                }
            }
        });

        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            isTouching = false;
            touchPositionX = null;
            touchPositionY = null;

            // Store the final position for next touch
            lastPlayerX = player.x;
            lastPlayerY = player.y;
        });

        // Handle mouse controls for desktop testing - FULL SCREEN MOVEMENT
        canvas.addEventListener('mousedown', (e) => {
            const rect = canvas.getBoundingClientRect();
            touchPositionX = e.clientX - rect.left;
            touchPositionY = e.clientY - rect.top;
            isTouching = true;
            lastPlayerX = player.x;
            lastPlayerY = player.y;
        });

        canvas.addEventListener('mousemove', (e) => {
            if (!isTouching || touchPositionX === null || touchPositionY === null) return;

            const rect = canvas.getBoundingClientRect();
            const currentTouchX = e.clientX - rect.left;
            const currentTouchY = e.clientY - rect.top;

            // Calculate the difference in touch position
            const deltaX = currentTouchX - touchPositionX;
            const deltaY = currentTouchY - touchPositionY;

            // Move the spaceship by the same amount
            player.x = lastPlayerX + deltaX;
            player.y = lastPlayerY + deltaY;

            // Keep spaceship within canvas bounds
            if (player.x < 0) player.x = 0;
            if (player.x > canvas.width - player.width) player.x = canvas.width - player.width;
            if (player.y < 0) player.y = 0;
            if (player.y > canvas.height - player.height) player.y = canvas.height - player.height;

            // Play movement sound occasionally
            if ((Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) && Math.random() < 0.1) {
                if (deltaX > 0) {
                    soundSystem.playMoveRight();
                } else {
                    soundSystem.playMoveLeft();
                }
            }
        });

        canvas.addEventListener('mouseup', (e) => {
            isTouching = false;
            touchPositionX = null;
            touchPositionY = null;

            // Store the final position for next touch
            lastPlayerX = player.x;
            lastPlayerY = player.y;
        });

        // Ability activation functions
        function activateEMPBlast() {
            if (abilities.empBlast.cooldown > 0 || !gameRunning) return;

            abilities.empBlast.active = true;
            abilities.empBlast.cooldown = abilities.empBlast.maxCooldown / playerUpgrades.abilityCooldown;

            // Stun all enemies
            enemies.forEach(enemy => {
                // Store original speeds
                if (!enemy.originalSpeedX) enemy.originalSpeedX = enemy.speedX;
                if (!enemy.originalSpeedY) enemy.originalSpeedY = enemy.speedY;

                // Stop movement
                enemy.speedX = 0;
                enemy.speedY = 0;

                // Reset after 3 seconds
                setTimeout(() => {
                    if (enemy.originalSpeedX !== undefined) {
                        enemy.speedX = enemy.originalSpeedX;
                        enemy.speedY = enemy.originalSpeedY;
                    }
                }, 3000);
            });

            // Visual effect
            createExplosion(player.x + player.width/2, player.y + player.height/2, '#00ffff', 30);

            soundSystem.playAbilitySound();
            updateAbilityUI();
        }

        function activateMegaMissile() {
            if (abilities.megaMissile.cooldown > 0 || !gameRunning) return;

            abilities.megaMissile.active = true;
            abilities.megaMissile.cooldown = abilities.megaMissile.maxCooldown / playerUpgrades.abilityCooldown;

            // Create mega missile
            megaMissiles.push(new MegaMissile(player.x + player.width/2 - 7.5, player.y));

            soundSystem.playAbilitySound();
            updateAbilityUI();
        }

        function activateTimeSlow() {
            if (abilities.timeSlow.cooldown > 0 || !gameRunning) return;

            abilities.timeSlow.active = true;
            abilities.timeSlow.cooldown = abilities.timeSlow.maxCooldown / playerUpgrades.abilityCooldown;
            abilities.timeSlow.timer = 300; // 5 seconds at 60 FPS

            soundSystem.playAbilitySound();
            updateAbilityUI();
        }

        // Update ability UI
        function updateAbilityUI() {
            // EMP Blast
            if (abilities.empBlast.cooldown > 0) {
                empBlastButton.classList.add('cooldown');
                empBlastButton.title = `Cooldown: ${Math.ceil(abilities.empBlast.cooldown / 60)}s`;
            } else {
                empBlastButton.classList.remove('cooldown');
                empBlastButton.title = 'EMP Blast: Stuns all enemies for 3 seconds';
            }

            // Mega Missile
            if (abilities.megaMissile.cooldown > 0) {
                megaMissileButton.classList.add('cooldown');
                megaMissileButton.title = `Cooldown: ${Math.ceil(abilities.megaMissile.cooldown / 60)}s`;
            } else {
                megaMissileButton.classList.remove('cooldown');
                megaMissileButton.title = 'Mega Missile: Fires a powerful missile that deals massive damage';
            }

            // Time Slow
            if (abilities.timeSlow.cooldown > 0) {
                timeSlowButton.classList.add('cooldown');
                timeSlowButton.title = `Cooldown: ${Math.ceil(abilities.timeSlow.cooldown / 60)}s`;
            } else {
                timeSlowButton.classList.remove('cooldown');
                timeSlowButton.title = 'Time Slow: Slows all enemy movement for 5 seconds';
            }
        }

        // NEW: Update power level UI
        function updatePowerUI() {
            powerLevelElement.textContent = `Power: ${playerPower}/${maxPlayerPower}`;
            const powerPercent = (playerPower / maxPlayerPower) * 100;
            powerBarFill.style.width = powerPercent + '%';
        }

        // NEW: Update health UI
        function updateHealthUI() {
            healthElement.textContent = `Health: ${playerHealth}`;
            const healthPercent = Math.max(0, (playerHealth / playerMaxHealth) * 100);
            if (playerHealthBarFill) {
                playerHealthBarFill.style.width = healthPercent + '%';
            }
        }

        // NEW: Increase player power
        function increasePower(amount = 1) {
            playerPower = Math.min(maxPlayerPower, playerPower + amount); // Should we cap this?
            // User requested "2 Points = 2 Lasers , 3points = 3 lasers".
            // If we cap at 15, max is 15 lasers. If we don't cap, it might get crazy.
            // I'll keep the cap variable but increase it significantly or remove it if desired.
            // Current maxPlayerPower is 15. That is 15 lasers. Fairly powerful.
            updatePowerUI();

            // Play power-up sound
            soundSystem.playPowerUp();

            // Visual feedback for power increase
            createExplosion(player.x + player.width/2, player.y, '#ff9900', 10);
        }

        // NEW: Decrease player power when hit
        function decreasePower(amount = powerDecreaseOnHit) {
            playerPower = Math.max(0, playerPower - amount);
            updatePowerUI();

            // Visual feedback for power decrease
            createExplosion(player.x + player.width/2, player.y, '#ff0000', 5);
        }

        // Toggle Weapon Mode
        function toggleWeaponMode() {
            weaponMode = weaponMode === 'spread' ? 'focused' : 'spread';
            weaponModeText.textContent = weaponMode.toUpperCase();

            // Visual feedback
            weaponToggleButton.style.transform = 'scale(0.9)';
            setTimeout(() => weaponToggleButton.style.transform = 'scale(1)', 100);

            soundSystem.playButtonClick();
        }

        // NEW: Get laser pattern based on power level and weapon mode
        function getLaserPattern() {
            const centerX = player.x + player.width / 2;
            const centerY = player.y;

            // 2 Points = 2 Lasers , 3points = 3 lasers
            const laserCount = Math.max(1, playerPower);
            const pattern = [];

            if (weaponMode === 'spread') {
                // Spread configuration
                const spacing = 10; // Distance between lasers

                // Center the lasers
                const totalWidth = (laserCount - 1) * spacing;
                const startX = centerX - totalWidth / 2;

                for (let i = 0; i < laserCount; i++) {
                    pattern.push({
                        x: startX + (i * spacing) - 2, // -2 for centering the laser width
                        y: centerY,
                        speed: 10,
                        damageMultiplier: 1
                    });
                }
            } else {
                // Focused Beam configuration
                // All lasers concentrated in the center, maybe faster fire or speed?
                // The task says "concentrated damage for bosses".

                // We'll stack them but slightly offset vertically to look like a beam
                for (let i = 0; i < laserCount; i++) {
                     pattern.push({
                        x: centerX - 2 + (Math.random() - 0.5) * 4, // Slight jitter
                        y: centerY + (i * 2), // Slight vertical offset
                        speed: 15, // Faster beam
                        damageMultiplier: 1.2 // Bonus damage for focused mode
                    });
                }
            }

            return pattern;
        }

        // Apply power-up effects
        function applyPowerUp(powerUp) {
            switch(powerUp.type) {
                case 'health':
                    playerHealth = Math.min(playerMaxHealth, playerHealth + 20);
                    updateHealthUI(); // Update health UI
                    break;
                case 'shield':
                    playerShield = playerMaxShield;
                    playerShieldElement.style.display = 'block';
                    break;
                case 'doubleDamage':
                    doubleDamageActive = true;
                    doubleDamageTimer = 600; // 10 seconds at 60 FPS
                    break;
                case 'magnet':
                    magnetActive = true;
                    magnetTimer = 300; // 5 seconds at 60 FPS
                    break;
                case 'power': // NEW: Power-up type
                    increasePower();
                    break;
            }

            soundSystem.playPowerUp();
        }

        // Auto-fire function - UPDATED with power system
        function autoFire() {
            if (!gameRunning) return;

            autoFireTimer++;
            let fireRate = Math.max(5, 15 - playerUpgrades.fireRate * 2);

            // Focused mode fires slightly faster
            if (weaponMode === 'focused') {
                fireRate = Math.max(3, fireRate * 0.8);
            }

            if (autoFireTimer >= fireRate) {
                // Get laser pattern based on power level
                const laserPattern = getLaserPattern();

                // Create lasers based on pattern
                laserPattern.forEach(config => {
                    const l = new Laser(config.x, config.y);
                    if (config.speed) l.speed = config.speed;
                    if (config.damageMultiplier) l.damage *= config.damageMultiplier;

                    // Modify color for focused beam
                    if (weaponMode === 'focused') l.color = '#ff00ff';

                    lasers.push(l);
                });

                // Adjust laser sound based on power level
                soundSystem.playLaserShoot(); // Laser shooting sound
                autoFireTimer = 0;
            }
        }

        // Update player position
        function updatePlayer() {
            const speedMultiplier = 1 + (playerUpgrades.shipSpeed * 0.2);

            if (player.movingLeft && player.x > 0) {
                player.x -= player.speed * speedMultiplier;
            }
            if (player.movingRight && player.x < canvas.width - player.width) {
                player.x += player.speed * speedMultiplier;
            }

            // Update shield position - FIXED: Now perfectly centered
            const shieldSize = 100;
            const playerCenterX = player.x + player.width/2;
            const playerCenterY = player.y + player.height/2;
            playerShieldElement.style.left = (playerCenterX - shieldSize/2) + 'px';
            playerShieldElement.style.top = (playerCenterY - shieldSize/2) + 'px';
        }

        // Check collisions - FIXED: Player doesn't die from enemy spaceship attacks
        function checkCollisions() {
            // Check player laser-enemy collisions
            for (let i = lasers.length - 1; i >= 0; i--) {
                // Check regular enemies
                for (let j = enemies.length - 1; j >= 0; j--) {
                    if (
                        lasers[i].x < enemies[j].x + enemies[j].width &&
                        lasers[i].x + lasers[i].width > enemies[j].x &&
                        lasers[i].y < enemies[j].y + enemies[j].height &&
                        lasers[i].y + lasers[i].height > enemies[j].y
                    ) {
                        // Hit detected
                        const damage = doubleDamageActive ? lasers[i].damage * 2 : lasers[i].damage;
                        const enemyDestroyed = enemies[j].takeDamage(damage);

                        // Floating Damage Text
                        damageTexts.push(new DamageText(
                            enemies[j].x + enemies[j].width / 2,
                            enemies[j].y,
                            damage,
                            '#fff'
                        ));

                        if (enemyDestroyed) {
                            createExplosion(
                                enemies[j].x + enemies[j].width/2,
                                enemies[j].y + enemies[j].height/2,
                                '#ff6b6b'
                            );
                            soundSystem.playExplosion(); // Explosion sound
                            soundSystem.playEnemyHit(); // Enemy hit sound

                            // FIXED: Set energy pickup spawn probability to 35%
                            // Make Power Point Getting Possibilities 35%
                            const randDrop = Math.random();
                            if (randDrop < 0.35) {
                                // 35% chance to get a Power Point specifically
                                powerUps.push(new PowerUp(enemies[j].x + enemies[j].width/2 - 15, enemies[j].y + enemies[j].height/2 - 15, 'power'));
                            } else if (randDrop < 0.45) { // 10% chance for other items
                                const powerUpTypes = ['health', 'shield', 'doubleDamage', 'magnet'];
                                const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
                                powerUps.push(new PowerUp(enemies[j].x + enemies[j].width/2 - 15, enemies[j].y + enemies[j].height/2 - 15, type));
                            }

                            // Add energy
                            energy += 5;
                            energyElement.textContent = `Energy: ${energy}`;

                            // Update combo
                            updateCombo();

                            enemies[j].destroy();
                            enemies.splice(j, 1);
                            enemiesAlive--;
                            score += 10 * comboMultiplier;
                            scoreElement.textContent = `Score: ${score}`;
                            soundSystem.playScoreIncrease(); // Score increase sound
                        } else {
                            // Enemy hit but not destroyed
                            soundSystem.playEnemyHit(); // Enemy hit sound
                        }

                        lasers.splice(i, 1);
                        break;
                    }
                }

                // Check boss collision
                if (boss && !lasers[i].isEnemy) {
                    const hitWeakPoint = boss.checkWeakPointHit(lasers[i].x + lasers[i].width/2, lasers[i].y + lasers[i].height/2);

                    if (
                        lasers[i].x < boss.x + boss.width &&
                        lasers[i].x + lasers[i].width > boss.x &&
                        lasers[i].y < boss.y + boss.height &&
                        lasers[i].y + lasers[i].height > boss.y
                    ) {
                        // Boss hit detected
                        createExplosion(
                            lasers[i].x,
                            lasers[i].y,
                            hitWeakPoint ? '#ff0000' : '#ff6600',
                            5
                        );
                        soundSystem.playEnemyHit(); // Enemy hit sound

                        const damage = doubleDamageActive ? lasers[i].damage * 2 : lasers[i].damage;

                        // Floating Damage Text
                        damageTexts.push(new DamageText(
                            lasers[i].x,
                            lasers[i].y,
                            damage,
                            hitWeakPoint ? '#ff0000' : '#ffa500'
                        ));

                        if (boss.takeDamage(damage, hitWeakPoint)) {
                            // Boss defeated
                            createExplosion(
                                boss.x + boss.width/2,
                                boss.y + boss.height/2,
                                '#ff0000',
                                30
                            );
                            soundSystem.playExplosion(); // Explosion sound
                            soundSystem.playBossDefeated(); // Boss defeated sound
                            boss = null;
                            bossActive = false;
                            bossDefeated = true;
                            bossesDefeated++;

                            // Check for boss slayer achievement
                            if (bossesDefeated >= 5 && gameMode === 'survival') {
                                unlockAchievement('Boss Slayer');
                            }

                            score += boss.isMainBoss ? 500 : 100 * boss.bossLevel;
                            energy += boss.isMainBoss ? 100 : 50;
                            scoreElement.textContent = `Score: ${score}`;
                            energyElement.textContent = `Energy: ${energy}`;
                            soundSystem.playScoreIncrease(); // Score increase sound

                            // Hide boss health bar
                            bossHealthElement.style.display = 'none';
                            bossHealthBar.style.display = 'none';

                            // In Boss Rush mode, defeating a boss triggers the next wave
                            if (gameMode === 'bossRush') {
                                nextWave();
                            }
                        }

                        lasers.splice(i, 1);
                        break;
                    }
                }
            }

            // Check mega missile collisions
            for (let i = megaMissiles.length - 1; i >= 0; i--) {
                // Check enemy collisions
                for (let j = enemies.length - 1; j >= 0; j--) {
                    if (
                        megaMissiles[i].x < enemies[j].x + enemies[j].width &&
                        megaMissiles[i].x + megaMissiles[i].width > enemies[j].x &&
                        megaMissiles[i].y < enemies[j].y + enemies[j].height &&
                        megaMissiles[i].y + megaMissiles[i].height > enemies[j].y
                    ) {
                        // Mega missile hit enemy
                        createExplosion(
                            enemies[j].x + enemies[j].width/2,
                            enemies[j].y + enemies[j].height/2,
                            '#ff6600',
                            20
                        );
                        soundSystem.playExplosion();

                        enemies[j].destroy();
                        enemies.splice(j, 1);
                        enemiesAlive--;
                        score += 20;
                        energy += 10;
                        scoreElement.textContent = `Score: ${score}`;
                        energyElement.textContent = `Energy: ${energy}`;

                        megaMissiles.splice(i, 1);
                        break;
                    }
                }

                // Check boss collision
                if (boss &&
                    megaMissiles[i].x < boss.x + boss.width &&
                    megaMissiles[i].x + megaMissiles[i].width > boss.x &&
                    megaMissiles[i].y < boss.y + boss.height &&
                    megaMissiles[i].y + megaMissiles[i].height > boss.y
                ) {
                    // Mega missile hit boss
                    createExplosion(
                        boss.x + boss.width/2,
                        boss.y + boss.height/2,
                        '#ff6600',
                        25
                    );
                    soundSystem.playExplosion();

                    if (boss.takeDamage(megaMissiles[i].damage)) {
                        // Boss defeated
                        createExplosion(
                            boss.x + boss.width/2,
                            boss.y + boss.height/2,
                            '#ff0000',
                            30
                        );
                        soundSystem.playExplosion();
                        soundSystem.playBossDefeated();
                        boss = null;
                        bossActive = false;
                        bossDefeated = true;
                        bossesDefeated++;

                        score += boss.isMainBoss ? 500 : 100 * boss.bossLevel;
                        energy += boss.isMainBoss ? 100 : 50;
                        scoreElement.textContent = `Score: ${score}`;
                        energyElement.textContent = `Energy: ${energy}`;
                        soundSystem.playScoreIncrease();

                        // Hide boss health bar
                        bossHealthElement.style.display = 'none';
                        bossHealthBar.style.display = 'none';

                        // In Boss Rush mode, defeating a boss triggers the next wave
                        if (gameMode === 'bossRush') {
                            nextWave();
                        }
                    }

                    megaMissiles.splice(i, 1);
                    break;
                }

                // Remove if off screen
                if (megaMissiles[i].y < 0) {
                    megaMissiles.splice(i, 1);
                }
            }

            // Check enemy laser-player collisions
            for (let i = enemyLasers.length - 1; i >= 0; i--) {
                if (
                    player.x < enemyLasers[i].x + enemyLasers[i].width &&
                    player.x + player.width > enemyLasers[i].x &&
                    player.y < enemyLasers[i].y + enemyLasers[i].height &&
                    player.y + player.height > enemyLasers[i].y
                ) {
                    // Player hit
                    if (playerShield > 0) {
                        // Shield absorbs damage
                        playerShield -= enemyLasers[i].damage;
                        framesSinceLastDamage = 0; // Reset regen timer
                        if (playerShield <= 0) {
                            playerShield = 0;
                            playerShieldElement.style.display = 'none';
                        }
                        createExplosion(
                            enemyLasers[i].x,
                            enemyLasers[i].y,
                            '#00ffff',
                            10
                        );
                    } else {
                        // Player takes damage
                        createExplosion(
                            player.x + player.width/2,
                            player.y + player.height/2,
                            '#00ffff',
                            20
                        );
                        soundSystem.playExplosion(); // Explosion sound

                        playerHealth -= enemyLasers[i].damage;
                        framesSinceLastDamage = 0; // Reset regen timer
                        updateHealthUI(); // Update health UI

                        // NEW: Decrease power when hit
                        decreasePower();

                        if (playerHealth <= 0) {
                            gameOver();
                            return;
                        }

                        // Reset combo on damage
                        comboCounter = 0;
                        comboMultiplier = 1;
                        comboCounterElement.textContent = `Combo: ${comboMultiplier}x`;
                    }

                    enemyLasers.splice(i, 1);
                    break;
                }
            }

            // Check power-up collisions
            for (let i = powerUps.length - 1; i >= 0; i--) {
                if (powerUps[i].isCollected()) {
                    applyPowerUp(powerUps[i]);
                    powerUps.splice(i, 1);
                } else if (powerUps[i].y > canvas.height) {
                    powerUps.splice(i, 1);
                }
            }

            // Check asteroid collisions
            for (let i = asteroids.length - 1; i >= 0; i--) {
                if (
                    player.x < asteroids[i].x + asteroids[i].width &&
                    player.x + player.width > asteroids[i].x &&
                    player.y < asteroids[i].y + asteroids[i].height &&
                    player.y + player.height > asteroids[i].y
                ) {
                    // Asteroid hit player
                    createExplosion(
                        player.x + player.width/2,
                        player.y + player.height/2,
                        '#00ffff',
                        20
                    );
                    soundSystem.playExplosion();

                    if (playerShield > 0) {
                        playerShield = 0;
                        playerShieldElement.style.display = 'none';
                    } else {
                        playerHealth -= 20;
                        updateHealthUI(); // Update health UI

                        // NEW: Decrease power when hit
                        decreasePower();

                        if (playerHealth <= 0) {
                            gameOver();
                            return;
                        }
                    }

                    // Reset combo on damage
                    comboCounter = 0;
                    comboMultiplier = 1;
                    comboCounterElement.textContent = `Combo: ${comboMultiplier}x`;

                    asteroids.splice(i, 1);
                    break;
                }

                // Remove if off screen
                if (asteroids[i].isOutOfBounds()) {
                    asteroids.splice(i, 1);
                }
            }

            // FIXED: Player doesn't die from enemy spaceship collisions
            // Check player-enemy collisions with more precise collision detection
            for (let enemy of enemies) {
                // Create smaller collision boxes for more accurate detection
                const playerCenterX = player.x + player.width / 2;
                const playerCenterY = player.y + player.height / 2;
                const enemyCenterX = enemy.x + enemy.width / 2;
                const enemyCenterY = enemy.y + enemy.height / 2;

                // Calculate distance between centers
                const distanceX = Math.abs(playerCenterX - enemyCenterX);
                const distanceY = Math.abs(playerCenterY - enemyCenterY);

                // Only trigger collision if objects are actually overlapping significantly
                // This prevents false positives when objects are just near each other
                const minCollisionDistance = (player.width + enemy.width) / 3;

                if (distanceX < minCollisionDistance && distanceY < minCollisionDistance) {
                    // Additional check: verify actual overlap of bounding boxes
                    const overlapX = (player.width + enemy.width) / 2 - distanceX;
                    const overlapY = (player.height + enemy.height) / 2 - distanceY;

                    // Only trigger game over if there's significant overlap
                    if (overlapX > 10 && overlapY > 10) {
                        // Player hit by enemy
                        if (playerShield > 0) {
                            // Shield absorbs damage
                            playerShield = 0;
                            playerShieldElement.style.display = 'none';
                            createExplosion(
                                player.x + player.width/2,
                                player.y + player.height/2,
                                '#00ffff',
                                20
                            );
                        } else {
                            // Player takes damage
                            createExplosion(
                                player.x + player.width/2,
                                player.y + player.height/2,
                                '#00ffff',
                                20
                            );
                            soundSystem.playExplosion(); // Explosion sound

                            playerHealth -= 20;
                            updateHealthUI(); // Update health UI

                            // NEW: Decrease power when hit
                            decreasePower();

                            if (playerHealth <= 0) {
                                gameOver();
                                return;
                            }
                        }

                        // Reset combo on damage
                        comboCounter = 0;
                        comboMultiplier = 1;
                        comboCounterElement.textContent = `Combo: ${comboMultiplier}x`;

                        // Destroy the enemy
                        createExplosion(
                            enemy.x + enemy.width/2,
                            enemy.y + enemy.height/2,
                            '#ff6b6b'
                        );
                        soundSystem.playExplosion();

                        enemy.destroy();
                        const enemyIndex = enemies.indexOf(enemy);
                        if (enemyIndex > -1) {
                            enemies.splice(enemyIndex, 1);
                            enemiesAlive--;
                        }

                        break;
                    }
                }
            }

            // FIXED: Player doesn't die from boss collisions
            // Check player-boss collision with more precise detection
            if (boss) {
                const playerCenterX = player.x + player.width / 2;
                const playerCenterY = player.y + player.height / 2;
                const bossCenterX = boss.x + boss.width / 2;
                const bossCenterY = boss.y + boss.height / 2;

                const distanceX = Math.abs(playerCenterX - bossCenterX);
                const distanceY = Math.abs(playerCenterY - bossCenterY);

                const minCollisionDistance = (player.width + boss.width) / 3;

                if (distanceX < minCollisionDistance && distanceY < minCollisionDistance) {
                    const overlapX = (player.width + boss.width) / 2 - distanceX;
                    const overlapY = (player.height + boss.height) / 2 - distanceY;

                    if (overlapX > 15 && overlapY > 15) {
                        // Player hit by boss
                        if (playerShield > 0) {
                            // Shield absorbs damage
                            playerShield = 0;
                            playerShieldElement.style.display = 'none';
                            createExplosion(
                                player.x + player.width/2,
                                player.y + player.height/2,
                                '#00ffff',
                                20
                            );
                        } else {
                            // Player takes damage
                            createExplosion(
                                player.x + player.width/2,
                                player.y + player.height/2,
                                '#00ffff',
                                20
                            );
                            soundSystem.playExplosion(); // Explosion sound

                            playerHealth -= 30;
                            updateHealthUI(); // Update health UI

                            // NEW: Decrease power when hit
                            decreasePower(4); // More power lost from boss collision

                            if (playerHealth <= 0) {
                                gameOver();
                                return;
                            }
                        }

                        // Reset combo on damage
                        comboCounter = 0;
                        comboMultiplier = 1;
                        comboCounterElement.textContent = `Combo: ${comboMultiplier}x`;
                    }
                }
            }
        }

        // Update combo system
        function updateCombo() {
            comboCounter++;
            lastHitTime = 0;

            // Increase multiplier every 5 hits
            if (comboCounter % 5 === 0) {
                comboMultiplier++;
                comboCounterElement.textContent = `Combo: ${comboMultiplier}x`;

                // Visual feedback for combo increase
                createExplosion(player.x + player.width/2, player.y, '#ff00ff', 10);
            }
        }

        // Unlock achievement
        function unlockAchievement(achievement) {
            let earned = false;

            switch(achievement) {
                case 'Perfect Wave':
                    if (achievements.perfectWave === 0) {
                        achievements.perfectWave = 1;
                        earned = true;
                    }
                    break;
                case 'Speed Destroyer':
                    if (achievements.speedDestroyer === 0) {
                        achievements.speedDestroyer = 1;
                        earned = true;
                    }
                    break;
                case 'Boss Slayer':
                    if (achievements.bossSlayer === 0) {
                        achievements.bossSlayer = 1;
                        earned = true;
                    }
                    break;
            }

            if (earned) {
                achievementPopup.textContent = `Achievement Unlocked: ${achievement}`;
                achievementPopup.style.display = 'block';

                setTimeout(() => {
                    achievementPopup.style.display = 'none';
                }, 3000);

                // Add bonus score
                score += 500;
                scoreElement.textContent = `Score: ${score}`;
            }
        }

        // Start special event
        function startSpecialEvent() {
            const events = ['Meteor Storm', 'Blackout Wave', 'Power Surge'];
            specialEventType = events[Math.floor(Math.random() * events.length)];
            specialEventActive = true;
            specialEventTimer = 600; // 10 seconds at 60 FPS

            specialEventElement.textContent = specialEventType + '!';
            specialEventElement.style.display = 'block';

            // Apply event effects
            switch(specialEventType) {
                case 'Meteor Storm':
                    // Spawn many asteroids
                    for (let i = 0; i < 15; i++) {
                        asteroids.push(new Asteroid());
                    }
                    break;
                case 'Blackout Wave':
                    // Reduce visibility (implemented in drawing)
                    break;
                case 'Power Surge':
                    // Enemies move faster but drop double energy
                    difficulty += 0.5;
                    break;
            }

            setTimeout(() => {
                specialEventElement.style.display = 'none';
            }, 3000);
        }

        // Spawn enemies based on wave
        function spawnEnemies() {
            if (bossActive) return;

            // In Boss Rush, we skip regular enemy spawning, but we must NOT return early
            // because we need to reach the "Check if wave is complete" block below
            // which triggers nextWave().
            if (gameMode !== 'bossRush') {
                enemySpawnTimer++;
                if (enemySpawnTimer >= enemySpawnInterval && enemiesSpawned < enemiesInWave) {
                    // Determine enemy type based on wave
                    let enemyType;
                    let enemyTypes = [];

                    if (wave === 1) {
                        // First wave: only top attackers
                        enemyTypes = [EnemyType.TOP_ATTACKER];
                    } else if (wave <= 3) {
                        // Early waves: limited variety
                        enemyTypes = [EnemyType.TOP_ATTACKER, EnemyType.BOTTOM_ATTACKER];
                    } else if (wave <= 10) {
                        // Mid waves: more variety
                        enemyTypes = [
                            EnemyType.TOP_ATTACKER,
                            EnemyType.BOTTOM_ATTACKER,
                            EnemyType.LEFT_ATTACKER,
                            EnemyType.RIGHT_ATTACKER,
                            EnemyType.KAMIKAZE
                        ];
                    } else if (wave <= 20) {
                        // More advanced waves
                        enemyTypes = [
                            EnemyType.TOP_ATTACKER,
                            EnemyType.BOTTOM_ATTACKER,
                            EnemyType.LEFT_ATTACKER,
                            EnemyType.RIGHT_ATTACKER,
                            EnemyType.DIAGONAL_ATTACKER,
                            EnemyType.ZIGZAG_ATTACKER,
                            EnemyType.KAMIKAZE,
                            EnemyType.SNIPER
                        ];
                    } else {
                        // Late waves: all types including special ones
                        enemyTypes = [
                            EnemyType.TOP_ATTACKER,
                            EnemyType.BOTTOM_ATTACKER,
                            EnemyType.LEFT_ATTACKER,
                            EnemyType.RIGHT_ATTACKER,
                            EnemyType.DIAGONAL_ATTACKER,
                            EnemyType.ZIGZAG_ATTACKER,
                            EnemyType.KAMIKAZE,
                            EnemyType.CIRCLE_ATTACKER,
                            EnemyType.SNIPER,
                            EnemyType.SHIELDED,
                            EnemyType.SPLITTER
                        ];
                    }

                    enemyType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];

                    const enemy = new Enemy(enemyType);
                    enemies.push(enemy);
                    enemiesSpawned++;
                    enemiesAlive++;
                    enemySpawnTimer = 0;
                }
            }

            // Check if wave is complete
            // In Boss Rush, we rely on boss death to trigger next wave, not this check (since enemiesInWave is 0)
            if (gameMode !== 'bossRush' && enemiesSpawned >= enemiesInWave && enemiesAlive === 0 && !bossActive) {
                waveComplete = true;

                // Check for achievements
                if (lastHitTime === 0) { // No damage taken
                    unlockAchievement('Perfect Wave');
                }

                const waveTime = (performance.now() - waveStartTime) / 1000;
                if (waveTime < 20) {
                    unlockAchievement('Speed Destroyer');
                }

                nextWave();
            }
        }

        // Move to next wave
        function nextWave() {
            wave++;

            // Check for victory
            if (gameMode === 'survival' && wave > maxWaves) {
                victory();
                return;
            }
            // Boss Rush Victory: 5 waves (1 per boss)
            if (gameMode === 'bossRush' && wave > 5) {
                victory();
                return;
            }

            waveProgressElement.textContent = `Wave: ${wave}/${maxWaves}`;
            waveStartTime = performance.now();

            // Calculate enemies per wave based on game mode and wave number
            if (gameMode === 'classic') {
                enemiesInWave = 5 + wave * 2;
            } else if (gameMode === 'survival') {
                // Survival mode: more enemies with escalating difficulty
                enemiesInWave = 8 + Math.floor(wave * 1.5);

                // Cap at a reasonable number
                if (enemiesInWave > 30) enemiesInWave = 30;
            } else if (gameMode === 'bossRush') {
                enemiesInWave = 0; // No regular enemies
            }

            enemiesSpawned = 0;
            enemiesAlive = 0;
            waveComplete = false;
            difficulty = 1 + (wave * 0.1);
            enemySpawnInterval = Math.max(10, 60 - wave * 2); // Increase spawn rate

            // Show wave notification
            waveNotification.textContent = gameMode === 'bossRush' ? `BOSS ${wave}` : `WAVE ${wave}`;
            waveNotification.style.display = 'block';
            soundSystem.playWaveComplete();

            setTimeout(() => {
                waveNotification.style.display = 'none';

                // For Boss Rush, trigger boss spawn after notification hides
                if (gameMode === 'bossRush') {
                    spawnBoss(wave);
                }
            }, 2000);

            // Random chance for special event (10% chance after wave 5)
            // Disable special events in Boss Rush
            if (gameMode !== 'bossRush' && wave > 5 && Math.random() < 0.1) {
                startSpecialEvent();
            }

            // Spawn bosses at specific waves
            if (gameMode === 'classic' && wave % 5 === 0) {
                spawnBoss(1);
            } else if (gameMode === 'survival') {
                // Survival mode boss spawns
                if (wave === 10 || wave === 20 || wave === 30 || wave === 40) {
                    spawnBoss(wave / 10);

                    // Show shop after boss wave (except wave 50)
                    if (wave !== 50) {
                        setTimeout(() => {
                            if (gameRunning && !bossActive) {
                                showShop();
                            }
                        }, 2000);
                    }
                } else if (wave === 50) {
                    spawnBoss(5); // Final boss
                }
            }
        }

        // Spawn boss
        function spawnBoss(bossLevel) {
            if (!bossActive && !bossDefeated) {
                // Show warning
                bossWarningShown = true;
                bossWarning.textContent = "WARNING , WARNING , WARNING";
                bossWarning.style.display = 'block';
                soundSystem.playBossWarning();

                // Hide warning after 3 seconds and spawn boss
                setTimeout(() => {
                    bossWarning.style.display = 'none';
                    boss = new Boss(bossLevel);
                    bossActive = true;

                    // Show boss health bar
                    bossHealthElement.style.display = 'block';
                    bossHealthBar.style.display = 'block';
                }, 3000);
            }
        }

        // Show shop screen
        function showShop() {
            gameRunning = false;
            shopScreen.style.display = 'flex';
            shopEnergyElement.textContent = `Energy: ${energy}`;

            // Update shop button states
            updateShopButtons();
        }

        // Update shop button states based on energy
        function updateShopButtons() {
            const upgradeCosts = {
                weapon: 50 + (playerUpgrades.weaponPower * 25),
                fireRate: 40 + (playerUpgrades.fireRate * 20),
                shield: 60 + (playerUpgrades.shieldCapacity * 30),
                speed: 30 + (playerUpgrades.shipSpeed * 15),
                cooldown: 70 + (playerUpgrades.abilityCooldown * 35)
            };

            upgradeWeaponButton.disabled = energy < upgradeCosts.weapon;
            upgradeFireRateButton.disabled = energy < upgradeCosts.fireRate;
            upgradeShieldButton.disabled = energy < upgradeCosts.shield;
            upgradeSpeedButton.disabled = energy < upgradeCosts.speed;
            upgradeCooldownButton.disabled = energy < upgradeCosts.cooldown;

            // Update level displays
            document.querySelectorAll('.shopItemLevel')[0].textContent = `Level: ${playerUpgrades.weaponPower}`;
            document.querySelectorAll('.shopItemLevel')[1].textContent = `Level: ${playerUpgrades.fireRate}`;
            document.querySelectorAll('.shopItemLevel')[2].textContent = `Level: ${playerUpgrades.shieldCapacity}`;
            document.querySelectorAll('.shopItemLevel')[3].textContent = `Level: ${playerUpgrades.shipSpeed}`;
            document.querySelectorAll('.shopItemLevel')[4].textContent = `Level: ${playerUpgrades.abilityCooldown}`;
        }

        // Upgrade functions
        function upgradeWeapon() {
            const cost = 50 + (playerUpgrades.weaponPower * 25);
            if (energy >= cost) {
                energy -= cost;
                playerUpgrades.weaponPower++;
                updateShopButtons();
                shopEnergyElement.textContent = `Energy: ${energy}`;
                energyElement.textContent = `Energy: ${energy}`;
            }
        }

        function upgradeFireRate() {
            const cost = 40 + (playerUpgrades.fireRate * 20);
            if (energy >= cost) {
                energy -= cost;
                playerUpgrades.fireRate++;
                updateShopButtons();
                shopEnergyElement.textContent = `Energy: ${energy}`;
                energyElement.textContent = `Energy: ${energy}`;
            }
        }

        function upgradeShield() {
            const cost = 60 + (playerUpgrades.shieldCapacity * 30);
            if (energy >= cost) {
                energy -= cost;
                playerUpgrades.shieldCapacity++;
                playerMaxShield = playerUpgrades.shieldCapacity * 20;
                updateShopButtons();
                shopEnergyElement.textContent = `Energy: ${energy}`;
                energyElement.textContent = `Energy: ${energy}`;
            }
        }

        function upgradeSpeed() {
            const cost = 30 + (playerUpgrades.shipSpeed * 15);
            if (energy >= cost) {
                energy -= cost;
                playerUpgrades.shipSpeed++;
                updateShopButtons();
                shopEnergyElement.textContent = `Energy: ${energy}`;
                energyElement.textContent = `Energy: ${energy}`;
            }
        }

        function upgradeCooldown() {
            const cost = 70 + (playerUpgrades.abilityCooldown * 35);
            if (energy >= cost) {
                energy -= cost;
                playerUpgrades.abilityCooldown++;
                updateShopButtons();
                shopEnergyElement.textContent = `Energy: ${energy}`;
                energyElement.textContent = `Energy: ${energy}`;
            }
        }

        // Victory function for completing survival mode
        function victory() {
            gameRunning = false;
            soundSystem.stopBackgroundMusic();
            soundSystem.playBossDefeated(); // Victory sound
            finalScoreElement.textContent = `Final Score: ${score}`;
            waveReachedElement.textContent = 'CONGRATULATIONS! You completed all 50 waves!';

            const totalAchievements = achievements.perfectWave + achievements.speedDestroyer + achievements.bossSlayer;
            achievementsEarnedElement.textContent = `Achievements: ${totalAchievements}/3`;

            gameOverScreen.style.display = 'flex';
        }

        // Game over
        function gameOver() {
            gameRunning = false;
            soundSystem.stopBackgroundMusic();
            soundSystem.playGameOver(); // Game over sound
            finalScoreElement.textContent = `Score: ${score}`;
            waveReachedElement.textContent = `Wave Reached: ${wave}`;

            const totalAchievements = achievements.perfectWave + achievements.speedDestroyer + achievements.bossSlayer;
            achievementsEarnedElement.textContent = `Achievements: ${totalAchievements}/3`;

            gameOverScreen.style.display = 'flex';
        }

        // Start game
        function startGame() {
            initAudio(); // Initialize audio on user interaction
            gameRunning = true;
            score = 0;
            energy = 0;
            wave = 1;

            // NEW: Reset power level
            playerPower = 0;
            updatePowerUI();

            // Reset player state
            playerHealth = 100;
            playerMaxHealth = 100;
            playerShield = 0;
            playerMaxShield = playerUpgrades.shieldCapacity * 20;

            // NEW: Update health UI
            updateHealthUI();

            // Reset abilities
            abilities.empBlast.cooldown = 0;
            abilities.megaMissile.cooldown = 0;
            abilities.timeSlow.cooldown = 0;

            // Reset combo
            comboCounter = 0;
            comboMultiplier = 1;

            // Reset achievements
            achievements.perfectWave = 0;
            achievements.speedDestroyer = 0;
            achievements.bossSlayer = 0;
            bossesDefeated = 0;

            // Set game parameters based on mode
            if (gameMode === 'classic') {
                maxWaves = 10;
                enemiesInWave = 5;
            } else if (gameMode === 'survival') {
                maxWaves = 50;
                enemiesInWave = 8;
            } else if (gameMode === 'bossRush') {
                maxWaves = 5;
                enemiesInWave = 0;
                wave = 0; // Will be incremented to 1 by nextWave() logic in spawnEnemies

                // Give some starting power for boss rush
                increasePower(5);
                playerUpgrades.weaponPower = 3;
                playerUpgrades.fireRate = 2;
                playerUpgrades.shipSpeed = 2;
                playerUpgrades.shieldCapacity = 2;
                playerMaxShield = playerUpgrades.shieldCapacity * 20;
                playerShield = playerMaxShield;
                updateHealthUI();
            }

            enemiesSpawned = 0;
            enemiesAlive = 0;
            waveComplete = false;
            difficulty = 1;
            enemySpawnInterval = 60;
            scoreElement.textContent = `Score: 0`;
            energyElement.textContent = `Energy: 0`;
            waveProgressElement.textContent = `Wave: ${wave}/${maxWaves}`;
            comboCounterElement.textContent = `Combo: ${comboMultiplier}x`;
            waveStartTime = performance.now();

            // Clear arrays
            lasers = [];
            enemies = [];
            boss = null;
            particles = [];
            enemyLasers = [];
            powerUps = [];
            asteroids = [];
            megaMissiles = [];

            // FIXED: Remove all enemy health bars on restart
            const enemyHealthBars = document.querySelectorAll('.enemyHealthBar');
            enemyHealthBars.forEach(bar => bar.remove());

            // Reset player position
            player.x = canvas.width / 2 - 40;
            player.y = canvas.height - 120;

            // Hide UI elements
            bossHealthElement.style.display = 'none';
            bossHealthBar.style.display = 'none';
            playerShieldElement.style.display = 'none';

            // Start game loop
            gameLoop();

            // Start background music
            soundSystem.playBackgroundMusic();
        }

        // Game loop
        function gameLoop() {
            if (!gameRunning) return;

            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Update and draw stars
            updateStars();

            // Update player
            updatePlayer();

            // Auto-fire
            autoFire();

            // Spawn enemies
            spawnEnemies();

            // Update game objects
            updateGameObjects();

            // Check collisions
            checkCollisions();

            // Update abilities
            updateAbilities();

            // Update special effects
            updateSpecialEffects();

            // Draw everything
            drawGameObjects();

            // Continue game loop
            animationId = requestAnimationFrame(gameLoop);
        }

        // Update all game objects
        function updateGameObjects() {
            // Passive Shield Regeneration
            if (playerHealth > 0 && gameRunning) { // Ensure game is running
                framesSinceLastDamage++;
                // 300 frames = 5 seconds at 60fps
                if (framesSinceLastDamage > 300 && playerShield < playerMaxShield) {
                    playerShield = Math.min(playerMaxShield, playerShield + 0.05);
                    // Ensure visual indicator is updated
                    updateSpecialEffects();
                }
            }

            // Update lasers
            for (let i = lasers.length - 1; i >= 0; i--) {
                lasers[i].update();
                if (lasers[i].y < 0 || lasers[i].y > canvas.height) {
                    lasers.splice(i, 1);
                }
            }

            // Update enemy lasers
            for (let i = enemyLasers.length - 1; i >= 0; i--) {
                enemyLasers[i].update();
                if (enemyLasers[i].y < 0 || enemyLasers[i].y > canvas.height) {
                    enemyLasers.splice(i, 1);
                }
            }

            // Update mega missiles
            for (let i = megaMissiles.length - 1; i >= 0; i--) {
                megaMissiles[i].update();
                if (megaMissiles[i].y < 0) {
                    megaMissiles.splice(i, 1);
                }
            }

            // Update enemies
            for (let i = enemies.length - 1; i >= 0; i--) {
                enemies[i].update();

                // Remove if out of bounds (except for special cases)
                if (enemies[i].isOutOfBounds() && enemies[i].type !== EnemyType.CIRCLE_ATTACKER) {
                    enemies[i].destroy();
                    enemies.splice(i, 1);
                    enemiesAlive--;
                }
            }

            // Update boss
            if (boss) {
                boss.update();
            }

            // Update power-ups
            for (let i = powerUps.length - 1; i >= 0; i--) {
                powerUps[i].update();
                if (powerUps[i].y > canvas.height) {
                    powerUps.splice(i, 1);
                }
            }

            // Update particles
            for (let i = particles.length - 1; i >= 0; i--) {
                particles[i].update();
                if (particles[i].life <= 0) {
                    particles.splice(i, 1);
                }
            }

            // Update damage texts
            for (let i = damageTexts.length - 1; i >= 0; i--) {
                damageTexts[i].update();
                if (damageTexts[i].life <= 0) {
                    damageTexts.splice(i, 1);
                }
            }

            // Update asteroids
            for (let i = asteroids.length - 1; i >= 0; i--) {
                asteroids[i].update();
                if (asteroids[i].isOutOfBounds()) {
                    asteroids.splice(i, 1);
                }
            }

            // Update combo timeout
            lastHitTime++;
            if (lastHitTime > comboTimeout) {
                comboCounter = 0;
                comboMultiplier = 1;
                comboCounterElement.textContent = `Combo: ${comboMultiplier}x`;
            }
        }

        // Update abilities and power-ups
        function updateAbilities() {
            // Update ability cooldowns
            for (let ability in abilities) {
                if (abilities[ability].cooldown > 0) {
                    abilities[ability].cooldown--;
                }
            }

            // Update ability UI
            updateAbilityUI();

            // Update double damage timer
            if (doubleDamageActive) {
                doubleDamageTimer--;
                if (doubleDamageTimer <= 0) {
                    doubleDamageActive = false;
                }
            }

            // Update magnet timer
            if (magnetActive) {
                magnetTimer--;
                if (magnetTimer <= 0) {
                    magnetActive = false;
                }
            }

            // Update time slow ability
            if (abilities.timeSlow.active) {
                abilities.timeSlow.timer--;
                if (abilities.timeSlow.timer <= 0) {
                    abilities.timeSlow.active = false;
                }
            }

            // Update special event timer
            if (specialEventActive) {
                specialEventTimer--;
                if (specialEventTimer <= 0) {
                    specialEventActive = false;
                }
            }
        }

        // Update special effects
        function updateSpecialEffects() {
            // Update shield visual effect
            if (playerShield > 0) {
                playerShieldElement.style.display = 'block';
                playerShieldElement.style.opacity = (Math.sin(performance.now() / 200) * 0.3 + 0.7).toString();
            }
        }

        // Draw all game objects
        function drawGameObjects() {
            // Draw particles (behind everything)
            particles.forEach(particle => particle.draw());

            // Draw damage texts
            damageTexts.forEach(text => text.draw());

            // Draw power-ups
            powerUps.forEach(powerUp => powerUp.draw());

            // Draw asteroids
            asteroids.forEach(asteroid => asteroid.draw());

            // Draw enemy lasers
            enemyLasers.forEach(laser => laser.draw());

            // Draw lasers
            lasers.forEach(laser => laser.draw());

            // Draw mega missiles
            megaMissiles.forEach(missile => missile.draw());

            // Draw enemies
            enemies.forEach(enemy => enemy.draw());

            // Draw boss
            if (boss) {
                boss.draw();
            }

            // Draw player
            drawPlayer();

            // Apply special effects
            if (specialEventActive && specialEventType === 'Blackout Wave') {
                // Apply blackout effect (dark overlay)
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
        }

        // Initialize game
        function init() {
            // Load assets
            loadAssets().then(() => {
                loadingScreen.style.display = 'none';
                modeSelectScreen.style.display = 'flex';

                // Initialize stars
                initStars();
            });

            // Add event listeners
            startButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                startScreen.style.display = 'none';
                startGame();
            });

            restartButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                gameOverScreen.style.display = 'none';
                startGame();
            });

            modeSelectButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                gameOverScreen.style.display = 'none';
                modeSelectScreen.style.display = 'flex';
            });

            classicModeButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                gameMode = 'classic';
                modeSelectScreen.style.display = 'none';
                startScreen.style.display = 'flex';
            });

            bossRushModeButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                gameMode = 'bossRush';
                modeSelectScreen.style.display = 'none';
                startScreen.style.display = 'flex';
            });

            survivalModeButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                gameMode = 'survival';
                modeSelectScreen.style.display = 'none';
                startScreen.style.display = 'flex';
            });

            continueButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                shopScreen.style.display = 'none';
                gameRunning = true;
                gameLoop();
                soundSystem.playBackgroundMusic();
            });

            // Ability button listeners
            empBlastButton.addEventListener('click', () => {
                if (gameRunning) {
                    soundSystem.playButtonClick(); // Button click sound
                    activateEMPBlast();
                }
            });

            megaMissileButton.addEventListener('click', () => {
                if (gameRunning) {
                    soundSystem.playButtonClick(); // Button click sound
                    activateMegaMissile();
                }
            });

            timeSlowButton.addEventListener('click', () => {
                if (gameRunning) {
                    soundSystem.playButtonClick(); // Button click sound
                    activateTimeSlow();
                }
            });

            // Upgrade button listeners
            upgradeWeaponButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                upgradeWeapon();
            });

            upgradeFireRateButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                upgradeFireRate();
            });

            upgradeShieldButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                upgradeShield();
            });

            upgradeSpeedButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                upgradeSpeed();
            });

            upgradeCooldownButton.addEventListener('click', () => {
                soundSystem.playButtonClick(); // Button click sound
                upgradeCooldown();
            });

            weaponToggleButton.addEventListener('click', () => {
                if (gameRunning) {
                     toggleWeaponMode();
                }
            });

            // Button hover effects
            const buttons = document.querySelectorAll('.gameButton, .modeButton, .shopButton, .ability');
            buttons.forEach(button => {
                button.addEventListener('mouseenter', () => {
                    soundSystem.playButtonHover(); // Button hover sound
                });
            });

            // Initialize player upgrades
            playerUpgrades = {
                weaponPower: 1,
                fireRate: 1,
                shieldCapacity: 1,
                shipSpeed: 1,
                abilityCooldown: 1
            };

            // Initialize abilities UI
            updateAbilityUI();

            // NEW: Initialize power UI
            updatePowerUI();

            // NEW: Initialize health UI
            updateHealthUI();
        }

        // Start initialization when page loads
        window.addEventListener('load', init);
