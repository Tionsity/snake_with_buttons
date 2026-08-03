export default function gameOver({ level, average }) {
  const gameOverCard = document.createElement("div");
  gameOverCard.className = "gameCard";
  document.body.appendChild(gameOverCard);

  gameOverCard.innerHTML = `
    And with that, the game is over <br>
    You reached level ${level} <br>`;

  if (level > 1) {
    gameOverCard.innerHTML =
      gameOverCard.innerHTML +
      `<br> Your average level balance was ${average} <input>HEJ</input>`;
  }
}
