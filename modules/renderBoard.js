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
  globalScores,
}) {
  board.innerHTML = "";

  if (
    bodyPositions.slice(1).includes(currentPosition) ||
    borderPositions.includes(currentPosition) ||
    totalPoints <= 0
  ) {
    clearInterval(interval);

    const reason = totalPoints <= 0 ? "broke" : "bonk";

    gameOver({
      level,
      average,
      globalScores,
      reason,
    });

    return false;
  }

  for (let i = 0; i < boardSize; i++) {
    const tile = document.createElement("div");
    tile.className = "tile";

    if (i === applePosition && i !== currentPosition) {
      if (luck === 1) {
        tile.classList.add("coinTile");
        tile.style.animationDelay = `-${performance.now() % 2300}ms`;
      } else {
        tile.style.backgroundImage = `url("./sprites/apple.svg")`;
      }
    }

    for (let j = 0; j < tileArray.length; j++) {
      if (i === tileArray[j]) {
        const isPressed = bodyPositions.includes(i) || i === currentPosition;

        tile.style.backgroundImage = isPressed
          ? `url("./sprites/button_pressed.svg")`
          : `url("./sprites/button.svg")`;
      }
    }

    if (borderPositions.includes(i)) {
      tile.style.backgroundImage = `url("./sprites/tile_filled.svg")`;
    }

    for (let j = 0; j < bodyPositions.length; j++) {
      if (i === bodyPositions[j] && i !== currentPosition) {
        const sprite = document.createElement("div");

        sprite.className = "snakeBodySprite";

        tile.appendChild(sprite);

        const previousPosition =
          j === 0 ? currentPosition : bodyPositions[j - 1];

        const nextPosition = bodyPositions[j + 1];

        const connections = [previousPosition - i, nextPosition - i];

        const up = connections.includes(-20);
        const down = connections.includes(20);
        const left = connections.includes(-1);
        const right = connections.includes(1);

        if (j === bodyPositions.length - 1) {
          sprite.style.backgroundImage = `url("./sprites/tail.svg")`;

          if (right) {
            sprite.style.transform = "rotate(0deg)";
          } else if (down) {
            sprite.style.transform = "rotate(90deg)";
          } else if (left) {
            sprite.style.transform = "rotate(180deg)";
          } else if (up) {
            sprite.style.transform = "rotate(270deg)";
          }

          continue;
        }

        sprite.style.backgroundImage = `url("./sprites/snake_body.svg")`;

        if (right && down) {
          sprite.style.backgroundImage = `url("./sprites/snake_body_corner.svg")`;

          sprite.style.transform = "rotate(0deg)";
        } else if (down && left) {
          sprite.style.backgroundImage = `url("./sprites/snake_body_corner.svg")`;

          sprite.style.transform = "rotate(90deg)";
        } else if (left && up) {
          sprite.style.backgroundImage = `url("./sprites/snake_body_corner.svg")`;

          sprite.style.transform = "rotate(180deg)";
        } else if (up && right) {
          sprite.style.backgroundImage = `url("./sprites/snake_body_corner.svg")`;

          sprite.style.transform = "rotate(270deg)";
        } else if (up || down) {
          sprite.style.transform = "rotate(90deg)";
        } else {
          sprite.style.transform = "rotate(0deg)";
        }
      }
    }

    if (i === currentPosition) {
      const sprite = document.createElement("div");

      sprite.className = "snakeBodySprite";

      tile.appendChild(sprite);

      let mouthOpen = false;

      if (direction === "right") {
        mouthOpen = currentPosition === applePosition - 1;

        sprite.style.transform = "rotate(0deg)";
      }

      if (direction === "up") {
        mouthOpen = currentPosition === applePosition + 20;

        sprite.style.transform = "rotate(-90deg)";
      }

      if (direction === "down") {
        mouthOpen = currentPosition === applePosition - 20;

        sprite.style.transform = "rotate(90deg)";
      }

      if (direction === "left") {
        mouthOpen = currentPosition === applePosition + 1;

        sprite.style.transform = "scaleX(-1)";
      }

      sprite.style.backgroundImage = mouthOpen
        ? `url("./sprites/snake_head_open.svg")`
        : `url("./sprites/snake_head_idle.svg")`;
    }

    board.appendChild(tile);
  }
}
