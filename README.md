# My-2048

A colorful and interactive **2048 game** built with **React** and **Tailwind CSS**, featuring score tracking, best score persistence, and dynamic tile colors.

---

## Table of Contents

- [Features](#features)  
- [Installation](#installation)  
- [Running the Game](#running-the-game)  
- [Gameplay Instructions](#gameplay-instructions)  
- [Implementation Details](#implementation-details)  
 

---

## Features

- Classic 2048 gameplay with arrow key controls  
- Dynamic scoring and best score tracking (stored in `localStorage`)  
- Tile colors change depending on value  
- Win/lose detection with messages  
- Restart button to start a new game  
- Currently fixed board size of 4×4 with 2 starting tiles  

---





## Gameplay Instructions

- Use arrow keys (↑, ↓, ←, →) to move tiles.

- Merge two tiles of the same value to double their number.

- A new tile (2 with 90% probability, 4 with 10% probability) appears after every move.

- Score increases with each merge; best score is saved in the browser.

- The game ends when no moves are possible.

- Reach the 2048 tile to win.

- Click Restart to start a new game at any time.

---


## Implementation Details
Structure

- App.jsx – Main component handling game logic and rendering

- Tile component – Renders individual tiles with dynamic colors

## State Management

- matrix – 2D array representing the board

- score – Current score

- best – Best score (from localStorage)

- won / over – Flags indicating game status

## Core Functions

- Matrix Helpers

- emptyMatrix(size) – Creates an empty grid

- addRandomTile(matrix) – Adds a new tile (2 or 4) randomly

- transpose(matrix) – Transposes matrix for vertical moves

- reverseRows(matrix) – Reverses rows for right/down moves

## Move Logic

- moveLeftPure(matrix) – Compresses rows, merges tiles, calculates score

- move(matrix, direction) – Handles all four directions using transpose/reverse

## Game Status

- canMove(matrix) – Checks if any valid moves exist

- won – True when 2048 tile is achieved

- over – True when no moves are possible

## UI & Styling

- Tailwind CSS for layout, grid, and tile colors

- Dynamic tile colors and font sizes depending on value

- Grid size currently fixed at 4×4; each tile is 80×80 px


## Installation

Ensure **Node.js (v18+)** is installed.

1. **Clone the repository:**

```bash
git clone https://github.com/Manjitpd/my-2048.git
cd my-2048
npm install
npm start 