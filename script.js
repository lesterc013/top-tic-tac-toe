// Player factory
// Needs to know what Player number is it
// So when it is this Player's turn to choose a spot, we can update the board with the correct mark
function Player(playerNumber) {
  let mark;

  if (playerNumber === 1) {
    mark = "X";
  } else if (playerNumber === 2) {
    mark = "O";
  } else {
    mark = playerNumber;
  }

  // Default name.
  let name = `Player ${playerNumber}`;

  const getMark = () => mark;
  const getName = () => name;
  const setName = (newName) => (name = newName);
  return { getMark, getName, setName };
}

// Gameboard is responsible for maintaining the state of the board
// Data structure representing the board
// Updating the board when a Player selects a spot
// Retrieving the details of the board when called
function Gameboard() {
  // 2D 3x3 matrix - which is an array inside an array
  let gameBoardArray = [];
  const numRows = 3;
  const numCols = 3;

  // Board is created when the Gameboard is invoked.
  for (let i = 0; i < numRows; i++) {
    gameBoardArray.push(new Array(numCols));
  }

  function createFreshBoard() {
    gameBoardArray.forEach((rowArray) => {
      rowArray.fill(0);
    });
  }

  const getBoardState = () => gameBoardArray;

  function getBoardAsString() {
    let displayString = "";
    gameBoardArray.forEach((row) => {
      displayString += `${row}\n`;
    });
    displayString += `----------\n`;
    return displayString;
  }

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

    if (gameBoardArray[x][y] !== 0) {
      console.log(`Coordinate ${x}, ${y} is taken. Choose another spot.`);
      return false;
    }

    gameBoardArray[x][y] = playerMark;
    return true;
  };

  return {
    createFreshBoard,
    getBoardState,
    getBoardAsString,
    selectSpot,
  };
}

// Starts the game - create the board to use
// Creates the Players
// Asks the active player for the choice
// Checks the game state for game over (someone wins or draw)
function GameController(gameBoardObj) {
  console.log("Game start");
  const players = [Player(1), Player(2)];
  const playerSwitcher = createPlayerSwitcher(players);
  let currentPlayer;
  let status = "next";
  let isGameOver;

  // Take in the form's information - in the form of what data structure? Array with corresponding index.
  // Iterate through the players and set the individual's name.
  function changePlayerNames(newPlayerNames) {
    for (let i = 0; i < newPlayerNames.length; i++) {
      players[i].setName(newPlayerNames[i] || `Player ${i + 1}`);
    }
  }

  function resetGameController() {
    // player switcher should restart the current player from 0 index
    playerSwitcher.setPlayerSequenceFromStart();
    currentPlayer = playerSwitcher.getPlayerToMakeMove();
    status = "next";
    isGameOver = false;
  }

  function getCurrentGameStatus() {
    return status;
  }

  function getCurrentPlayer() {
    return currentPlayer;
  }

  /**
   * Called whenever a user clicks a spot on the gameboard.
   * @param {number} x
   * @param {number} y
   * @returns { status, currentPlayerMark } status: Whats the result of the action done. currentPlayerMark: Which player made the action.
   */
  function playOneTurn(x, y) {
    // If game is already over then dont do any further actions.
    // Flag changes if there is a "win" or "draw" condition.
    if (isGameOver) {
      status = "gameOver";
      return {
        status,
      };
    }

    // If a false, tell the user an invalid choice made
    if (!updateBoardWithUserChoice(x, y, currentPlayer)) {
      console.log("Invalid choice");
      status = "repeat";
      return {
        status,
        currentPlayer,
      };
    }

    // valid choice - board would be updated. Then do the checks for end game.

    // checkWinner
    if (checkWinner(gameBoardObj.getBoardState())) {
      // true - log out current player as winner. end game
      isGameOver = true;
      status = "win";
      return {
        status,
        currentPlayer,
      };
      // checkDraw
    } else if (checkDraw(gameBoardObj.getBoardState())) {
      // true - log out draw as conclusion. end game
      isGameOver = true;
      status = "draw";
      return {
        status,
        currentPlayer,
      };
    } else {
      // Switch current player to the other one
      currentPlayer = playerSwitcher.getPlayerToMakeMove();
      status = "next";
      return {
        status,
        currentPlayer,
      };
    }
  }

  function createPlayerSwitcher(playersArray) {
    // Using closure, I maintain the own internal state of index so that I can use it to do the wrap around trick.
    let playerToMakeMove = 0;

    function getPlayerToMakeMove() {
      const player = playersArray[playerToMakeMove];
      // Updates the index the next time the method is called.
      playerToMakeMove = (playerToMakeMove + 1) % playersArray.length;
      return player;
    }

    function resetPlayerSequence() {
      playerToMakeMove = 0;
    }

    return {
      getPlayerToMakeMove,
      setPlayerSequenceFromStart: resetPlayerSequence,
    };
  }

  function updateBoardWithUserChoice(x, y, currentPlayer) {
    const userChoice = [parseInt(x), parseInt(y)];
    // The only invalid input is if the choice has already been filled but that should happen in the selectSpot method.
    return gameBoardObj.selectSpot(currentPlayer.getMark(), ...userChoice);
  }

  // board is a 2D array
  function checkWinner(gameBoardArray) {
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
    for (let row = 0; row < gameBoardArray.length; row++) {
      const currRow = gameBoardArray[row];
      if (checkOneArrayForWinner(currRow)) {
        return true;
      }
    }

    // Check col
    for (let colIndex = 0; colIndex < gameBoardArray[0].length; colIndex++) {
      // Extract out a col's elements.
      const currColElements = gameBoardArray.map(
        (rowOfElements) => rowOfElements[colIndex],
      );
      if (checkOneArrayForWinner(currColElements)) {
        return true;
      }
    }

    // Build the array of diagonal elements from the n*n matrix
    const fromLeftDiagonal = [];
    const fromRightDiagonal = [];
    for (let row = 0; row < gameBoardArray.length; row++) {
      fromLeftDiagonal.push(gameBoardArray[row][row]);
      fromRightDiagonal.push(
        gameBoardArray[row][gameBoardArray.length - 1 - row],
      );
    }
    // Check diagonals
    if (checkOneArrayForWinner(fromLeftDiagonal)) {
      return true;
    }

    if (checkOneArrayForWinner(fromRightDiagonal)) {
      return true;
    }

    return false;
  }

  // board is a 2D array.
  function checkDraw(gameBoardArray) {
    for (let rowIdx = 0; rowIdx < gameBoardArray.length; rowIdx++) {
      const row = gameBoardArray[rowIdx];
      if (row.some((element) => element === 0)) {
        return false;
      }
    }

    return true;
  }

  return {
    playOneTurn,
    getCurrentGameStatus,
    getCurrentPlayer,
    changePlayerNames,
    resetGameController,
  };
}

