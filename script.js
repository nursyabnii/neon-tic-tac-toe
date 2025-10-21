document.addEventListener('DOMContentLoaded', () => {
    // --- Ambil Elemen Modal (BARU) ---
    const instructionModal = document.getElementById('instruction-modal');
    const startGameButton = document.getElementById('start-game-button');
    const gameContainer = document.getElementById('game-container');

    // --- Ambil Elemen Game dari DOM ---
    const cells = document.querySelectorAll('.cell');
    const statusText = document.getElementById('status');
    const resetButton = document.getElementById('reset-button');
    const modeButton2P = document.getElementById('mode-2p');
    const modeButtonAI = document.getElementById('mode-ai');

    // Suara
    const clickSound = document.getElementById('click-sound');
    const winSound = document.getElementById('win-sound');
    const loseSound = document.getElementById('lose-sound');
    const drawSound = document.getElementById('draw-sound');

    // --- Variabel Status Game ---
    let boardState = ['', '', '', '', '', '', '', '', ''];
    let currentPlayer = 'X';
    let gameActive = true;
    let gameMode = '2P'; // '2P' atau 'AI'

    const playerX = 'X';
    const playerO = 'O';

    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Horizontal
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Vertikal
        [0, 4, 8], [2, 4, 6]  // Diagonal
    ];

    // --- Fungsi Logika Modal (BARU) ---
    function startGame() {
        instructionModal.style.display = 'none'; // Sembunyikan modal
        gameContainer.style.display = 'flex';    // Tampilkan kontainer game
    }

    // --- Fungsi Utama Game ---

    function handleCellClick(e) {
        const clickedCell = e.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

        if (boardState[clickedCellIndex] !== '' || !gameActive) {
            return;
        }

        placeMark(clickedCellIndex, currentPlayer);

        clickSound.currentTime = 0;
        clickSound.play();

        if (checkResult()) {
            return;
        }

        switchPlayer();

        if (gameMode === 'AI' && currentPlayer === playerO && gameActive) {
            disableBoard();
            setTimeout(() => {
                aiMove();
                enableBoard();
            }, 700);
        }
    }

    function placeMark(index, player) {
        boardState[index] = player;
        const cell = cells[index];
        cell.textContent = player;
        cell.classList.add(player.toLowerCase());
    }

    function switchPlayer() {
        currentPlayer = currentPlayer === playerX ? playerO : playerX;
        statusText.textContent = `Giliran Pemain ${currentPlayer}`;
    }

    function checkResult() {
        let roundWon = false;
        let winningLine = [];

        for (let i = 0; i < winningConditions.length; i++) {
            const winCondition = winningConditions[i];
            let a = boardState[winCondition[0]];
            let b = boardState[winCondition[1]];
            let c = boardState[winCondition[2]];

            if (a === '' || b === '' || c === '') {
                continue;
            }
            if (a === b && b === c) {
                roundWon = true;
                winningLine = winCondition;
                break;
            }
        }

        if (roundWon) {
            gameActive = false;
            highlightWinningCells(winningLine);

            if (gameMode === 'AI' && currentPlayer === playerO) {
                statusText.textContent = 'Computer Menang!';
                loseSound.play();
            } else {
                statusText.textContent = `Pemain ${currentPlayer} Menang!`;
                winSound.play();
            }
            return true;
        }

        if (!boardState.includes('')) {
            gameActive = false;
            statusText.textContent = 'Game Seri!';
            drawSound.play();
            return true;
        }

        return false;
    }

    function highlightWinningCells(line) {
        line.forEach(index => {
            cells[index].classList.add('win');
        });
    }

    function resetGame() {
        boardState = ['', '', '', '', '', '', '', '', ''];
        gameActive = true;
        currentPlayer = 'X';
        statusText.textContent = `Pemain X Memulai`;

        cells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('x', 'o', 'win');
        });

        enableBoard();

        // Jika mode AI dan reset, pastikan AI tidak langsung jalan jika dia O
        // (Logika ini sudah ditangani dengan currentPlayer = 'X')
    }

    function changeMode(mode) {
        gameMode = mode;
        if (mode === 'AI') {
            modeButtonAI.classList.add('active');
            modeButton2P.classList.remove('active');
        } else {
            modeButton2P.classList.add('active');
            modeButtonAI.classList.remove('active');
        }
        resetGame();
    }

    // --- Logika AI ---

    function disableBoard() {
        cells.forEach(cell => cell.style.pointerEvents = 'none');
    }

    function enableBoard() {
        cells.forEach(cell => cell.style.pointerEvents = 'auto');
    }

    function aiMove() {
        let bestMove = findBestMove();

        placeMark(bestMove, playerO);

        clickSound.currentTime = 0;
        clickSound.play();

        if (checkResult()) {
            return;
        }

        switchPlayer();
    }

    function findBestMove() {
        // 1. Cek apakah AI bisa menang
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === '') {
                boardState[i] = playerO;
                if (isWinner(playerO)) {
                    boardState[i] = '';
                    return i;
                }
                boardState[i] = '';
            }
        }

        // 2. Cek apakah Player (X) akan menang, lalu blok
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === '') {
                boardState[i] = playerX;
                if (isWinner(playerX)) {
                    boardState[i] = '';
                    return i;
                }
                boardState[i] = '';
            }
        }

        // 3. Ambil tengah jika kosong
        if (boardState[4] === '') {
            return 4;
        }

        // 4. Ambil sudut acak
        const corners = [0, 2, 6, 8];
        const emptyCorners = corners.filter(i => boardState[i] === '');
        if (emptyCorners.length > 0) {
            return emptyCorners[Math.floor(Math.random() * emptyCorners.length)];
        }

        // 5. Ambil sisi acak
        const sides = [1, 3, 5, 7];
        const emptySides = sides.filter(i => boardState[i] === '');
        if (emptySides.length > 0) {
            return emptySides[Math.floor(Math.random() * emptySides.length)];
        }

        return boardState.indexOf('');
    }

    function isWinner(player) {
        for (const condition of winningConditions) {
            if (condition.every(index => boardState[index] === player)) {
                return true;
            }
        }
        return false;
    }

    // --- Event Listeners ---

    // (BARU) Listener untuk tombol start
    startGameButton.addEventListener('click', startGame);

    // Listener game (sudah ada)
    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    resetButton.addEventListener('click', resetGame);
    modeButton2P.addEventListener('click', () => changeMode('2P'));
    modeButtonAI.addEventListener('click', () => changeMode('AI'));
});