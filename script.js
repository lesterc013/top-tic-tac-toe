// Gameboard is responsible for maintaining the state of the board
// Data structure representing the board
// Updating the board when a Player selects a spot
// Retrieving the details of the board when called
function Gameboard() {
  // 2D 3x3 matrix - which is an array inside an array
  const board = [];
  const numRows = 3;
  const numCols = 3;

  // Board is created when the Gameboard is invoked.
  for (let i = 0; i < numRows; i++) {
    board.push(new Array(numCols).fill(0));
  }

  // Getter for board to see what the state is
  const getBoard = () => board;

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
    board[x][y] = playerMark;
  };

  return { getBoard, displayBoard, selectSpot };
}

const gameboard = Gameboard();
console.log(gameboard.displayBoard());
gameboard.selectSpot(1, 2, 2);
console.log(gameboard.displayBoard());
