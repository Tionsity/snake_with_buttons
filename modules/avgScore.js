export default function avgScore({
  level,
  totalPoints,
  levelPoints,
  average,
  averageArray,
}) {
  average =
    averageArray.reduce((acc, num) => acc + num, 0) / averageArray.length;

  average = average.toFixed(2);

  console.log(
    `Average: ${average} Level: ${level} Level points: ${levelPoints}`,
  );

  return {
    average,
  };
}
