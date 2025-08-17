// Game State
let gameState = {
    balance: 1000000,
    currentBet: 0.6,
    difficulty: 'easy',
    isPlaying: false,
    selectedLane: null,
    collisionChance: 25
};

// DOM Elements
const balanceAmount = document.querySelector('.balance-amount');
const betAmount = document.querySelector('.bet-amount');
const collisionValue = document.querySelector('.collision-value');
const playBtn = document.querySelector('.play-btn');
const multiplierCircles = document.querySelectorAll('.multiplier-circle');
const difficultyBtns = document.querySelectorAll('.difficulty-btn');
const quickBetBtns = document.querySelectorAll('.quick-bet');
const minBtn = document.querySelector('.min-btn');
const maxBtn = document.querySelector('.max-btn');

// Initialize the game
function initGame() {
    updateUI();
    setupEventListeners();
    updateCollisionChance();
}

// Update UI elements
function updateUI() {
    balanceAmount.textContent = formatNumber(gameState.balance);
    betAmount.textContent = gameState.balance >= gameState.currentBet ? gameState.currentBet.toFixed(1) : '0.0';
    playBtn.disabled = gameState.balance < gameState.currentBet;
}

// Format large numbers with spaces
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// Setup event listeners
function setupEventListeners() {
    // Play button
    playBtn.addEventListener('click', startGame);
    
    // Difficulty buttons
    difficultyBtns.forEach(btn => {
        btn.addEventListener('click', () => selectDifficulty(btn.dataset.difficulty));
    });
    
    // Quick bet buttons
    quickBetBtns.forEach(btn => {
        btn.addEventListener('click', () => setBet(parseFloat(btn.dataset.amount)));
    });
    
    // Min/Max buttons
    minBtn.addEventListener('click', () => setBet(0.1));
    maxBtn.addEventListener('click', () => setBet(gameState.balance));
    
    // Multiplier circles
    multiplierCircles.forEach(circle => {
        circle.addEventListener('click', () => selectLane(circle));
    });
}

// Select difficulty
function selectDifficulty(difficulty) {
    gameState.difficulty = difficulty;
    
    // Update active button
    difficultyBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.difficulty === difficulty);
    });
    
    updateCollisionChance();
}

// Update collision chance based on difficulty
function updateCollisionChance() {
    const difficultyChances = {
        easy: 25,
        medium: 40,
        hard: 60,
        hardcore: 80
    };
    
    gameState.collisionChance = difficultyChances[gameState.difficulty];
    collisionValue.textContent = `${gameState.collisionChance}%`;
}

// Set bet amount
function setBet(amount) {
    if (amount <= gameState.balance && amount >= 0.1) {
        gameState.currentBet = amount;
        updateUI();
    }
}

// Select lane
function selectLane(circle) {
    if (gameState.isPlaying) return;
    
    // Remove previous selection
    multiplierCircles.forEach(c => c.style.border = '2px solid #718096');
    
    // Select new lane
    circle.style.border = '3px solid #48bb78';
    gameState.selectedLane = parseInt(circle.parentElement.dataset.lane);
    
    // Add selection effect
    circle.style.transform = 'scale(1.1)';
    setTimeout(() => {
        circle.style.transform = 'scale(1.05)';
    }, 150);
}

// Start the game
function startGame() {
    if (!gameState.selectedLane || gameState.isPlaying) return;
    
    gameState.isPlaying = true;
    playBtn.textContent = 'Playing...';
    playBtn.disabled = true;
    
    // Deduct bet from balance
    gameState.balance -= gameState.currentBet;
    updateUI();
    
    // Animate chicken movement
    animateChicken();
    
    // Simulate game result after animation
    setTimeout(() => {
        const result = calculateResult();
        handleGameResult(result);
    }, 3000);
}

// Animate chicken movement
function animateChicken() {
    const chicken = document.querySelector('.chicken-character');
    const selectedLane = document.querySelector(`[data-lane="${gameState.selectedLane}"]`);
    const laneRect = selectedLane.getBoundingClientRect();
    const gameArea = document.querySelector('.game-area').getBoundingClientRect();
    
    // Calculate target position
    const targetX = laneRect.left - gameArea.left + laneRect.width / 2 - 40;
    const targetY = gameArea.height - 200;
    
    // Animate chicken to selected lane
    chicken.style.transition = 'all 2.5s ease-in-out';
    chicken.style.left = `${targetX}px`;
    chicken.style.bottom = `${targetY}px`;
    
    // Add running animation
    chicken.style.animation = 'chickenRun 0.3s infinite alternate';
}

