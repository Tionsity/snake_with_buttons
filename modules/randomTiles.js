export default function randomTiles({ borderPositions, bodyPositions, level }) {
  let tilePosition;
  let tileArray = [];
  let amount = 1 + level;
  for (let i = 0; i < amount; i++) {
    do {
      tilePosition = Math.floor(Math.random() * 400);
    } while (
      bodyPositions.includes(tilePosition) ||
      borderPositions.includes(tilePosition)
    );
    tileArray.push(tilePosition);
  }
  return tileArray;
}
