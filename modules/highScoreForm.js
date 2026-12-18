export default function highScoreForm(gameOverCard, saveScore) {
  gameOverCard.innerHTML = `
    <h3>Way to go, Donnie! You're throwing rocks tonight!</h3>

    <h4>You ranked in the top 3</h4>

    Please enter your details if you want to be shown on the high-score!

    <form id="highScoreForm">

      <div class="emailLabel">
        <label for="highScoreEmail">E-mail</label>

        <button
          type="button"
          class="infoButton"
          aria-label="Why do we need your email?"
          aria-expanded="false"
          aria-controls="emailInfo"
        >ⓘ</button>
      </div>

      <p id="emailInfo" hidden>
        Because the internet is the internet, we need to review your name
        and link before publishing them. We <i>only</i> use your email address
        to contact you about your submission. Your email will not
        be displayed on the highscore list.
      </p>

      <input id="highScoreEmail" placeholder="your@email.com">

      <label for="highScoreName">Name</label>

      <input id="highScoreName" placeholder="Your Name">

      <label for="highScoreLink">Link (Optional)</label>

      <input id="highScoreLink" placeholder="Link to your site">

      <button type="submit">Submit for review</button>

    </form>

    <button class="gameActionButton" id="newGame">
      NEW GAME
    </button>
  `;

  const form = document.getElementById("highScoreForm");
  const emailInput = document.getElementById("highScoreEmail");
  const nameInput = document.getElementById("highScoreName");
  const linkInput = document.getElementById("highScoreLink");

  // E-mail information

  const infoButton = form.querySelector(".infoButton");
  const emailInfo = form.querySelector("#emailInfo");

  infoButton.addEventListener("click", () => {
    emailInfo.hidden = !emailInfo.hidden;

    infoButton.setAttribute("aria-expanded", String(!emailInfo.hidden));
  });

  // Submit highscore

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const buttons = gameOverCard.querySelectorAll("button");

    buttons.forEach((button) => {
      button.disabled = true;
    });

    try {
      // Save the score and receive its database ID

      const savedScore = await saveScore();
      const scoreId = savedScore.score._id;

      // Check if the player is still in the top 3

      if (savedScore.place > 3) {
        gameOverCard.innerHTML = `
          <h2>Your ranking has changed!</h2>

          <p>Another result has placed you outside the top 3.</p>

          <p>Your result has been saved.</p>

          <button class="gameActionButton" id="newGame">
            NEW GAME
          </button>
        `;

        return;
      }

      const response = await fetch("http://localhost:3001/api/highscore", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          scoreId,
          email: emailInput.value,
          name: nameInput.value,
          link: linkInput.value,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      gameOverCard.innerHTML = `
        <h2>Heck ya!</h2>

        <p>Your highscore has been submitted for review!</p>

        <p>Thank you for playing!</p>

        <button class="gameActionButton" id="newGame">
          NEW GAME
        </button>
      `;
    } catch (error) {
      console.error("Could not submit highscore:", error);

      alert("Could not submit your highscore. Please try again.");

      buttons.forEach((button) => {
        button.disabled = false;
      });
    }
  });
}
