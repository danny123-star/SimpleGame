(function (global) {
  'use strict';

  const GameLogic = global.TicTacToe.GameLogic;

  const DIFFICULTIES = Object.freeze(['easy', 'medium', 'difficult']);

  function pickRandom(items, rng) {
    const index = Math.floor(rng() * items.length);
    return items[Math.min(index, items.length - 1)];
  }

  function findImmediateWinningMove(board, mark) {
    const lines = GameLogic.WINNING_LINES;
    for (let i = 0; i < lines.length; i += 1) {
      const [a, b, c] = lines[i];
      const cells = [board[a], board[b], board[c]];
      let markCount = 0;
      let emptyIndex = -1;

      for (let j = 0; j < 3; j += 1) {
        if (cells[j] === mark) {
          markCount += 1;
        } else if (cells[j] === null) {
          emptyIndex = lines[i][j];
        }
      }

      if (markCount === 2 && emptyIndex !== -1) {
        return emptyIndex;
      }
    }
    return null;
  }

  function minimax(board, depth, isMaximizing, alpha, beta, aiMark, humanMark) {
    const outcome = GameLogic.checkOutcome(board);
    if (outcome.status === 'win') {
      return outcome.winner === aiMark ? 10 - depth : depth - 10;
    }
    if (outcome.status === 'draw') {
      return 0;
    }

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < 9; i += 1) {
        if (board[i] === null) {
          board[i] = aiMark;
          const score = minimax(board, depth + 1, false, alpha, beta, aiMark, humanMark);
          board[i] = null;
          if (score > best) {
            best = score;
          }
          if (best > alpha) {
            alpha = best;
          }
          if (beta <= alpha) {
            break;
          }
        }
      }
      return best;
    }

    let best = Infinity;
    for (let i = 0; i < 9; i += 1) {
      if (board[i] === null) {
        board[i] = humanMark;
        const score = minimax(board, depth + 1, true, alpha, beta, aiMark, humanMark);
        board[i] = null;
        if (score < best) {
          best = score;
        }
        if (best < beta) {
          beta = best;
        }
        if (beta <= alpha) {
          break;
        }
      }
    }
    return best;
  }

  function getBestMovesMinimax(board, aiMark, humanMark) {
    const available = GameLogic.getAvailableMoves(board);
    if (available.length === 0) {
      return [];
    }

    // Fast path for empty board: corners and center are all optimal opening moves
    if (available.length === 9) {
      return [0, 2, 4, 6, 8];
    }

    const workingBoard = board.slice();
    let bestScore = -Infinity;
    let bestMoves = [];

    for (let i = 0; i < available.length; i += 1) {
      const idx = available[i];
      workingBoard[idx] = aiMark;
      const score = minimax(workingBoard, 1, false, -Infinity, Infinity, aiMark, humanMark);
      workingBoard[idx] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMoves = [idx];
      } else if (score === bestScore) {
        bestMoves.push(idx);
      }
    }

    return bestMoves;
  }

  function chooseMove(board, difficulty, aiMark, humanMark, rng) {
    const randomFn = typeof rng === 'function' ? rng : Math.random;
    const ai = aiMark || GameLogic.AI;
    const human = humanMark || GameLogic.HUMAN;
    const available = GameLogic.getAvailableMoves(board);

    if (available.length === 0) {
      return null;
    }

    if (difficulty === 'easy') {
      const winMove = findImmediateWinningMove(board, ai);
      if (winMove !== null && randomFn() < 0.15) {
        return winMove;
      }
      return pickRandom(available, randomFn);
    }

    if (difficulty === 'medium') {
      const winMove = findImmediateWinningMove(board, ai);
      if (winMove !== null) {
        return winMove;
      }

      const blockMove = findImmediateWinningMove(board, human);
      if (blockMove !== null && randomFn() < 0.8) {
        return blockMove;
      }

      if (randomFn() < 0.5) {
        const bestMoves = getBestMovesMinimax(board, ai, human);
        return pickRandom(bestMoves, randomFn);
      }
      return pickRandom(available, randomFn);
    }

    // Default / 'difficult': unbeatable depth-scored Minimax with random optimal tie-breaking
    const bestMoves = getBestMovesMinimax(board, ai, human);
    return pickRandom(bestMoves, randomFn);
  }

  global.TicTacToe = global.TicTacToe || {};
  global.TicTacToe.AI = {
    DIFFICULTIES,
    findImmediateWinningMove,
    getBestMovesMinimax,
    chooseMove,
  };
})(window);
