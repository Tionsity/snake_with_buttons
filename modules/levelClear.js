import randomTiles from "./randomTiles.js";

export default function levelClear({
  levelClearPoints,
  totalPoints,
  boardSize,
  currentPosition,
  startPosition,
  setGameStarted,
  resetBoard,
  snakeStartLength,
  borderPositions,
  bodyPositions,
  level,
}) {
  totalPoints = totalPoints + levelClearPoints;
  alert(`You did it! Here is your score: ${totalPoints}`);

  level++;

  score.innerHTML = `Current balance: ${totalPoints} Level: ${level}`;

  resetBoard(false, snakeStartLength, startPosition, [], "right", 0);

  return {
    tileArray: randomTiles({ borderPositions, bodyPositions, level }),
    level: level,
    totalPoints,
  };
}
