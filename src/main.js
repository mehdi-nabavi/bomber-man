// _____________________________________________________ Classes:

class Map {
  constructor(blocks, walls, enemies, bomberMan) {
    this.blocks = blocks;
    this.walls = walls;
    this.enemies = enemies;
    this.bomberMan = bomberMan;
    this.bomb = [];
  }
  // +++++++++++++++++++++++++++

  fillTracer(ctx, style, coordinates) {
    for (let key in coordinates) {
      const element = coordinates[key];
      if (key === "p1") {
        ctx.moveTo(element.x, element.y);
        ctx.beginPath();
        ctx.lineTo(element.x, element.y);
      } else {
        ctx.lineTo(element.x, element.y);
      }
    }

    // coordinates.map((element, index) => {
    //   if (index !== 0) {
    //     ctx.lineTo(element.x, element.y);
    //   } else {
    //     ctx.moveTo(element.x, element.y);
    //     ctx.beginPath();
    //   }
    // });
    ctx.closePath();
    ctx.fillStyle = style.fill;
    ctx.fill();

    /*
    let coordinates = [
      { x: 100, y: 100 },
      { x: 150, y: 100 },
      { x: 150, y: 150 },
      { x: 100, y: 150 },
      { x: 100, y: 100 },
    ];
    let style = { fill: "yellow" };
    fillTracer(canCtx, style, coordinates);
*/
  }
  // ==================
  strokeTracer(ctx, style, coordinates) {
    ctx.beginPath();
    coordinates.map((element, index) => {
      if (index !== 0) {
        ctx.lineTo(element.x, element.y);
      } else {
        ctx.lineTo(element.x, element.y);
      }
    });
    ctx.lineWidth = style.width;
    ctx.strokeStyle = style.color;
    ctx.strokeJoin = style.join;
    ctx.stroke();
    /*
    coordinates = [
      { x: 200, y: 200 },
      { x: 280, y: 200 },
      { x: 280, y: 280 },
      { x: 200, y: 280 },
      { x: 200, y: 200 },
    ];
    style = { width: 1, color: "blue", join: "round" };
    strokeTracer(canCtx, style, coordinates);
    */
  }
  // ==================
  clearBoom(ctx) {
    ctx.clearRect(0, 0, 650, 650);
  }

  // +++++++++++++++++++++++++++
  renderStaticItems(mapCtx) {
    this.clearBoom(mapCtx);
    this.blocks.map((element) => {
      this.fillTracer(mapCtx, { fill: "teal" }, element.coordinate);
    });
    this.walls.map((element) => {
      this.fillTracer(mapCtx, { fill: "brown" }, element.coordinate);
    });
  }
  // +++++++++++++++++++++++++++

  renderDynamicItems(mapCtx) {
    this.clearBoom(mapCtx);
    this.fillTracer(mapCtx, { fill: "black" }, this.bomberMan.coordinate);
    this.enemies.map((element) => {
      this.fillTracer(mapCtx, { fill: "red" }, element.coordinate);
    });
  }

  // +++++++++++++++++++++++++++

  move() {
    this.enemies.map((element) => {
      this.isBan(element);

      // debugger;
      if (!element.banDirs.includes(element.direction)) {
        this.beMove(element, 5);
      } else {
        this.selectDirection(element);
      }
    });
    if (this.bomberMan.direction !== "") {
      console.log(this.bomberMan);
      this.isBan(this.bomberMan);
      if (!this.bomberMan.banDirs.includes(this.bomberMan.direction)) {
        this.beMove(this.bomberMan, 10);
      }
    }
  }

  beMove(element, stepSize) {
    if (element.direction === "up") {
      for (let key in element.coordinate) {
        element.coordinate[key].y -= stepSize;
      }
    } else if (element.direction === "right") {
      for (let key in element.coordinate) {
        element.coordinate[key].x += stepSize;
      }
    } else if (element.direction === "down") {
      for (let key in element.coordinate) {
        element.coordinate[key].y += stepSize;
      }
    } else if (element.direction === "left") {
      for (let key in element.coordinate) {
        element.coordinate[key].x -= stepSize;
      }
    }
  }

