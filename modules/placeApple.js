export default function placeApple(bodyPositions, borderPositions, tileArray) {
  let applePosition;
  let luck;
  do {
    applePosition = Math.floor(Math.random() * 400);
    luck = Math.floor(Math.random() * 18);
    console.log(luck);
  } while (
    bodyPositions.includes(applePosition) ||
    borderPositions.includes(applePosition) ||
    tileArray.includes(applePosition)
  );
  return {
    applePosition,
    luck,
  };
}
