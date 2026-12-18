import placeApple from "./modules/placeApple.js";
import gameOver from "./modules/gameOver.js";
import renderBoard from "./modules/renderBoard.js?v=39";
import randomTiles from "./modules/randomTiles.js";
import levelClear from "./modules/levelClear.js";
import avgScore from "./modules/avgScore.js";
import playSound from "./modules/soundEffects.js";

const button = document.getElementById("button");
const board = document.getElementById("board");
const score = document.getElementById("score");
const bestScore = document.getElementById("bestScore");
const topScore = document.getElementById("topScore");
const startScreen = document.getElementById("startScreen");

const boardSize = 400;
const startPosition = 206;
const snakeStartLength = 4;

const controlSwitch = document.getElementById("controlSwitch");
const keyboard = document.querySelector(".keyboard");

let controlScheme =
  localStorage.getItem("controlScheme") === "arrows" ? "arrows" : "wasd";

function updateControls() {
  const arrows = controlScheme === "arrows";

  document.getElementById("keyUp").textContent = arrows ? "↑" : "W";

  document.getElementById("keyLeft").textContent = arrows ? "←" : "A";

  document.getElementById("keyDown").textContent = arrows ? "↓" : "S";

  document.getElementById("keyRight").textContent = arrows ? "→" : "D";

  document
    .getElementById("wasdLabel")
    .classList.toggle("activeControl", !arrows);

  document
    .getElementById("arrowsLabel")
    .classList.toggle("activeControl", arrows);

  keyboard.classList.toggle("arrowMode", arrows);

  controlSwitch.checked = arrows;
}

controlSwitch.addEventListener("change", () => {
  controlScheme = controlSwitch.checked ? "arrows" : "wasd";

  localStorage.setItem("controlScheme", controlScheme);

  updateControls();
});

updateControls();

let currentPosition = startPosition;
let currentSnakeLength = snakeStartLength;

let bodyPositions = [];
let borderPositions = [];

let applePosition;
let luck;

let gameStarted = false;

let direction = "right";
let directionChange = false;

let interval;

let levelClearPoints = 10;
let totalPoints = 30;
let levelPoints = 0;
let averageArray = [];
let average;

let level = 1;

let top3 = [];

let globalScores = null;
let rankingsFetched = false;

