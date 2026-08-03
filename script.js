import placeApple from "./modules/placeApple.js";
import gameOver from "./modules/gameOver.js";
import renderBoard from "./modules/renderBoard.js?v=39";
import randomTiles from "./modules/randomTiles.js";
import levelClear from "./modules/levelClear.js";
import avgScore from "./modules/avgScore.js";

const button = document.getElementById("button");
const board = document.getElementById("board");
const score = document.getElementById("score");

const boardSize = 400;
const startPosition = 206;
const snakeStartLength = 4;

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

score.innerHTML = `Current balance: ${totalPoints} Level: ${level}`;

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

  for (let i = 1; i < currentSnakeLength; i++) {
    bodyPositions.push(startPosition - i);
  }
}

for (let i = 0; i <= boardSize; i++) {
  if (i <= 19 || i >= 380) {
    borderPositions.push(i);
  }
  if (i % 20 === 19 || i % 20 === 0) {
    borderPositions.push(i);
  }
}

let tileArray = randomTiles({ borderPositions, bodyPositions, level });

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
  average,
});

button.addEventListener("click", () => {
  if (!gameStarted) {
    gameStarted = true;
    interval = setInterval(async () => {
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
          console.log("YA!");
          totalPoints = totalPoints + 10;
        } else {
          currentSnakeLength++;
          totalPoints--;
          bodyPositions.push(currentPosition);
        }
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const result = placeApple(
              bodyPositions,
              borderPositions,
              tileArray,
            );

            applePosition = result.applePosition;
            luck = result.luck;
          });
        });
        score.innerHTML = `Current balance: ${totalPoints} Level: ${level}`;
      }
      bodyPositions.unshift(currentPosition);
      bodyPositions.pop();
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
      });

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
  }
});

document.addEventListener("keydown", (event) => {
  if (gameStarted === true) {
    if (event.key === "p") {
      const levelResult = levelClear({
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
      tileArray = levelResult.tileArray;
      level = levelResult.level;
      totalPoints = levelResult.totalPoints;
      average = levelResult.average;

      clearInterval(interval);
    }
    if (event.key === "w") {
      if (direction != "down" && !directionChange) {
        direction = "up";
        directionChange = true;
      }
    }
    if (event.key === "s") {
      if (direction != "up" && !directionChange) {
        direction = "down";
        directionChange = true;
      }
    }
    if (event.key === "d") {
      if (direction != "left" && !directionChange) {
        direction = "right";
        directionChange = true;
      }
    }
    if (event.key === "a") {
      if (direction != "right" && !directionChange) {
        direction = "left";
        directionChange = true;
      }
    }
  }
});
