(function (global) {
  'use strict';

  const { GameLogic, AI, Audio: SoundFX, createConfettiEngine } = global.TicTacToe;

  const DIFFICULTY_STORAGE_KEY = 'neon_ttt_difficulty';
  const AI_DELAY_MS = 340;

  const DIFFICULTY_HINTS = {
    easy: 'Relaxed & playful — great for quick casual rounds',
    medium: 'Smart blocks & playful openings — challenging yet beatable',
    difficult: 'Unbeatable Minimax AI — play perfectly to force a draw',
  };

  const state = {
    board: GameLogic.createBoard(),
    difficulty: loadDifficulty(),
    isAiThinking: false,
    gameOver: false,
    winningLine: null,
    winner: null,
    roundToken: 0,
    aiTimerId: null,
    scores: {
      player: 0,
      draws: 0,
      ai: 0,
    },
  };

  // DOM References
  const boardFrame = document.getElementById('board-frame');
  const boardStage = document.getElementById('board-stage');
  const boardGrid = document.getElementById('board-grid');
  const cellButtons = Array.from(boardGrid.querySelectorAll('.cell'));
  const winLineSvg = document.getElementById('win-line-svg');
  const winLineEl = document.getElementById('win-line');
  const statusBanner = document.getElementById('status-banner');
  const statusText = document.getElementById('status-text');
  const scorePlayerEl = document.getElementById('score-player');
  const scoreDrawsEl = document.getElementById('score-draws');
  const scoreAiEl = document.getElementById('score-ai');
  const diffButtons = Array.from(document.querySelectorAll('.diff-btn'));
  const diffHintEl = document.getElementById('difficulty-hint');
  const muteBtn = document.getElementById('mute-btn');
  const muteLabel = document.getElementById('mute-label');
  const newRoundBtn = document.getElementById('new-round-btn');
  const resetScoreBtn = document.getElementById('reset-score-btn');
  const confetti = createConfettiEngine(document.getElementById('confetti-canvas'));

  function loadDifficulty() {
    try {
      const saved = global.localStorage.getItem(DIFFICULTY_STORAGE_KEY);
      if (AI.DIFFICULTIES.includes(saved)) {
        return saved;
      }
    } catch (_) {
      // Ignore storage errors
    }
    return 'medium';
  }

  function saveDifficulty(level) {
    try {
      global.localStorage.setItem(DIFFICULTY_STORAGE_KEY, level);
    } catch (_) {
      // Ignore storage errors
    }
  }

  function createMarkSvg(mark) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'mark-svg');
    svg.setAttribute('aria-hidden', 'true');

    if (mark === GameLogic.HUMAN) {
      const line1 = document.createElementNS(svgNS, 'line');
      line1.setAttribute('x1', '18');
      line1.setAttribute('y1', '18');
      line1.setAttribute('x2', '82');
      line1.setAttribute('y2', '82');
      line1.setAttribute('pathLength', '1');
      line1.setAttribute('class', 'mark-x-line');

      const line2 = document.createElementNS(svgNS, 'line');
      line2.setAttribute('x1', '82');
      line2.setAttribute('y1', '18');
      line2.setAttribute('x2', '18');
      line2.setAttribute('y2', '82');
      line2.setAttribute('pathLength', '1');
      line2.setAttribute('class', 'mark-x-line mark-x-line-2');

      svg.appendChild(line1);
      svg.appendChild(line2);
    } else {
      const circle = document.createElementNS(svgNS, 'circle');
      circle.setAttribute('cx', '50');
      circle.setAttribute('cy', '50');
      circle.setAttribute('r', '34');
      circle.setAttribute('pathLength', '1');
      circle.setAttribute('class', 'mark-o-circle');
      svg.appendChild(circle);
    }

    return svg;
  }

  function getCellCoordsLabel(index) {
    const row = Math.floor(index / 3) + 1;
    const col = (index % 3) + 1;
    return 'Row ' + row + ', Column ' + col;
  }

  function renderCell(index, mark) {
    const cell = cellButtons[index];
    cell.innerHTML = '';
    cell.classList.remove('is-occupied', 'is-winning-x', 'is-winning-o', 'is-dimmed');

    if (mark) {
      cell.appendChild(createMarkSvg(mark));
      cell.classList.add('is-occupied');
      cell.setAttribute('aria-label', getCellCoordsLabel(index) + ', ' + mark);
    } else {
      cell.setAttribute('aria-label', getCellCoordsLabel(index) + ', empty');
    }
  }

  function setStatus(variant, message) {
    statusBanner.className = 'status-banner status-' + variant;
    statusText.textContent = message;
  }

  function updateBoardInteractivity() {
    const playerCanAct = !state.gameOver && !state.isAiThinking;
    boardGrid.classList.toggle('player-turn', playerCanAct);
  }

  function hideWinLine() {
    winLineEl.classList.remove('is-visible', 'line-x', 'line-o');
  }

  function drawWinLine(line, winner, animate) {
    const stageRect = boardStage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    const startRect = cellButtons[line[0]].getBoundingClientRect();
    const endRect = cellButtons[line[2]].getBoundingClientRect();

    const cx1 = startRect.left + startRect.width / 2 - stageRect.left;
    const cy1 = startRect.top + startRect.height / 2 - stageRect.top;
    const cx2 = endRect.left + endRect.width / 2 - stageRect.left;
    const cy2 = endRect.top + endRect.height / 2 - stageRect.top;

    const dx = cx2 - cx1;
    const dy = cy2 - cy1;
    const dist = Math.hypot(dx, dy) || 1;
    const overhang = startRect.width * 0.2;

    const x1 = cx1 - (dx / dist) * overhang;
    const y1 = cy1 - (dy / dist) * overhang;
    const x2 = cx2 + (dx / dist) * overhang;
    const y2 = cy2 + (dy / dist) * overhang;

    winLineSvg.setAttribute('viewBox', '0 0 ' + stageRect.width + ' ' + stageRect.height);
    winLineEl.setAttribute('x1', x1.toFixed(1));
    winLineEl.setAttribute('y1', y1.toFixed(1));
    winLineEl.setAttribute('x2', x2.toFixed(1));
    winLineEl.setAttribute('y2', y2.toFixed(1));

    winLineEl.classList.remove('is-visible', 'line-x', 'line-o');
    if (animate) {
      // Force reflow so the stroke-draw animation replays cleanly
      void winLineEl.getBoundingClientRect();
    }
    winLineEl.classList.add(winner === GameLogic.HUMAN ? 'line-x' : 'line-o', 'is-visible');
  }

  function bumpScoreElement(el) {
    el.classList.remove('is-bumping');
    void el.offsetWidth;
    el.classList.add('is-bumping');
  }

  function renderScores(bumpedKey) {
    scorePlayerEl.textContent = String(state.scores.player);
    scoreDrawsEl.textContent = String(state.scores.draws);
    scoreAiEl.textContent = String(state.scores.ai);

    if (bumpedKey === 'player') bumpScoreElement(scorePlayerEl);
    if (bumpedKey === 'draws') bumpScoreElement(scoreDrawsEl);
    if (bumpedKey === 'ai') bumpScoreElement(scoreAiEl);
  }

  function syncMuteUI() {
    const isMuted = SoundFX.isMuted();
    muteBtn.classList.toggle('is-muted', isMuted);
    muteBtn.setAttribute('aria-pressed', String(isMuted));
    muteLabel.textContent = isMuted ? 'Muted' : 'SFX On';
  }

  function syncDifficultyUI() {
    diffButtons.forEach(function (btn) {
      const isActive = btn.dataset.difficulty === state.difficulty;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-checked', String(isActive));
    });
    diffHintEl.textContent = DIFFICULTY_HINTS[state.difficulty];
  }

  function cancelPendingAi() {
    state.roundToken += 1;
    if (state.aiTimerId !== null) {
      global.clearTimeout(state.aiTimerId);
      state.aiTimerId = null;
    }
    state.isAiThinking = false;
  }

  function finishRound(outcome) {
    state.gameOver = true;
    state.isAiThinking = false;
    state.winningLine = outcome.line;
    state.winner = outcome.winner;
    updateBoardInteractivity();

    if (outcome.status === 'win') {
      const isHumanWin = outcome.winner === GameLogic.HUMAN;
      const winClass = isHumanWin ? 'is-winning-x' : 'is-winning-o';

      cellButtons.forEach(function (cell, idx) {
        if (outcome.line.includes(idx)) {
          cell.classList.add(winClass);
        } else {
          cell.classList.add('is-dimmed');
        }
      });

      drawWinLine(outcome.line, outcome.winner, true);

      if (isHumanWin) {
        state.scores.player += 1;
        renderScores('player');
        boardFrame.classList.add('outcome-win');
        setStatus('win', 'You win! Nice play!');
        SoundFX.playWin();
        confetti.burst();
      } else {
        state.scores.ai += 1;
        renderScores('ai');
        boardFrame.classList.add('outcome-lose');
        setStatus('lose', 'AI wins this round!');
        SoundFX.playLose();
      }
      return;
    }

    // Draw
    state.scores.draws += 1;
    renderScores('draws');
    boardFrame.classList.add('outcome-draw');
    setStatus('draw', "It's a draw! Rematch?");
    SoundFX.playDraw();
  }

  function scheduleAiMove() {
    state.isAiThinking = true;
    updateBoardInteractivity();
    setStatus('ai', 'AI is thinking...');

    const expectedToken = state.roundToken;
    state.aiTimerId = global.setTimeout(function () {
      state.aiTimerId = null;
      if (expectedToken !== state.roundToken || state.gameOver) {
        return;
      }

      const moveIndex = AI.chooseMove(
        state.board,
        state.difficulty,
        GameLogic.AI,
        GameLogic.HUMAN
      );

      if (moveIndex === null || state.board[moveIndex] !== null) {
        state.isAiThinking = false;
        updateBoardInteractivity();
        return;
      }

      state.board[moveIndex] = GameLogic.AI;
      renderCell(moveIndex, GameLogic.AI);
      SoundFX.playPlaceO();

      const outcome = GameLogic.checkOutcome(state.board);
      if (outcome.status !== 'ongoing') {
        finishRound(outcome);
        return;
      }

      state.isAiThinking = false;
      updateBoardInteractivity();
      setStatus('player', 'Your turn — place X');
    }, AI_DELAY_MS);
  }

  function handlePlayerMove(index) {
    if (state.gameOver || state.isAiThinking) return;
    if (state.board[index] !== null) return;

    state.board[index] = GameLogic.HUMAN;
    renderCell(index, GameLogic.HUMAN);
    SoundFX.playPlaceX();

    const outcome = GameLogic.checkOutcome(state.board);
    if (outcome.status !== 'ongoing') {
      finishRound(outcome);
      return;
    }

    scheduleAiMove();
  }

  function startNewRound(playSound) {
    cancelPendingAi();
    confetti.clear();

    state.board = GameLogic.createBoard();
    state.gameOver = false;
    state.winningLine = null;
    state.winner = null;

    boardFrame.classList.remove('outcome-win', 'outcome-lose', 'outcome-draw');
    hideWinLine();

    for (let i = 0; i < cellButtons.length; i += 1) {
      renderCell(i, null);
    }

    updateBoardInteractivity();
    setStatus('player', 'Your turn — place X');

    if (playSound) {
      SoundFX.playUiClick();
    }
  }

  function selectDifficulty(level) {
    if (!AI.DIFFICULTIES.includes(level) || level === state.difficulty) {
      return;
    }
    state.difficulty = level;
    saveDifficulty(level);
    syncDifficultyUI();
    SoundFX.playUiClick();

    const hasAnyMoves = state.board.some(function (cell) {
      return cell !== null;
    });
    if (hasAnyMoves || state.isAiThinking || state.gameOver) {
      startNewRound(false);
    }
  }

  function resetScores() {
    state.scores.player = 0;
    state.scores.draws = 0;
    state.scores.ai = 0;
    renderScores(null);
    startNewRound(true);
  }

  // Event Listeners
  boardGrid.addEventListener('click', function (event) {
    const button = event.target.closest('.cell');
    if (!button) return;
    const index = Number(button.dataset.index);
    if (Number.isInteger(index)) {
      handlePlayerMove(index);
    }
  });

  diffButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectDifficulty(btn.dataset.difficulty);
    });
  });

  muteBtn.addEventListener('click', function () {
    SoundFX.toggleMute();
    syncMuteUI();
  });

  newRoundBtn.addEventListener('click', function () {
    startNewRound(true);
  });

  resetScoreBtn.addEventListener('click', function () {
    resetScores();
  });

  global.addEventListener('keydown', function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (event.key >= '1' && event.key <= '9') {
      handlePlayerMove(Number(event.key) - 1);
    } else if (event.key === 'r' || event.key === 'R') {
      startNewRound(true);
    } else if (event.key === 'm' || event.key === 'M') {
      SoundFX.toggleMute();
      syncMuteUI();
    }
  });

  global.addEventListener('resize', function () {
    if (state.winningLine && state.winner) {
      drawWinLine(state.winningLine, state.winner, false);
    }
  });

  // Initial Render
  syncMuteUI();
  syncDifficultyUI();
  renderScores(null);
  startNewRound(false);
})(window);
