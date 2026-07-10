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
}

// +++++++++++++++++++++++++
class BomberMan {
  constructor(coordinate, chance) {
    this.coordinate = coordinate;
    this.chance = chance;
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
    playGame();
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
  };

  const playGame = () => {};
});
