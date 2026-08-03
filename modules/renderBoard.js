import gameOver from "./gameOver.js";
import levelClear from "./levelClear.js";
import avgScore from "./avgScore.js";

export default function renderBoard({
  boardSize,
  board,
  bodyPositions,
  borderPositions,
  currentPosition,
  applePosition,
  tileArray,
  interval,
  direction,
  points,
  levelClearPoints,
  totalPoints,
  tile,
  luck,
  level,
  average,
}) {
  board.innerHTML = "";
  for (let i = 0; i < boardSize; i++) {
    const tile = document.createElement("div");
    tile.className = "tile";
    //tile.innerText = i;
    if (i === applePosition) {
      if (luck === 1) {
        tile.style.backgroundImage = `url("./sprites/dollar.svg")`;
      } else {
        tile.style.backgroundImage = `url("./sprites/apple.svg")`;
      }
    }
    for (let j = 0; j < tileArray.length; j++) {
      if (i === tileArray[j]) {
        tile.style.backgroundImage = `url("./sprites/button.svg")`;
      }
    }
    for (let j = 0; j < bodyPositions.length; j++) {
      if (i === bodyPositions[j]) {
        tile.style.backgroundImage = `url("./sprites/snake_body.svg")`;
      }
    }
    if (
      bodyPositions.slice(1).includes(currentPosition) ||
      borderPositions.includes(currentPosition) ||
      totalPoints <= 0
    ) {
      clearInterval(interval);
      gameOver({ level, average });
      return;
    }
    if (borderPositions.includes(i)) {
      tile.style.backgroundImage = `url("./sprites/tile_filled.svg")`;
    }
    board.appendChild(tile);

    if (direction === "right") {
      if (i === currentPosition) {
        if (currentPosition === applePosition - 1) {
          tile.style.backgroundImage = `url("./sprites/snake_head_open.svg")`;
        } else {
          tile.style.backgroundImage = `url("./sprites/snake_head_idle.svg")`;
        }
      }
    }
    if (direction === "up") {
      if (i === currentPosition) {
        if (currentPosition === applePosition + 20) {
          tile.style.backgroundImage = `url("./sprites/snake_head_open.svg")`;
          tile.style.transform = "rotate(-90deg)";
        } else {
          tile.style.backgroundImage = `url("./sprites/snake_head_idle.svg")`;
          tile.style.transform = "rotate(-90deg)";
        }
      }
    }
    if (direction === "down") {
      if (i === currentPosition) {
        if (currentPosition === applePosition - 20) {
          tile.style.backgroundImage = `url("./sprites/snake_head_open.svg")`;
          tile.style.transform = "rotate(90deg)";
        } else {
          tile.style.backgroundImage = `url("./sprites/snake_head_idle.svg")`;
          tile.style.transform = "rotate(90deg)";
        }
      }
    }
    if (direction === "left") {
      if (i === currentPosition) {
        if (currentPosition === applePosition + 1) {
          tile.style.backgroundImage = `url("./sprites/snake_head_open.svg")`;
          tile.style.transform = "scaleX(-1)";
        } else {
          tile.style.backgroundImage = `url("./sprites/snake_head_idle.svg")`;
          tile.style.transform = "scaleX(-1)";
        }
      }
    }
    board.appendChild(tile);
  }
}