async function fetchRankings() {
  try {
    const response = await fetch("http://localhost:3001/api/rankings", {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Could not fetch rankings");
    }

    globalScores = await response.json();

    console.log("Global rankings:", globalScores);
  } catch (error) {
    console.error("Could not fetch rankings:", error);
    globalScores = null;
  } finally {
    rankingsFetched = true;
  }
}

fetch("http://localhost:3001/api/scores")
  .then((response) => response.json())
  .then((data) => {
    top3 = data.scores;

    topScore.innerHTML = `
      <h3>Highscore</h3>

      <table class="highScoreTable">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>Level / Average</th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>
    `;

    const tbody = topScore.querySelector("tbody");

    top3.forEach((player, i) => {
      const row = tbody.insertRow();

      row.insertCell().textContent = `${i + 1}.`;

      const playerCell = row.insertCell();

      playerCell.textContent = player.name;

      if (player.link && /^https?:\/\//i.test(player.link)) {
        const link = document.createElement("a");

        link.href = player.link;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = player.name;

        const icon = document.createElement("img");

        icon.src = "./images/external-link.svg";
        icon.className = "externalIcon";
        icon.alt = "External link";

        link.appendChild(icon);

        playerCell.replaceChildren(link);
      }

      row.insertCell().textContent = `${player.level}/${player.average}`;
    });
  })
  .catch((error) => {
    console.error("Could not fetch highscore:", error);
  });

score.innerHTML = `
  LEVEL: <span id="currentLevel">${level}</span>
  <span class="animatedCoin" role="img" aria-label="Coins"></span>
  x <span id="coinCount">${totalPoints}</span>
`;

const storedLevel = localStorage.getItem("bestLevel");
const storedAverage = localStorage.getItem("bestAverage");

bestScore.innerHTML = `
  YOUR BEST RUN:
  <span class="displayScore"></span>
`;

const displayScore = bestScore.querySelector(".displayScore");

if (storedLevel && Number(storedLevel) > 1) {
  displayScore.textContent = `${storedLevel}/${storedAverage}`;
} else {
  displayScore.textContent = "—";
}

function resetBoard(
  resetStarted,
  resetLength,
  resetPosition,
  resetBodyPositions,
  resetDirection,
  resetPoints,
) {
  gameStarted = resetStarted;
  currentSnakeLength = resetLength;
  currentPosition = resetPosition;
  bodyPositions = resetBodyPositions;
  direction = resetDirection;

  directionChange = false;

  startScreen.hidden = gameStarted;

  if (!gameStarted) {
    button.textContent = "Continue!";
  }

  for (let i = 1; i < currentSnakeLength; i++) {
    bodyPositions.push(startPosition - i);
  }
}

for (let i = 0; i < boardSize; i++) {
  if (i <= 19 || i >= 380) {
    borderPositions.push(i);
  }

  if (i % 20 === 19 || i % 20 === 0) {
    borderPositions.push(i);
  }
}

let tileArray = randomTiles({
  borderPositions,
  bodyPositions,
  level,
});

for (let i = 1; i < currentSnakeLength; i++) {
  bodyPositions.push(startPosition - i);
}

const result = placeApple(bodyPositions, borderPositions, tileArray);

luck = result.luck;
applePosition = result.applePosition;

renderBoard({
  board,
  boardSize,
  bodyPositions,
  applePosition,
  tileArray,
  currentPosition,
  borderPositions,
  interval,
  direction,
  levelClearPoints,
  totalPoints,
  luck,
  level,
  average,
  globalScores,
});

button.addEventListener("click", async () => {
  if (gameStarted || button.disabled) {
    return;
  }

  controlSwitch.disabled = true;

  if (!rankingsFetched) {
    button.disabled = true;

    await fetchRankings();

    button.disabled = false;
  }

  gameStarted = true;
  startScreen.hidden = true;

  interval = setInterval(async () => {
    const previousPositions = new Set([currentPosition, ...bodyPositions]);

    if (direction === "right") {
      currentPosition++;
    }

    if (direction === "up") {
      currentPosition = currentPosition - 20;
    }

    if (direction === "down") {
      currentPosition = currentPosition + 20;
    }

    if (direction === "left") {
      currentPosition--;
    }

    if (currentPosition === applePosition) {
      if (luck === 1) {
        playSound("coin");

        console.log("YA!");
        totalPoints = totalPoints + 10;
      } else {
        playSound("eat");

        currentSnakeLength++;
        totalPoints--;
        bodyPositions.push(currentPosition);
      }

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const result = placeApple(bodyPositions, borderPositions, tileArray);

          applePosition = result.applePosition;
          luck = result.luck;
        });
      });

      document.getElementById("coinCount").textContent = totalPoints;
    }

    bodyPositions.unshift(currentPosition);
    bodyPositions.pop();

    for (const buttonPosition of tileArray) {
      const wasPressed = previousPositions.has(buttonPosition);

      const isPressed =
        bodyPositions.includes(buttonPosition) ||
        currentPosition === buttonPosition;

      if (!wasPressed && isPressed) {
        playSound("buttonPress");
      } else if (wasPressed && !isPressed) {
        playSound("buttonRelease");
      }
    }

    const boardRendered = renderBoard({
      board,
      boardSize,
      bodyPositions,
      applePosition,
      tileArray,
      currentPosition,
      borderPositions,
      interval,
      direction,
      levelClearPoints,
      totalPoints,
      luck,
      level,
      average,
      globalScores,
    });

    if (boardRendered === false) {
      gameStarted = false;
      controlSwitch.disabled = false;
      return;
    }

    const isLevelClear = tileArray.every((tile) => {
      return bodyPositions.includes(tile);
    });

    if (isLevelClear) {
      clearInterval(interval);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const result = levelClear({
            levelClearPoints,
            totalPoints,
            boardSize,
            currentPosition,
            startPosition,
            resetBoard,
            snakeStartLength,
            borderPositions,
            bodyPositions,
            level,
            levelPoints,
            averageArray,
            average,
          });

          tileArray = result.tileArray;
          level = result.level;
          totalPoints = result.totalPoints;
          average = result.average;
        });
      });

      return;
    }

    directionChange = false;
  }, 200);

  bodyPositions.unshift(currentPosition);
});

document.addEventListener("keydown", (event) => {
  if (gameStarted === true) {
    const key = event.code;

    const controls =
      controlScheme === "arrows"
        ? {
            up: "ArrowUp",
            down: "ArrowDown",
            left: "ArrowLeft",
            right: "ArrowRight",
          }
        : {
            up: "KeyW",
            down: "KeyS",
            left: "KeyA",
            right: "KeyD",
          };

    if (Object.values(controls).includes(key)) {
      event.preventDefault();
    }

    if (key === controls.up) {
      if (direction !== "down" && !directionChange) {
        direction = "up";
        directionChange = true;
      }
    }

    if (key === controls.down) {
      if (direction !== "up" && !directionChange) {
        direction = "down";
        directionChange = true;
      }
    }

    if (key === controls.right) {
      if (direction !== "left" && !directionChange) {
        direction = "right";
        directionChange = true;
      }
    }

    if (key === controls.left) {
      if (direction !== "right" && !directionChange) {
        direction = "left";
        directionChange = true;
      }
    }
  }
});
