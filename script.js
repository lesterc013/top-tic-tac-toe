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

  // Getter for board to see what the state is
  const getBoard = () => board;

  const setBoard = (boardToUse) => {
    board = boardToUse;
  };

  // Displaying in the console to see whats going on
  const displayBoard = () => {
    let displayString = "";
    board.forEach((row) => {
      displayString += `${row}\n`;
    });
    displayString += `----------\n`;
    console.log(displayString);
  };

  // Select a spot on the board
  const selectSpot = (playerMark, x, y) => {
    // TODO: What if the x, y has already been selected?
    board[x][y] = playerMark;
  };

  return { getBoard, setBoard, displayBoard, selectSpot };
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
  let gameBoard = Gameboard();

  const playerOne = Player(1);
  const playerTwo = Player(2);
  let currentPlayer = playerOne;

  console.log("Game start");

  function testCheckWinner(boardToTest) {
    console.log(`Testing checkWinner for board: ${boardToTest}`);
    // TODO: setBoard is a smell. You added a setter to Gameboard purely to serve testing — that's the test bending your production design. A better instinct is to ask "how do I test without mutating my design?"
    gameBoard.setBoard(boardToTest);
    checkWinner();
  }

  // Know starting element
  // If next element is different, false
  // Else continue - until finish then is true
  function checkWinner() {
    // The helper within this is used to test a single array of elements for a winning combination
    // Return true or false depending on winner or not.
    function checkOneArrayForWinner(arr) {
      const firstElement = arr[0];
      if (firstElement === 0) {
        return false;
      }
      return arr.every((element) => element === firstElement);
    }

    const currentBoardState = gameBoard.getBoard();

    // Check row if got winner
    for (let row = 0; row < currentBoardState.length; row++) {
      const currRow = currentBoardState[row];
      if (checkOneArrayForWinner(currRow)) {
        console.log(`Found all same in row ${row}`);
        return true;
      }

      console.log(`This row ${row} has no winner. Move on`);
    }

    // Check col
    for (let colIndex = 0; colIndex < currentBoardState[0].length; colIndex++) {
      // Because of the 2D matrix, we need to use map to for each row of elements, extract out that col's element
      const currColElements = currentBoardState.map(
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
    for (let row = 0; row < currentBoardState.length; row++) {
      fromLeftDiagonal.push(currentBoardState[row][row]);
      fromRightDiagonal.push(
        currentBoardState[row][currentBoardState.length - 1 - row],
      );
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

  return { checkWinner, testCheckWinner };
}

const controller = Controller();
