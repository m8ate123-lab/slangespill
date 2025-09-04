// Hent canvas-elementet og lag en 2D-kontekst for tegning
const canvas = document.getElementById('gameCanvas');
const restartBtn = document.getElementById('restartBtn');
restartBtn.style.display = 'none';
const ctx = canvas.getContext('2d');
const increaseFoodBtn = document.getElementById('increaseFoodBtn');
const decreaseFoodBtn = document.getElementById('decreaseFoodBtn');
const foodCountDisplay = document.getElementById('foodCountDisplay');
const gameModeSelect = document.getElementById('gameModeSelect');
// Definerer størrelsen på hver celle i spillet (f.eks. slangekropp og mat)
const gridSize = 20;

// Definerer hvor mange rader og kolonner vi har
const tileCount = canvas.width / gridSize;

// Spillets tilstand
let snake = [
    { x: 10, y: 10 } // Startposisjonen til slangen
];
let food = {}; // Objekt for maten
let dx = 0; // Endring i X-retning
let dy = 0; // Endring i Y-retning
let score = 0;
let isGameOver = false;
let maxFood = 1;
let activeFood = [];
let gameMode = 'normal';
// Kaller denne funksjonen for å starte spillet
main();

function main() {
    setInterval(gameLoop, 1000 / 10);
    resetGame(); // Start spillet med standardinnstillinger
}

function gameLoop() {
    if (isGameOver) {
        // Stopper spillet og viser en melding
        ctx.fillStyle = "white";
        ctx.font = "30px Tahoma";
        ctx.fillText("Game Over!", canvas.width / 2 - 90, canvas.height / 2);
        restartBtn.style.display = 'block'; // Flyttet hit for å bli synlig
        return; // Avslutter funksjonen etter at knappen er vist
    }
    // ... resten av koden

    // Oppdater og tegn spillet
    update();
    draw();
}

function update() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);

    let foodEatenIndex = -1;
    // Gå gjennom alle matbitene for å se om slangen har spist en
    for (let i = 0; i < activeFood.length; i++) {
        if (head.x === activeFood[i].x && head.y === activeFood[i].y) {
            foodEatenIndex = i;
            break; // Gå ut av loopen etter å ha funnet en matbit
        }
    }

    if (foodEatenIndex !== -1) {
        score++;
        activeFood.splice(foodEatenIndex, 1); // Fjern den matbiten som ble spist

        // Hvis alle matbitene er spist, generer nye
        if (activeFood.length === 0) {
            generateFood();
        }
    } else {
        snake.pop(); // Fjern halen hvis ingen mat ble spist
    }

    checkCollision();
}

function draw() {
    // 1. Rydd skjermen
    ctx.fillStyle = 'lime';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Tegn slangen
    ctx.fillStyle = 'blue';
    snake.forEach(segment => {
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
    });

    // 3. Tegn maten
 ctx.fillStyle = 'red';
    activeFood.forEach(food => {
        ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
    });

    // 4. Tegn poengsum
    ctx.fillStyle = 'white';
    ctx.font = "20px Tahoma";
    ctx.fillText(`Poeng: ${score}`, 10, 25);
}

function generateFood() {
    activeFood = [];

    for (let i = 0; i <maxFood; i++) {
        let newFood;
        do {
            let newFoodX = Math.floor(Math.random() * tileCount);
            let newFoodY = Math.floor(Math.random() * tileCount);
            newFood = { x: newFoodX, y: newFoodY};
        } while (isSnakeCollision(newFood.x, newFood.y) || isFoodCollision(newFood.x, newFood.y));

        activeFood.push(newFood)
    }
}

function isFoodCollision(x, y) {
return activeFood.some(food => food.x === x && food.y === y);
}

function checkCollision() {
    const head = snake[0];
    
    if (gameMode === 'normal') {
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            isGameOver = true;
        }

    } else if (gameMode === 'wall-less') {
         if (head.x < 0) {
            head.x = tileCount - 1;
        } else if (head.x >= tileCount) {
            head.x = 0;
        } else if (head.y < 0) {
            head.y = tileCount - 1;
        } else if (head.y >= tileCount) {
            head.y = 0;
        }
    }
     for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            isGameOver = true;
        }
   }
}

function isSnakeCollision(x, y) {
    // Sjekker om en posisjon kolliderer med slangen
    return snake.some(segment => segment.x === x && segment.y === y);
}

// Lytter etter tastetrykk
document.addEventListener('keydown', changeDirection);

function changeDirection(event) {
    const keyPressed = event.key;

    // Sørger for at slangen ikke kan snu 180 grader
    if (keyPressed === 'ArrowUp' && dy === 0) {
        dx = 0;
        dy = -1;
    } else if (keyPressed === 'ArrowDown' && dy === 0) {
        dx = 0;
        dy = 1;
    } else if (keyPressed === 'ArrowLeft' && dx === 0) {
        dx = -1;
        dy = 0;
    } else if (keyPressed === 'ArrowRight' && dx === 0) {
        dx = 1;
        dy = 0;
    }
    gameModeSelect.addEventListener('change', () => {
    const selectedMode = gameModeSelect.value;
    gameMode = selectedMode;
    // Valgfritt: Start spillet på nytt for å bruke den nye modusen
    resetGame();
});
}

function resetGame() { // Endret til stor G for å matche event listeneren
    snake = [{ x: 10, y: 10 }]; // Riktig syntaks for å tilbakestille slangen
    dx = 0;
    dy = 0;
    score = 0;
    isGameOver = false;
    generateFood(); // Fjernet mellomrommet i funksjonskallet
    restartBtn.style.display = 'none';
}
restartBtn.addEventListener('click', resetGame);

increaseFoodBtn.addEventListener('click', () => {
    // Øker antall mat, men bare opp til 10
    if (maxFood < 398
    ) { 
        maxFood++;
        foodCountDisplay.textContent = `Mat: ${maxFood}`;
        generateFood(); // Generer nye matbiter med en gang
    }
});

decreaseFoodBtn.addEventListener('click', () => {
    // Senker antall mat, men bare ned til minimum 1
    if (maxFood > 1) {
        maxFood--;
        foodCountDisplay.textContent = `Mat: ${maxFood}`;
        generateFood(); // Generer nye matbiter med en gang
    }
});