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
  levelClearCard.className = "gameCard levelClear";
  document.querySelector(".boardScreen").appendChild(levelClearCard);

  levelClearCard.innerHTML = `
  <h2>LEVEL ${level} CLEARED!</h2>

  <p>CURRENT BALANCE</p>

  <div class="levelBalance">
    <span class="animatedCoin" role="img" aria-label="Coins"></span>
    <span>x ${totalPoints}</span>
  </div>

  <button class="gameActionButton" id="nextLevel">
    NEXT LEVEL
  </button>
`;

  levelClearCard.querySelector("#nextLevel").addEventListener("click", () => {
    levelClearCard.remove();
    document.getElementById("button").click();
  });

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

  document.getElementById("currentLevel").textContent = level;
  document.getElementById("coinCount").textContent = totalPoints;

  resetBoard(false, snakeStartLength, startPosition, [], "right", 0);

  return {
    tileArray: randomTiles({ borderPositions, bodyPositions, level }),
    level: level,
    totalPoints,
    levelPoints,
    average,
  };
}
