// Gameboard is responsible for maintaining the state of the board
// Data structure representing the board
// Updating the board when a Player selects a spot
// Retrieving the details of the board when called
function Gameboard() {
  // 2D 3x3 matrix - which is an array inside an array
  let board = [];
  const numRows = 3;
  const numCols = 3;

  // Board is created when the Gameboard is invoked.
  for (let i = 0; i < numRows; i++) {
    board.push(new Array(numCols).fill(0));
  }

  const getBoardState = () => board;

  const getBoardAsString = () => {
    let displayString = "";
    board.forEach((row) => {
      displayString += `${row}\n`;
    });
    displayString += `----------\n`;
    return displayString;
  };

  /**
   * Tries to update the board state based on the player mark and the x,y coordinate provided.
   * Validates whether the coordinate can be marked i.e. if it has not been chosen yet.
   * @param {char} playerMark: To indicate the specific player's choice on the board.
   * @param {number} x: X coordinate of the choice.
   * @param {number} y: Y coordinate of the choice.
   * @returns {boolean} boolean of the selection.
   */
  const selectSpot = (playerMark, x, y) => {
    if (x < 0 || x >= numRows) {
      console.log(`X Coordinate ${x} is out of bounds. Choose another spot.`);
      return false;
    }

    if (y < 0 || y >= numCols) {
      console.log(`Y Coordinate ${y} is out of bounds. Choose another spot.`);
      return false;
    }

    if (board[x][y] !== 0) {
      console.log(`Coordinate ${x}, ${y} is taken. Choose another spot.`);
      return false;
    }

    board[x][y] = playerMark;
    return true;
  };

  return {
    getBoardState,
    getBoardAsString,
    selectSpot,
  };
}

// Player factory
// Needs to know what Player number is it
// So when it is this Player's turn to choose a spot, we can update the board with the correct mark
function Player(playerNumber) {
  const mark = playerNumber;

  const getMark = () => mark;
  return { getMark };
}

// Starts the game - create the board to use
// Creates the Players
// Asks the active player for the choice
// Checks the game state for game over (someone wins or draw)
function Controller() {
  console.log("Game start");
  const gameBoard = Gameboard();
  const playerOne = Player(1);
  const playerTwo = Player(2);

  function playGame() {
    let currentPlayer = playerOne;
    let keepRunning = true;
    const playerSwitcher = createPlayerSwitcher([playerOne, playerTwo]);

    while (keepRunning) {
      // Ask current player for choice
      // Assume we will get the right input cos I will be tagging it to the UI row and col index anyways
      // Update gameboard state with choice
      updateBoardWithUserChoice(gameBoard, currentPlayer);

      // checkWinner
      if (checkWinner(gameBoard.getBoardState())) {
        // true - log out current player as winner. end game
        console.log(`Winner is Player ${currentPlayer.getMark()}.`);
        keepRunning = false;
        // checkDraw
      } else if (checkDraw(gameBoard.getBoardState())) {
        // true - log out draw as conclusion. end game
        console.log(`No more spots left. Its a draw`);
        keepRunning = false;
      } else {
        // Switch current player to the other one
        currentPlayer = playerSwitcher.getNextPlayer();
        console.log("Current player now: ", currentPlayer.getMark());
      }
    }
  }

  function createPlayerSwitcher(players) {
    // Using closure, I maintain the own internal state of index so that I can use it to do the wrap around trick.
    let index = 0;

    function getNextPlayer() {
      index = (index + 1) % players.length;
      return players[index];
    }

    return { getNextPlayer };
  }

  function updateBoardWithUserChoice(gameBoardObj, currentPlayer) {
    let keepAskingUserChoice = true;
    while (keepAskingUserChoice) {
      const userChoice = prompt(
        `Player X. Please provide your x, y coordinate. Space separated`,
      )
        .split(" ")
        .map((choice) => parseInt(choice));
      // The only invalid input is if the choice has already been filled but that should happen in the selectSpot method.
      if (gameBoardObj.selectSpot(currentPlayer.getMark(), ...userChoice)) {
        alert(gameBoardObj.getBoardAsString());
        keepAskingUserChoice = false;
      } else {
        alert("Invalid choice. Try again");
      }
    }
  }

  /**
   * Checks a board for a winning combination or not.
   * @param {number[][]} board - 2D array representing the board to check
   * @returns {boolean} Whether winner or not
   */
  function checkWinner(board) {
    /**
     * Checks a single array of elements representing either row, col or diagonal for a winner or not.
     * @param {number[]} arr - 1D array representing the elements to check for a winner.
     * @returns {boolean}
     */
    function checkOneArrayForWinner(arr) {
      const firstElement = arr[0];
      // Checks if the firstElement is unfilled - if so, return false.
      if (firstElement === 0) {
        return false;
      }
      // Then, return bool whether every element within this array is the same i.e. a winner.
      return arr.every((element) => element === firstElement);
    }

    // Check row if got winner
    for (let row = 0; row < board.length; row++) {
      const currRow = board[row];
      if (checkOneArrayForWinner(currRow)) {
        console.log(`Found all same in row ${row}`);
        return true;
      }

      console.log(`This row ${row} has no winner. Move on`);
    }

    // Check col
    for (let colIndex = 0; colIndex < board[0].length; colIndex++) {
      // Extract out a col's elements.
      const currColElements = board.map(
        (rowOfElements) => rowOfElements[colIndex],
      );
      if (checkOneArrayForWinner(currColElements)) {
        console.log(`Found all same in col ${colIndex}`);
        return true;
      }

      console.log(`This col ${colIndex} has no winner. Move on`);
    }

    // Build the array of diagonal elements from the n*n matrix
    const fromLeftDiagonal = [];
    const fromRightDiagonal = [];
    for (let row = 0; row < board.length; row++) {
      fromLeftDiagonal.push(board[row][row]);
      fromRightDiagonal.push(board[row][board.length - 1 - row]);
    }
    // Check diagonals
    if (checkOneArrayForWinner(fromLeftDiagonal)) {
      console.log(`Found winner in left diagonal`);
      return true;
    }

    if (checkOneArrayForWinner(fromRightDiagonal)) {
      console.log(`Found winner in right diagonal`);
      return true;
    }

    console.log(`No winner at all`);
    return false;
  }

  /**
   * Checks board for a draw case meaning there are no more available lots left.
   * @param {number[][]} board
   * @returns {boolean}
   */
  function checkDraw(board) {
    for (let rowIdx = 0; rowIdx < board.length; rowIdx++) {
      const row = board[rowIdx];
      if (row.some((element) => element === 0)) {
        console.log(
          `There is still available slot in row ${rowIdx}. Continue playing.`,
        );
        return false;
      }
    }

    console.log("No more slots left. Draw");
    return true;
  }

  return { checkWinner, checkDraw, playGame };
}

const controller = Controller();
controller.playGame();