  // ====================
  getRandomNum(min, max) {
    return Math.floor(Math.random() * (max - min) + min);
  }
  selectDirection(element) {
    while (true) {
      const randNum = this.getRandomNum(1, 5);
      if (randNum === 1 && element.direction !== "up") {
        element.direction = "up";
        break;
      } else if (randNum === 2 && element.direction !== "right") {
        element.direction = "right";
        break;
      } else if (randNum === 3 && element.directon !== "down") {
        element.direction = "down";
        break;
      } else if (randNum === 4 && element.direction !== "left") {
        element.direction = "left";
        break;
      }
    }
  }
  // ====================
  isBan(element) {
    element.banDirs = [];
    // Check up:
    this.checkUp(element);

    // Check right:
    this.checkRight(element);

    // Check down:
    this.checkDown(element);

    // Check left:
    this.checkLeft(element);
  }
  // =============================================================================
  // =============================================================================
  // =============================================================================
  checkUp(element) {
    const p1El = element.coordinate.p1;
    const p2El = element.coordinate.p2;
    if (p1El.y === 0) {
      element.banDirs.push("up");
    } else {
      const indexBlock = this.blocks.findIndex((element) => {
        return (
          (p1El.x < element.coordinate.p3.x &&
            p1El.x >= element.coordinate.p4.x &&
            p1El.y === element.coordinate.p4.y) ||
          (p2El.x < element.coordinate.p3.x &&
            p2El.x > element.coordinate.p4.x &&
            p2El.y === element.coordinate.p4.y)
        );
      });
      const indexWall = this.walls.findIndex((element) => {
        return (
          (p1El.x < element.coordinate.p3.x &&
            p1El.x >= element.coordinate.p4.x &&
            p1El.y === element.coordinate.p4.y) ||
          (p2El.x < element.coordinate.p3.x &&
            p2El.x > element.coordinate.p4.x &&
            p2El.y === element.coordinate.p4.y)
        );
      });
      if (indexBlock > -1 || indexWall > -1) {
        element.banDirs.push("up");
      }
    }
  }
  // =============================================================================
  checkRight(element) {
    const p2El = element.coordinate.p2;
    const p3El = element.coordinate.p3;
    if (p2El.x === 650) {
      element.banDirs.push("right");
    } else {
      const indexBlock = this.blocks.findIndex((element) => {
        return (
          (p2El.y < element.coordinate.p4.y &&
            p2El.y >= element.coordinate.p1.y &&
            p2El.x === element.coordinate.p1.x) ||
          (p3El.y < element.coordinate.p4.y &&
            p3El.y > element.coordinate.p1.y &&
            p3El.x === element.coordinate.p4.x)
        );
      });
      const indexWall = this.walls.findIndex((element) => {
        return (
          (p2El.y < element.coordinate.p4.y &&
            p2El.y >= element.coordinate.p1.y &&
            p2El.x === element.coordinate.p4.x) ||
          (p3El.y < element.coordinate.p4.y &&
            p3El.y > element.coordinate.p1.y &&
            p3El.x === element.coordinate.p4.x)
        );
      });
      if (indexBlock > -1 || indexWall > -1) {
        element.banDirs.push("right");
      }
    }
  }
  // =============================================================================
  checkDown(element) {
    const p3El = element.coordinate.p3;
    const p4El = element.coordinate.p4;
    if (p3El.y === 650) {
      element.banDirs.push("down");
    } else {
      const indexBlock = this.blocks.findIndex((element) => {
        return (
          (p3El.x <= element.coordinate.p2.x &&
            p3El.x > element.coordinate.p1.x &&
            p3El.y === element.coordinate.p1.y) ||
          (p4El.x < element.coordinate.p2.x &&
            p4El.x > element.coordinate.p1.x &&
            p4El.y === element.coordinate.p1.y)
        );
      });
      const indexWall = this.walls.findIndex((element) => {
        return (
          (p3El.x <= element.coordinate.p2.x &&
            p3El.x > element.coordinate.p1.x &&
            p3El.y === element.coordinate.p1.y) ||
          (p4El.x < element.coordinate.p2.x &&
            p4El.x > element.coordinate.p1.x &&
            p4El.y === element.coordinate.p1.y)
        );
      });
      if (indexBlock > -1 || indexWall > -1) element.banDirs.push("down");
    }
  }
  // =============================================================================
  checkLeft(element) {
    const p1El = element.coordinate.p1;
    const p4El = element.coordinate.p4;
    if (p1El.x === 0) {
      element.banDirs.push("left");
    } else {
      const indexBlock = this.blocks.findIndex((element) => {
        return (
          (p1El.y < element.coordinate.p3.y &&
            p1El.y > element.coordinate.p2.y &&
            p1El.x === element.coordinate.p2.x) ||
          (p4El.y <= element.coordinate.p3.y &&
            p4El.y > element.coordinate.p2.y &&
            p4El.x === element.coordinate.p2.x)
        );
      });
      const indexWall = this.walls.findIndex((element) => {
        return (
          (p1El.y < element.coordinate.p3.y &&
            p1El.y > element.coordinate.p2.y &&
            p1El.x === element.coordinate.p2.x) ||
          (p4El.y <= element.coordinate.p3.y &&
            p4El.y > element.coordinate.p2.y &&
            p4El.x === element.coordinate.p2.x)
        );
      });
      if (indexBlock > -1 || indexWall > -1) element.banDirs.push("left");
    }
  }
  // =============================================================================
  // =============================================================================
  // =============================================================================
}

// +++++++++++++++++++++++++
class BomberMan {
  constructor(coordinate, chance) {
    this.coordinate = coordinate;
    this.chance = chance;
    this.weapons = {};
    this.direction = "";
    this.banDirs = [];
  }
}
// +++++++++++++++++++++++++

