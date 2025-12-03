// Canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const finalScoreDisplay = document.getElementById('finalScore');
const gameOverOverlay = document.getElementById('gameOverOverlay');

// Game variables
let score = 0;
let lives = 3;
let gameRunning = true;
let coins = [];
let particles = [];
let sparkles = [];

// Basket properties
const basket = {
    x: canvas.width / 2 - 50,
    y: canvas.height - 60,
    width: 100,
    height: 50,
    speed: 8,
    color: '#8B4513'
};

// Keyboard controls
const keys = {
    left: false,
    right: false
};

// Create a new coin
function createCoin() {
    const size = 25 + Math.random() * 15;
    coins.push({
        x: Math.random() * (canvas.width - 40) + 20,
        y: -30,
        radius: size / 2,
        speed: 2 + Math.random() * 3 + score * 0.02,
        rotation: 0,
        rotationSpeed: 0.05 + Math.random() * 0.1,
        value: Math.floor(size / 10)
    });
}

// Create particle effect
function createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            radius: Math.random() * 5 + 2,
            color: color,
            life: 1
        });
    }
}

// Create sparkle effect
function createSparkle(x, y) {
    sparkles.push({
        x: x,
        y: y,
        size: 20,
        life: 1
    });
}

// Draw background
function drawBackground() {
    // Gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0f0f23');
    gradient.addColorStop(0.5, '#1a1a35');
    gradient.addColorStop(1, '#252550');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Stars
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    for (let i = 0; i < 50; i++) {
        const x = (i * 17 + Date.now() * 0.01) % canvas.width;
        const y = (i * 23) % (canvas.height - 100);
        const size = (Math.sin(Date.now() * 0.003 + i) + 1) * 1.5;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }

    // Ground
    const groundGradient = ctx.createLinearGradient(0, canvas.height - 20, 0, canvas.height);
    groundGradient.addColorStop(0, '#2d2d5a');
    groundGradient.addColorStop(1, '#1a1a35');
    ctx.fillStyle = groundGradient;
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
}

// Draw basket (emoji)
function drawBasket() {
    ctx.save();
    ctx.font = `${basket.height + 20}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧺', basket.x + basket.width / 2, basket.y + basket.height / 2);
    ctx.restore();
}

// Draw coin (emoji)
function drawCoin(coin) {
    ctx.save();
    ctx.translate(coin.x, coin.y);
    
    // Slight wobble effect
    const wobble = Math.sin(coin.rotation * 2) * 0.1;
    ctx.rotate(wobble);
    
    ctx.font = `${coin.radius * 2}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🪙', 0, 0);
    
    ctx.restore();
}

// Draw particles
function drawParticles() {
    particles.forEach((p, index) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.fill();
        ctx.globalAlpha = 1;
        
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.3;
        p.life -= 0.02;
        
        if (p.life <= 0) {
            particles.splice(index, 1);
        }
    });
}

// Draw sparkles
function drawSparkles() {
    sparkles.forEach((s, index) => {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.globalAlpha = s.life;
        
        // Star shape
        ctx.fillStyle = '#ffd700';
        for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 4);
            ctx.fillRect(-2, -s.size * s.life, 4, s.size * 2 * s.life);
        }
        
        ctx.restore();
        
        s.life -= 0.05;
        s.size += 1;
        
        if (s.life <= 0) {
            sparkles.splice(index, 1);
        }
    });
}

// Score popup animation
let scorePopups = [];

function createScorePopup(x, y, value) {
    scorePopups.push({
        x: x,
        y: y,
        value: value,
        life: 1,
        vy: -3
    });
}

function drawScorePopups() {
    scorePopups.forEach((popup, index) => {
        ctx.save();
        ctx.globalAlpha = popup.life;
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 10;
        ctx.fillText(`+${popup.value}`, popup.x, popup.y);
        ctx.restore();
        
        popup.y += popup.vy;
        popup.life -= 0.02;
        
        if (popup.life <= 0) {
            scorePopups.splice(index, 1);
        }
    });
}

// Update hearts display
function updateHearts() {
    for (let i = 1; i <= 3; i++) {
        const heart = document.getElementById(`heart${i}`);
        if (i > lives) {
            heart.classList.add('lost');
            heart.textContent = '🖤';
        } else {
            heart.classList.remove('lost');
            heart.textContent = '❤️';
        }
    }
}

// Collision detection
function checkCollision(coin) {
    const basketTop = basket.y;
    const basketBottom = basket.y + basket.height;
    const basketLeft = basket.x;
    const basketRight = basket.x + basket.width;
    
    return coin.y + coin.radius > basketTop &&
           coin.y - coin.radius < basketBottom &&
           coin.x > basketLeft &&
           coin.x < basketRight;
}

// Game update
function update() {
    if (!gameRunning) return;
    
    // Basket movement (keyboard)
    if (keys.left && basket.x > 0) {
        basket.x -= basket.speed;
    }
    if (keys.right && basket.x < canvas.width - basket.width) {
        basket.x += basket.speed;
    }
    
    // Update coins
    coins.forEach((coin, index) => {
        coin.y += coin.speed;
        coin.rotation += coin.rotationSpeed;
        
        // Did it hit the basket?
        if (checkCollision(coin)) {
            score += coin.value;
            scoreDisplay.textContent = score;
            createParticles(coin.x, coin.y, '#ffd700', 15);
            createSparkle(coin.x, coin.y);
            createScorePopup(coin.x, coin.y, coin.value);
            coins.splice(index, 1);
        }
        // Did it fall to the ground?
        else if (coin.y > canvas.height + coin.radius) {
            lives--;
            updateHearts();
            createParticles(coin.x, canvas.height - 20, '#ff6b6b', 10);
            coins.splice(index, 1);
            
            if (lives <= 0) {
                gameOver();
            }
        }
    });
    
    // Spawn new coin
    if (Math.random() < 0.02 + score * 0.0005) {
        createCoin();
    }
}

// Game rendering
function draw() {
    drawBackground();
    
    // Draw coins
    coins.forEach(coin => drawCoin(coin));
    
    // Draw basket
    drawBasket();
    
    // Draw effects
    drawParticles();
    drawSparkles();
    drawScorePopups();
}

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Game Over
function gameOver() {
    gameRunning = false;
    finalScoreDisplay.textContent = score;
    gameOverOverlay.style.display = 'flex';
}

// Restart game
function restartGame() {
    score = 0;
    lives = 3;
    coins = [];
    particles = [];
    sparkles = [];
    scorePopups = [];
    basket.x = canvas.width / 2 - basket.width / 2;
    gameRunning = true;
    scoreDisplay.textContent = '0';
    updateHearts();
    gameOverOverlay.style.display = 'none';
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    basket.x = mouseX - basket.width / 2;
    
    // Boundaries
    if (basket.x < 0) basket.x = 0;
    if (basket.x > canvas.width - basket.width) {
        basket.x = canvas.width - basket.width;
    }
});

// Touch support
canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touchX = e.touches[0].clientX - rect.left;
    basket.x = touchX - basket.width / 2;
    
    if (basket.x < 0) basket.x = 0;
    if (basket.x > canvas.width - basket.width) {
        basket.x = canvas.width - basket.width;
    }
});

// Start the game
gameLoop();