// Add chicken running animation
const style = document.createElement('style');
style.textContent = `
    @keyframes chickenRun {
        0% { transform: translateY(0px); }
        100% { transform: translateY(-5px); }
    }
`;
document.head.appendChild(style);

// Calculate game result
function calculateResult() {
    const random = Math.random() * 100;
    const collision = random < gameState.collisionChance;
    
    if (collision) {
        return { success: false, message: 'Chicken hit a trap!' };
    } else {
        const multiplier = parseFloat(document.querySelector(`[data-lane="${gameState.selectedLane}"] .multiplier-circle`).textContent);
        const winnings = gameState.currentBet * multiplier;
        gameState.balance += winnings;
        
        return { 
            success: true, 
            winnings: winnings,
            message: `Chicken survived! Won $${winnings.toFixed(2)}`
        };
    }
}

// Handle game result
function handleGameResult(result) {
    gameState.isPlaying = false;
    playBtn.textContent = 'Play';
    playBtn.disabled = false;
    
    // Reset chicken position
    const chicken = document.querySelector('.chicken-character');
    chicken.style.transition = 'all 0.5s ease-in-out';
    chicken.style.left = '60px';
    chicken.style.bottom = '120px';
    chicken.style.animation = 'none';
    
    // Reset lane selection
    multiplierCircles.forEach(c => c.style.border = '2px solid #718096');
    gameState.selectedLane = null;
    
    // Show result
    showResult(result);
    updateUI();
}

// Show game result
function showResult(result) {
    // Create result notification
    const notification = document.createElement('div');
    notification.className = 'result-notification';
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${result.success ? '#48bb78' : '#e53e3e'};
        color: white;
        padding: 20px 40px;
        border-radius: 12px;
        font-size: 18px;
        font-weight: 600;
        z-index: 1000;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        animation: slideIn 0.3s ease-out;
    `;
    
    notification.textContent = result.message;
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add slide animations
const slideStyle = document.createElement('style');
slideStyle.textContent = `
    @keyframes slideIn {
        from { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
        to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        to { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
    }
`;
document.head.appendChild(slideStyle);

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (gameState.isPlaying) return;
    
    switch(e.key) {
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
            const laneNum = parseInt(e.key);
            const laneElement = document.querySelector(`[data-lane="${laneNum}"] .multiplier-circle`);
            if (laneElement) {
                selectLane(laneElement);
            }
            break;
        case ' ':
        case 'Enter':
            e.preventDefault();
            if (gameState.selectedLane) {
                startGame();
            }
            break;
        case 'ArrowUp':
            e.preventDefault();
            const currentBet = gameState.currentBet;
            if (currentBet < gameState.balance) {
                setBet(Math.min(currentBet + 0.1, gameState.balance));
            }
            break;
        case 'ArrowDown':
            e.preventDefault();
            if (gameState.currentBet > 0.1) {
                setBet(Math.max(currentBet - 0.1, 0.1));
            }
            break;
    }
});

// Add tooltips
function addTooltips() {
    const tooltipData = [
        { element: '.help-btn', text: 'Click to learn how to play the game' },
        { element: '.fullscreen-btn', text: 'Toggle fullscreen mode' },
        { element: '.menu-btn', text: 'Open game menu' },
        { element: '.min-btn', text: 'Set bet to minimum amount' },
        { element: '.max-btn', text: 'Set bet to maximum amount' },
        { element: '.play-btn', text: 'Start the game with current settings' }
    ];
    
    tooltipData.forEach(tooltip => {
        const element = document.querySelector(tooltip.element);
        if (element) {
            element.title = tooltip.text;
        }
    });
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initGame();
    addTooltips();
    
    // Add some visual polish
    addVisualEffects();
});

// Add visual effects
function addVisualEffects() {
    // Add subtle hover effects to multiplier circles
    multiplierCircles.forEach(circle => {
        circle.addEventListener('mouseenter', () => {
            if (!gameState.isPlaying) {
                circle.style.transform = 'scale(1.05)';
            }
        });
        
        circle.addEventListener('mouseleave', () => {
            if (!gameState.selectedLane || gameState.selectedLane !== parseInt(circle.parentElement.dataset.lane)) {
                circle.style.transform = 'scale(1)';
            }
        });
    });
    
    // Add click ripple effect to buttons
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('click', createRipple);
    });
}

// Create ripple effect
function createRipple(event) {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    `;
    
    button.style.position = 'relative';
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Add ripple animation
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);