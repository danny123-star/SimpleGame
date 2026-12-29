(function (global) {
  'use strict';

  const HUMAN = 'X';
  const AI = 'O';

  const WINNING_LINES = Object.freeze([
    Object.freeze([0, 1, 2]),
    Object.freeze([3, 4, 5]),
    Object.freeze([6, 7, 8]),
    Object.freeze([0, 3, 6]),
    Object.freeze([1, 4, 7]),
    Object.freeze([2, 5, 8]),
    Object.freeze([0, 4, 8]),
    Object.freeze([2, 4, 6]),
  ]);

  function createBoard() {
    return Array(9).fill(null);
  }

  function getAvailableMoves(board) {
    const moves = [];
    for (let i = 0; i < board.length; i += 1) {
      if (board[i] === null) {
        moves.push(i);
      }
    }
    return moves;
  }

  function isBoardFull(board) {
    for (let i = 0; i < board.length; i += 1) {
      if (board[i] === null) {
        return false;
      }
    }
    return true;
  }

  function checkOutcome(board) {
    for (let i = 0; i < WINNING_LINES.length; i += 1) {
      const line = WINNING_LINES[i];
      const a = board[line[0]];
      if (a && a === board[line[1]] && a === board[line[2]]) {
        return {
          status: 'win',
          winner: a,
          line: [line[0], line[1], line[2]],
        };
      }
    }

    if (isBoardFull(board)) {
      return {
        status: 'draw',
        winner: null,
        line: null,
      };
    }

    return {
      status: 'ongoing',
      winner: null,
      line: null,
    };
  }

  global.TicTacToe = global.TicTacToe || {};
  global.TicTacToe.GameLogic = {
    HUMAN,
    AI,
    WINNING_LINES,
    createBoard,
    getAvailableMoves,
    isBoardFull,
    checkOutcome,
  };
})(window);
