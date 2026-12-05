/* The board orientation, komi, superko and threefold draws match game/rules. */
(() => {
  function go() {
    const size = 19, cells = Array(size * size).fill(0);
    const history = new Set([cells.join('')]);
    const neighbors = cells.map((_, i) => {
      const adjacent = [];
      if (i % size) adjacent.push(i - 1);
      if (i % size < size - 1) adjacent.push(i + 1);
      if (i >= size) adjacent.push(i - size);
      if (i < size * (size - 1)) adjacent.push(i + size);
      return adjacent;
    });

    function region(board, start) {
      const owner = board[start], points = new Set([start]), border = new Set();
      const pending = [start];
      while (pending.length) {
        for (const next of neighbors[pending.pop()]) {
          if (board[next] !== owner) border.add(board[next]);
          else if (!points.has(next)) {
            points.add(next);
            pending.push(next);
          }
        }
      }
      return {points, border};
    }

    function simulate(at, player) {
      if (!Number.isInteger(at) || at<0 || at>=cells.length || cells[at]!==0) return null;
      const trial=cells.slice();trial[at]=player;let removed=0;
      for(const next of neighbors[at]){
        if(trial[next]!==3-player)continue;
        const group=region(trial,next);
        if(!group.border.has(0)){for(const point of group.points)trial[point]=0;removed+=group.points.size;}
      }
      const group=region(trial,at), liberties=new Set();
      for(const point of group.points)for(const next of neighbors[point])if(trial[next]===0)liberties.add(next);
      if(!liberties.size||history.has(trial.join('')))return null;
      return {board:trial,removed,liberties:liberties.size};
    }

    function score() {
      const scores = [0, 7.5], visited = new Set();
      for (let i = 0; i < cells.length; i++) {
        if (cells[i]) scores[cells[i] - 1]++;
        else if (!visited.has(i)) {
          const {points, border} = region(cells, i);
          points.forEach(p => visited.add(p));
          if (border.size === 1) scores[[...border][0] - 1] += points.size;
        }
      }
      return scores;
    }

    return {
      width: size, height: size, cells, turn: 1, winner: 0,
      passes: 0, moves: 0, captures: [0, 0], scores: [0, 0], simulate,
      act(action) {
        if (this.winner || !action) return false;
        if (action.pass === true) {
          if (++this.passes === 2) {
            this.scores = score();
            this.winner = this.scores[0] > this.scores[1] ? 1 : 2;
          }
        } else {
          const at = action.cell;
          const trial=simulate(at,this.turn);
          if(!trial)return false;
          history.add(trial.board.join(''));
          trial.board.forEach((value, i) => { cells[i] = value; });
          this.captures[this.turn - 1] += trial.removed;
          this.passes = 0;
        }
        this.moves++;
        if (!this.winner) this.turn = 3 - this.turn;
        return true;
      }
    };
  }

  function xiangqi() {
    const width = 9, height = 10, cells = Array(90).fill(0);
    const back = [5, 4, 3, 2, 1, 2, 3, 4, 5];
    back.forEach((piece, x) => { cells[x] = -piece; cells[81+x] = piece; });
    for (const x of [1, 7]) { cells[18+x] = -6; cells[63+x] = 6; }
    for (const x of [0, 2, 4, 6, 8]) { cells[27+x] = -7; cells[54+x] = 7; }
    const labels = ['', '帅仕相马车炮兵', '将士象马车炮卒'];
    const history = new Map([[cells.join(',') + ':1', 1]]);
    const side = at => cells[at] > 0 ? 1 : cells[at] < 0 ? 2 : 0;
    function between(from, to, step) {
      let count = 0;
      for (let i = from + step; i !== to; i += step) if (cells[i]) count++;
      return count;
    }
    function canReach(from, to, player) {
      if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from >= 90 ||
          to < 0 || to >= 90 || side(from) !== player || side(to) === player) return false;
      const x = to % width, y = Math.floor(to / width);
      const fromY = Math.floor(from / width);
      const dx = x - from % width, dy = y - fromY;
      const ax = Math.abs(dx), ay = Math.abs(dy);
      const palace = x >= 3 && x <= 5 && (player === 1 ? y >= 7 : y <= 2);
      const step = dx ? Math.sign(dx) : Math.sign(dy) * width;
      switch (Math.abs(cells[from])) {
        case 1:
          if (Math.abs(cells[to]) === 1 && dx === 0) return between(from, to, step) === 0;
          return ax + ay === 1 && palace;
        case 2: return ax === 1 && ay === 1 && palace;
        case 3: return ax === 2 && ay === 2 && (player === 1 ? y >= 5 : y <= 4) && !cells[(from + to) / 2];
        case 4: return (ax === 2 && ay === 1 && !cells[from + Math.sign(dx)]) ||
                       (ay === 2 && ax === 1 && !cells[from + width * Math.sign(dy)]);
        case 5: return (!dx || !dy) && between(from, to, step) === 0;
        case 6: return (!dx || !dy) && between(from, to, step) === (cells[to] ? 1 : 0);
        case 7: return (!dx && dy === (player === 1 ? -1 : 1)) ||
                       (!dy && ax === 1 && (player === 1 ? fromY <= 4 : fromY >= 5));
        default: return false;
      }
    }
    function inCheck(player) {
      const king = cells.indexOf(player === 1 ? 1 : -1);
      return king < 0 || cells.some((_, from) => canReach(from, king, 3-player));
    }
    function canMove(from, to, player) {
      if (!canReach(from, to, player)) return false;
      const captured = cells[to];
      cells[to] = cells[from]; cells[from] = 0;
      const safe = !inCheck(player);
      cells[from] = cells[to]; cells[to] = captured;
      return safe;
    }
    return {
      width, height, cells, side, turn: 1, winner: 0, moves: 0, lastFrom: null, inCheck, canMove,
      analyze(from,to,player){
        if(!canMove(from,to,player))return null;
        const piece=cells[from],captured=cells[to];
        cells[to]=piece;cells[from]=0;
        const check=inCheck(3-player);
        const threatened=cells.some((_,i)=>side(i)===3-player&&canReach(i,to,3-player));
        cells[from]=piece;cells[to]=captured;
        return {piece,captured,check,threatened};
      },
      label(i) { return side(i) ? labels[side(i)][Math.abs(cells[i])-1] : ''; },
      act(action) {
        if (this.winner || !action || !canMove(action.from, action.cell, this.turn)) return false;
        const previous = this.turn, captured = cells[action.cell];
        cells[action.cell] = cells[action.from]; cells[action.from] = 0;
        this.lastFrom=action.from;this.moves++;
        this.turn = 3 - previous;
        if (Math.abs(captured) === 1 || !cells.some((_, from) => side(from) === this.turn &&
            cells.some((_, to) => canMove(from, to, this.turn)))) this.winner = previous;
        else {
          const key = cells.join(',') + ':' + this.turn;
          const repetitions = (history.get(key) || 0) + 1;
          history.set(key, repetitions);
          if (repetitions === 3) this.winner = 3;
        }
        return true;
      }
    };
  }
  window.ClassicRules = {go, xiangqi};
})();