function UiController() {
  // Important states of the game.
  const gameBoardObj = Gameboard();
  const gameController = GameController(gameBoardObj);

  // HTML Elements
  const gameBoardContainer = document.querySelector(".gameBoard");
  const messageDiv = document.querySelector(".message");
  const resetButton = document.querySelector("#reset-button");
  const changeNameForm = document.querySelector(".change-name-form");

  function createXOElement(whatAlphabet) {
    const imgElement = document.createElement("img");

    if (whatAlphabet === "X") {
      imgElement.src = "./assets/apple-svg.svg";
      imgElement.alt = "Image for X";
    } else if (whatAlphabet === "O") {
      imgElement.src = "./assets/hamburger-svg.svg";
      imgElement.alt = "Image for O";
    }

    return imgElement;
  }

  // Handle user selecting spots.
  gameBoardContainer.addEventListener("click", (e) => {
    const xCoordinate = e.target.getAttribute("x");
    const yCoordinate = e.target.getAttribute("y");
    // playOneTurn based on the xy selected
    gameController.playOneTurn(xCoordinate, yCoordinate);
    renderGameBoardContent(gameBoardObj.getBoardState(), gameBoardContainer);
    updateMessageDiv();
  });

  // Attach event listener to reset button.
  resetButton.addEventListener("click", (e) => {
    startGame();
  });

  // Handle change name form submission
  changeNameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(changeNameForm);
    gameController.changePlayerNames([
      data.get("player-one-name"),
      data.get("player-two-name"),
    ]);
    updateMessageDiv();
  });

  function startGame() {
    gameBoardObj.createFreshBoard();
    gameController.resetGameController();
    renderGameBoardContent(gameBoardObj.getBoardState(), gameBoardContainer);
    updateMessageDiv();
  }

  // Yes this is sub-optimal cos I am constantly removing and recreating all html elements in the container.
  // For now my focus is on understanding how to create self-contained modules to work together.
  function renderGameBoardContent(boardArray, boardContainer) {
    boardContainer.replaceChildren();

    for (let rowIdx = 0; rowIdx < boardArray.length; rowIdx++) {
      for (let colIdx = 0; colIdx < boardArray[0].length; colIdx++) {
        const gameCellElement = document.createElement("div");
        gameCellElement.className = "game-cell";
        gameCellElement.setAttribute("x", `${rowIdx}`);
        gameCellElement.setAttribute("y", `${colIdx}`);

        if (boardArray[rowIdx][colIdx] !== 0) {
          gameCellElement.appendChild(
            createXOElement(boardArray[rowIdx][colIdx]),
          );
        }

        boardContainer.appendChild(gameCellElement);
      }
    }
  }

  function updateMessageDiv() {
    messageDiv.replaceChildren();
    const currentPlayer = gameController.getCurrentPlayer();
    const status = gameController.getCurrentGameStatus();
    const textSpan = document.createElement("span");
    textSpan.innerText = generateTextToDisplay(status, currentPlayer);

    if (status !== "draw" && status !== "gameOver") {
      const playerIconImg = createXOElement(currentPlayer.getMark());
      messageDiv.appendChild(playerIconImg);
      messageDiv.appendChild(textSpan);
    } else {
      messageDiv.appendChild(textSpan);
    }
  }

  function generateTextToDisplay(status, currentPlayer) {
    switch (status) {
      case "win":
        return `${currentPlayer.getName()} won!`;
      case "next":
        return `${currentPlayer.getName()} turn to select..`;
      case "repeat":
        return `${currentPlayer.getName()} please select valid choice!`;
      case "draw":
        return `Game is a draw..`;
      case "gameOver":
        return `Game is already over! No more selecting of spots allowed!`;
    }
  }

  return { startGame };
}

const uiController = UiController();
uiController.startGame();
