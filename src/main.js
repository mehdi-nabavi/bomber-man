// _____________________________________________________ Classes:

class Map {
  constructor(staticThings, dynamicThings, bomberMan) {
    this.staticThings = staticThings;
    this.dynamicThings = dynamicThings;
    this.bomberMan = bomberMan;
    this.bomb = [];
  }
}

// +++++++++++++++++++++++++
class BomberMan {
  constructor() {
    this.coordinate = {};
    this.chance = {};
    this.weapons = {};
  }
}
// +++++++++++++++++++++++++

class Enemy {
  constructor(coordinate) {
    this.coordinate = coordinate;
  }
}
// +++++++++++++++++++++++++

class Wall {
  constructor(coordinate) {
    this.coordinate = coordinate;
    this.haveKey = false;
  }
}
// +++++++++++++++++++++++++

class Block {
  constructor(coordinate) {
    this.coordinate = coordinate;
  }
}
// +++++++++++++++++++++++++

class Bomb {
  constructor(coordinate, power, time) {
    this.coordinate = coordinate;
    this.powerExplosion = power;
    this.remainTime = time;
  }
}
// +++++++++++++++++++++++++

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
