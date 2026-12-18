const sounds = {
  buttonPress: new Audio("./sound/button_press.mp3"),
  buttonRelease: new Audio("./sound/button_release.mp3"),
  coin: new Audio("./sound/coin.mp3"),
  eat: new Audio("./sound/eat.mp3"),
  gameOver: new Audio("./sound/game_over.mp3"),
};

export default function playSound(soundName) {
  const sound = sounds[soundName];

  if (!sound) {
    return;
  }

  sound.currentTime = 0;

  sound.play().catch((error) => {
    console.error("Could not play sound:", error);
  });
}