class Enemy {
  constructor(coordinate) {
    this.coordinate = coordinate;
    this.direction = "up";
    this.banDirs = [];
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
class Creator {
  // ===============
  getRandomNum(min, max) {
    return Math.floor(Math.random() * (max - min) + min);
  }

  // ===============
  blocks() {
    const blocks = [];
    for (let x = 1; x < 12; x += 2) {
      for (let y = 1; y < 12; y += 2) {
        const xCoordinate = x * 50;
        const yCoordinate = y * 50;
        const coordinate = {
          p1: { x: xCoordinate, y: yCoordinate },
          p2: { x: xCoordinate + 50, y: yCoordinate },
          p3: { x: xCoordinate + 50, y: yCoordinate + 50 },
          p4: { x: xCoordinate, y: yCoordinate + 50 },
        };

        blocks.push(new Block(coordinate));
      }
    }
    return blocks;
  }

  // ===============

  walls(quantity) {
    const wallsArr = [];
    let state = true;
    for (let y = 0; y < quantity; y += 1) {
      state = true;
      while (state) {
        const x = this.getRandomNum(2, 13);
        const y = this.getRandomNum(2, 13);

        if (x % 2 === 0 && y % 2 === 0) {
          const findedIndex = wallsArr.findIndex((element) => {
            return (
              element.coordinate.p1.x === x * 50 &&
              element.coordinate.p1.y === y * 50
            );
          });

          if (findedIndex === -1) {
            const xCoordinate = x * 50;
            const yCoordinate = y * 50;
            const coordinate = {
              p1: { x: xCoordinate, y: yCoordinate },
              p2: { x: xCoordinate + 50, y: yCoordinate },
              p3: { x: xCoordinate + 50, y: yCoordinate + 50 },
              p4: { x: xCoordinate, y: yCoordinate + 50 },
            };
            wallsArr.push(new Wall(coordinate));
            state = false;
          }
        }
      }
    }
    return wallsArr;
  }

  // ===============
  bombMan() {
    const coordinate = {
      p1: { x: 0, y: 0 },
      p2: { x: 50, y: 0 },
      p3: { x: 50, y: 50 },
      p4: { x: 0, y: 50 },
    };
    const bombMan = new BomberMan(coordinate, 3, {});
    return bombMan;
  }

  // ===============

  enemies(number, existItems) {
    const enemies = [];
    let state = true;
    for (let n = 0; n < number; n++) {
      state = true;
      while (state) {
        const x = this.getRandomNum(4, 13);
        const y = this.getRandomNum(4, 13);
        const indexItem = existItems.findIndex((element) => {
          return (
            x * 50 === element.coordinate.p1.x &&
            y * 50 === element.coordinate.p1.y
          );
        });
        const existIndex = enemies.findIndex((element) => {
          return (
            x * 50 === element.coordinate.p1.x &&
            y * 50 === element.coordinate.p1.y
          );
        });
        if (indexItem === -1 && existIndex === -1) {
          const xCoordinate = x * 50;
          const yCoordinate = y * 50;
          const coordinate = {
            p1: { x: xCoordinate, y: yCoordinate },
            p2: { x: xCoordinate + 50, y: yCoordinate },
            p3: { x: xCoordinate + 50, y: yCoordinate + 50 },
            p4: { x: xCoordinate, y: yCoordinate + 50 },
          };
          enemies.push(new Enemy(coordinate));
          state = false;
        }
      }
    }
    return enemies;
  }
}
// _____________________________________________________ Run:
document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.querySelector("#start-btn");
  const stopBtn = document.querySelector("#stop-btn");

  const startGameHandler = () => {
    stopBtn.addEventListener("click", stopGameHandler);
    startBtn.removeEventListener("click", startGameHandler);
    console.log("Start Game");
    initGame();
  };

  const stopGameHandler = () => {
    startBtn.addEventListener("click", startGameHandler);
    stopBtn.removeEventListener("click", stopGameHandler);
    console.log("Stop Game");
  };

  startBtn.addEventListener("click", startGameHandler);

  const initGame = () => {
    const staticBoom = document.querySelector("#static-map");
    const dynamicBoom = document.querySelector("#dynamic-map");
    const staticMapCtx = staticBoom.getContext("2d");
    const dynamicMapCtx = dynamicBoom.getContext("2d");

    const creator = new Creator();
    const blocks = creator.blocks();
    const walls = creator.walls(26);
    const bombMan = creator.bombMan();
    const enemies = creator.enemies(5, [...blocks, ...walls]);
    const map = new Map(blocks, walls, enemies, bombMan);
    map.renderStaticItems(staticMapCtx);
    map.renderDynamicItems(dynamicMapCtx);

    document.addEventListener("keyup", (event) => {
      event.preventDefault();
      map.bomberMan.direction = "";
    });

    document.addEventListener("keydown", (event) => {
      event.preventDefault();
      if (event.key === "ArrowUp") map.bomberMan.direction = "up";
      if (event.key === "ArrowRight") map.bomberMan.direction = "right";
      if (event.key === "ArrowDown") map.bomberMan.direction = "down";
      if (event.key === "ArrowLeft") map.bomberMan.direction = "left";
    });
    document.addEventListener("keyup", (event) => {
      event.preventDefault();
      map.bomberMan.direction = "";
      keyIsDown = false;
    });

    const interval = setInterval(() => {
      map.move();
      map.renderDynamicItems(dynamicMapCtx);
    }, 75);
  };
});
