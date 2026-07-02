// _____________________________________________________ Classes:

class Map {}

class BomberMan {}
class Enemy {}
class Wall {}
class Block {}
class Bomb {}

// _____________________________________________________ Run:
document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.querySelector("#start-btn");
  const stopBtn = document.querySelector("#stop-btn");

  const startGameHandler = () => {
    stopBtn.addEventListener("click", stopGameHandler);
    startBtn.removeEventListener("click", startGameHandler);
    console.log("Start Game");
  };

  const stopGameHandler = () => {
    startBtn.addEventListener("click", startGameHandler);
    stopBtn.removeEventListener("click", stopGameHandler);
    console.log("Stop Game");
  };

  startBtn.addEventListener("click", startGameHandler);
});
