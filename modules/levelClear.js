import randomTiles from "./randomTiles.js";
import avgScore from "./avgScore.js";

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
  levelPoints,
  averageArray,
  average,
}) {
  levelPoints = totalPoints;
  totalPoints = totalPoints + levelClearPoints;

  const levelClearCard = document.createElement("div");
  levelClearCard.className = "gameCard";
  document.body.appendChild(levelClearCard);

  levelClearCard.innerHTML = `
  Level ${level} cleared! <br>
  Current balance: $${levelPoints}`;

  averageArray.push(levelPoints);
  const result = avgScore({
    totalPoints,
    level,
    levelPoints,
    average,
    averageArray,
  });

  average = result.average;

  level++;

  score.innerHTML = `Current balance: ${totalPoints} Level: ${level}`;

  resetBoard(false, snakeStartLength, startPosition, [], "right", 0);

  return {
    tileArray: randomTiles({ borderPositions, bodyPositions, level }),
    level: level,
    totalPoints,
    levelPoints,
    average,
  };
}
