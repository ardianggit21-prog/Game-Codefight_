const TILE_SIZE = 30;
let score = 0;
let heroX = 1;
let heroY = 1;
let queue = [];
let currentMap = [];

// 0: Dot, 1: Wall, 2: Target, 3: Breakable Wall, -1: Empty Path
const baseMap = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,0,3,0,0,1],
    [1,0,1,0,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,0,1,0,0,0,1,0,1],
    [1,0,1,1,1,1,0,1,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,0,1,1,1,0,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,3,0,0,0,0,0,0,0,3,0,0,1],
    [1,1,1,0,1,1,1,0,1,1,1,0,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
    [1,0,1,1,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

function initGame() {
    currentMap = JSON.parse(JSON.stringify(baseMap));
    score = 0;
    document.getElementById("score").innerText = score;
    renderMap();
    resetHero();
}

function renderMap() {
    const grid = document.getElementById("game-grid");
    grid.style.gridTemplateColumns = `repeat(15, ${TILE_SIZE}px)`;
    grid.innerHTML = "";
    currentMap.forEach((row) => {
        row.forEach((cell) => {
            const tile = document.createElement("div");
            tile.className = "tile";
            if (cell === 1) tile.classList.add("wall");
            if (cell === 0) tile.classList.add("dot");
            if (cell === 2) tile.classList.add("target");
            if (cell === 3) tile.classList.add("breakable");
            grid.appendChild(tile);
        });
    });
}

function resetHero() {
    heroX = 1; heroY = 1;
    updateHeroVisual();
}

function updateHeroVisual() {
    const hero = document.getElementById("hero");
    hero.style.left = `${heroX * TILE_SIZE}px`;
    hero.style.top = `${heroY * TILE_SIZE}px`;
}

// Player Commands
function moveRight() { queue.push({type: 'MOVE', x: 1, y: 0}); }
function moveLeft()  { queue.push({type: 'MOVE', x: -1, y: 0}); }
function moveUp()    { queue.push({type: 'MOVE', x: 0, y: -1}); }
function moveDown()  { queue.push({type: 'MOVE', x: 0, y: 1}); }
function punch()     { queue.push({type: 'PUNCH'}); }

async function runCode() {
    initGame();
    queue = [];
    const code = document.getElementById("code-editor").value;

    try {
        eval(code);
        for (let action of queue) {
            if (action.type === 'MOVE') {
                let nX = heroX + action.x;
                let nY = heroY + action.y;
                if ([0, -1, 2].includes(currentMap[nY][nX])) {
                    heroX = nX; heroY = nY;
                    if (currentMap[heroY][heroX] === 0) {
                        currentMap[heroY][heroX] = -1;
                        score += 10;
                        document.getElementById("score").innerText = score;
                        renderMap();
                    }
                    updateHeroVisual();
                }
            } else if (action.type === 'PUNCH') {
                const directions = [[0,1],[0,-1],[1,0],[-1,0]];
                directions.forEach(d => {
                    let ty = heroY + d[1], tx = heroX + d[0];
                    if (currentMap[ty] && currentMap[ty][tx] === 3) currentMap[ty][tx] = -1;
                });
                renderMap();
            }
            await new Promise(r => setTimeout(r, 200));
        }
        if (currentMap[heroY][heroX] === 2) alert("WIN! Score: " + score);
    } catch (e) { alert("Code Error: " + e.message); }
}

function toggleBook() {
    const m = document.getElementById("code-book");
    m.style.display = (m.style.display === "block") ? "none" : "block";
}

initGame();