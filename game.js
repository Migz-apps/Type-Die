const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverScreen = document.getElementById('game-over');
const flash = document.getElementById('flash-overlay');

canvas.width = 600;
canvas.height = 800;

let score, gameRunning, words, pops, spawnTimer;
const wordList = ["RIZZ", "SKIBIDI", "GYATT", "VIBE", "SUS", "CAP", "BET", "GOAT", "YEET", "CHILL", "HYPE", "LIT", "RATIO", "PHONK", "SLAY"];

class Word {
    constructor() {
        this.text = wordList[Math.floor(Math.random() * wordList.length)];
        this.x = Math.random() * (canvas.width - 150) + 50;
        this.y = -50;
        // Aggressive Speed: Increases 50% every 3 words
        const speedTier = Math.floor(score / 3);
        this.speed = 1.5 + (speedTier * 0.75); 
        this.typedIndex = 0;
    }

    draw() {
        ctx.font = "bold 35px 'Courier New'";
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        ctx.fillText(this.text, this.x, this.y);

        ctx.fillStyle = "#00ffcc";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#00ffcc";
        ctx.fillText(this.text.substring(0, this.typedIndex), this.x, this.y);
        ctx.shadowBlur = 0;
    }

    update() {
        this.y += this.speed;
    }
}

function createPop(x, y) {
    pops.push({ x, y, radius: 10, opacity: 1 });
}

function spawnWord() {
    if (!gameRunning) return;
    words.push(new Word());
    let spawnRate = Math.max(500, 2000 - (score * 100));
    spawnTimer = setTimeout(spawnWord, spawnRate);
}

// Fixed Reset Logic
function resetGame() {
    // 1. Clear any existing timers
    clearTimeout(spawnTimer);
    
    // 2. Reset Variables
    score = 0;
    words = [];
    pops = [];
    gameRunning = true;
    
    // 3. Update UI
    scoreElement.innerText = score;
    gameOverScreen.classList.add('hidden');
    
    // 4. Restart Loops
    spawnWord();
    requestAnimationFrame(update);
}

window.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    const char = e.key.toUpperCase();
    let madeMistake = false;

    words.forEach(word => {
        if (char === word.text[word.typedIndex]) {
            word.typedIndex++;
            if (word.typedIndex === word.text.length) {
                createPop(word.x + 50, word.y);
                score++;
                scoreElement.innerText = score;
                words = words.filter(w => w !== word);
            }
        } else if (e.key.length === 1 && word.typedIndex > 0) {
            word.typedIndex = 0;
            madeMistake = true;
        }
    });

    if (madeMistake) {
        flash.style.opacity = "1";
        setTimeout(() => flash.style.opacity = "0", 100);
    }
});

function update() {
    if (!gameRunning) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pops.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 255, 204, ${p.opacity})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        p.radius += 4;
        p.opacity -= 0.05;
        if (p.opacity <= 0) pops.splice(i, 1);
    });

    words.forEach((word) => {
        word.update();
        word.draw();
        if (word.y >= canvas.height) {
            gameRunning = false;
            gameOverScreen.classList.remove('hidden');
        }
    });

    if (gameRunning) requestAnimationFrame(update);
}

// Start the game for the first time
resetGame();