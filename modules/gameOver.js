import highScoreForm from "./highScoreForm.js";
import playSound from "./soundEffects.js";

export default function gameOver({ level, average, globalScores, reason }) {
  playSound("gameOver");

  const gameOverCard = document.createElement("div");
  gameOverCard.className = "gameCard";

  document.querySelector(".boardScreen").appendChild(gameOverCard);

  const newLevel = level;
  const newAverage = Number(average);

  const bestLevel = Number(localStorage.getItem("bestLevel"));
  const bestAverage = Number(localStorage.getItem("bestAverage"));

  function addReasonStamp() {
    const reasonStamp = document.createElement("div");

    reasonStamp.className = "gameOverReason";

    reasonStamp.textContent =
      reason === "broke" ? "YOU'RE BROKE!" : "YOU BONKED YOUR HEAD!";

    gameOverCard.appendChild(reasonStamp);
  }

  if (
    level > 1 &&
    (newLevel > bestLevel ||
      (newLevel === bestLevel && newAverage > bestAverage))
  ) {
    localStorage.setItem("bestLevel", newLevel);
    localStorage.setItem("bestAverage", newAverage);
  }

  let ranking = null;

  if (level > 1 && Array.isArray(globalScores)) {
    const betterScores = globalScores.filter(
      ([savedLevel, savedAverage]) =>
        savedLevel > level ||
        (savedLevel === level && savedAverage > newAverage),
    ).length;

    const equalScores = globalScores.filter(
      ([savedLevel, savedAverage]) =>
        savedLevel === level && savedAverage === newAverage,
    ).length;

    ranking = betterScores + 1;

    if (ranking <= 3) {
      ranking += equalScores;
    }
  }

  let savedScorePromise = null;

  function saveScore() {
    if (level <= 1) {
      return Promise.resolve(null);
    }

    if (!savedScorePromise) {
      savedScorePromise = fetch("http://localhost:3001/api/scores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          level,
          average: newAverage,
        }),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
          }

          return response.json();
        })
        .catch((error) => {
          savedScorePromise = null;
          throw error;
        });
    }

    return savedScorePromise;
  }

  gameOverCard.addEventListener("click", async (event) => {
    const newGameButton = event.target.closest("#newGame");

    if (!newGameButton || newGameButton.disabled) {
      return;
    }

    const buttons = gameOverCard.querySelectorAll("button");

    buttons.forEach((button) => {
      button.disabled = true;
    });

    try {
      await saveScore();

      window.location.reload();
    } catch (error) {
      console.error("Could not save result:", error);

      alert("Could not save your result. Please try again.");

      buttons.forEach((button) => {
        button.disabled = false;
      });
    }
  });

  if (level === 1) {
    gameOverCard.innerHTML = `
      <h2>And with that, the game is over!</h2>

      <p>You reached level ${level}.</p>

      <button class="gameActionButton" id="newGame">
        NEW GAME
      </button>
    `;

    addReasonStamp();

    return;
  }

  gameOverCard.innerHTML = `
    <h2>And with that, the game is over!</h2>

    <p>Your final score:
      <span class="displayScore">${level}/${average}</span>
    </p>

    ${
      ranking !== null
        ? `<p>This ranks you #${ranking} in the whole world!</p>`
        : `<p>Global ranking unavailable.</p>`
    }

    <button class="gameActionButton" id="newGame">
      NEW GAME
    </button>
  `;

  if (ranking !== null && ranking <= 3) {
    highScoreForm(gameOverCard, saveScore);
  }

  addReasonStamp();
}
