/* Mirrors game/rules.gd: freestyle 15×15 gomoku. */
export function createGomoku() {
  const size = 15;
  const cells = Array(size * size).fill(0);
  const state = {cells, turn: 1, winner: 0, moves: 0, last: null, line: []};
  function at(x, y) {
    return x >= 0 && x < size && y >= 0 && y < size ? cells[y * size + x] : -1;
  }
  function play(x, y, player) {
    if (state.winner || player !== state.turn || at(x, y) !== 0) return false;
    cells[y * size + x] = player;
    state.moves++;
    state.last = [x, y];
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const line = [[x, y]];
      for (const sign of [-1, 1]) {
        let px = x + dx * sign;
        let py = y + dy * sign;
        while (at(px, py) === player) {
          line.push([px, py]);
          px += dx * sign;
          py += dy * sign;
        }
      }
      if (line.length >= 5) {
        state.winner = player;
        state.line = line;
        return true;
      }
    }
    if (state.moves === size * size) state.winner = 3;
    else state.turn = 3 - state.turn;
    return true;
  }
  return {state, play};
}
