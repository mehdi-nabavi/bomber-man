import Bomb from "./bomb";

class Cell {
  constructor(index,banDirs) {
    this.index = index;
    this.banDirs = banDirs;
  }
};

class Game {
  constructor(blocks, walls, enemies, bomberMan, maps, monitorDOM, messageEls) {
    this.blocks = blocks;
    this.walls = walls;
    this.enemies = enemies;
    this.bomberMan = bomberMan;
    this.bombs = [];
    this.powerExplosion = 3;
    this.timeExplosion = 35;
    this.staticMap = maps.staticMap;
    this.dynamicMap = maps.dynamicMap;
    this.bombMap = maps.bombMap;
    this.mapArr = [];
    this.monitorDOM = monitorDOM;
    this.messageEls = messageEls;
  }

  //=============================================================================
  //=============================================================================  Analysing:
  analyseMap() {
    this.mapArr = [];
    for (let x = 0; x < 13; x++) {
      for (let y = 0; y < 13; y++) {
        const px = x * 50;
        const py = y * 50;
        const coordinate = {
          p1: { x: px, y: py },
          p2: { x: px + 50, y: py },
          p3: { x: px + 50, y: py + 50 },
          p4: { x: px, y: py + 50 },
        }
        const cell = { coordinate: coordinate, banDirs: [] };
        this.isBan(cell);

        this.mapArr.push(new Cell({ x, y }, cell.banDirs));
      }
    }
  };
  //=============================================================================
  //=============================================================================  Tracing:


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

    ctx.closePath();
    ctx.fillStyle = style.fill;
    ctx.fill();

  }

  circleTracer(ctx, x, y, sideLength, color) {
      const centerX = x + sideLength / 2;
      const centerY = y + sideLength / 2;
      const radius = sideLength / 2;

      ctx.strokeStyle = '#000';
      ctx.strokeRect(x, y, sideLength, sideLength);

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.closePath();

      ctx.fillStyle = color;
      ctx.fill();
  }
  // ==================
  // ==================
  clearBoom(ctx) {
    ctx.clearRect(0, 0, 650, 650);
  }

  //=============================================================================
  //=============================================================================  Rendering:
  renderStaticItems() {
    this.clearBoom(this.staticMap);
    this.blocks.map((element) => {
      this.fillTracer(this.staticMap, { fill: "teal" }, element.coordinate);
    });
    this.walls.map((element) => {
      this.fillTracer(this.staticMap, { fill: "brown" }, element.coordinate);
    });
  }
  // +++++++++++++++++++++++++++

  renderDynamicItems() {
      this.clearBoom(this.dynamicMap);
      this.fillTracer(this.dynamicMap, { fill: "black" }, this.bomberMan.coordinate);
      this.enemies.map((element) => {
        this.fillTracer(this.dynamicMap, { fill: "red" }, element.coordinate);
      });

      if (this.bombs.length > 0) {
        this.bombs.map((element, index) => {

          if (element.remainTime > 0) {
            element.remainTime--;
          } else {
            this.bombs.splice(index, 1);
            this.renderBombs();
            this.handleExplosion(element);
          }
        });
      }
  }

  renderBombs() {
    this.clearBoom(this.bombMap);
    this.bombs.map((element) => {
      const x = element.coordinate.p1.x;
      const y = element.coordinate.p1.y;

      this.circleTracer(this.bombMap, x, y, 50, "green");

    });
  }

  //=============================================================================
  //=============================================================================  Create Bomb:


  createBomb() {
    const bombManCoordinate = this.bomberMan.coordinate;
    const x = Math.round(bombManCoordinate.p1.x / 50) * 50;
    const y = Math.round(bombManCoordinate.p1.y / 50) * 50;
    const bombIndex = this.bombs.findIndex((element) => {
      return element.coordinate.p1.x === x && element.coordinate.p1.y === y;
    });
    if (bombIndex === -1 && this.bombs.length < 3) {
      const coordinate = {
        p1: {x: x, y: y},
        p2: {x: x + 50, y: y},
        p3: {x: x + 50, y: y + 50},
        p4: {x: x, y: y + 50},
      }
      this.bombs.push(new Bomb(coordinate, this.powerExplosion, this.timeExplosion));
    }
      this.renderBombs();
  };

  // ========================= Handle Explosion:

  handleExplosion(bomb) {
    const x = bomb.coordinate.p1.x / 50;
    const y = bomb.coordinate.p1.y / 50;
    const cell = this.mapArr.find((element) => element.index.x === x && element.index.y === y);
    if (cell) {
      const fireArray = this.createFireArray(cell);
      // console.log(fireArray);
      this.explosion(fireArray);
    }
  };


  indexBuilder(item) {
    const xP1Cell = item.cell.index.x * 50;
    const yP1Cell = item.cell.index.y * 50;
    const cellCoor = {
      p1: { x: xP1Cell, y: yP1Cell },
      p2: { x: xP1Cell + 50, y: yP1Cell },
      p3: { x: xP1Cell + 50, y: yP1Cell + 50 },
      p4: { x: xP1Cell, y: yP1Cell + 50 },
    };

    const charCoor = item.element.coordinate;

      const isInCell = {
        x: false,
        y: false,
        result: false,
      }

    if (item.dir === "up") {

      if ((charCoor.p3.x <= cellCoor.p3.x && charCoor.p3.x > cellCoor.p4.x) ||
        (charCoor.p4.x > cellCoor.p1.x && charCoor.p4.x < cellCoor.p2.x)) {
        isInCell.x = true;
        }
      if (charCoor.p4.y < cellCoor.p4.y && charCoor.p4.y >= cellCoor.p1.y) {
        isInCell.y = true;
      }

    } else if (item.dir === "right") {

      if ((charCoor.p4.y <= cellCoor.p4.y && charCoor.p4.y > cellCoor.p1.y) ||
        (charCoor.p1.y > cellCoor.p1.y && charCoor.p1.y < cellCoor.p3.y)) {
        isInCell.y = true;
        }
      if (charCoor.p1.x >= cellCoor.p1.x && charCoor.p1.x < cellCoor.p2.x) {
        isInCell.x = true;
      }

    } else if (item.dir === "down") {

      if ((charCoor.p2.x <= cellCoor.p2.x && charCoor.p2.x > cellCoor.p1.x) ||
        (charCoor.p1.x > cellCoor.p1.x && charCoor.p1.x < cellCoor.p2.x)) {
        isInCell.x = true;
        }
      if (charCoor.p1.y < cellCoor.p4.y && charCoor.p1.y >= cellCoor.p1.y) {
        isInCell.y = true;
      }

    } else if (item.dir === "left") {

      if ((charCoor.p3.y <= cellCoor.p3.y && charCoor.p3.y > cellCoor.p2.y) ||
        (charCoor.p2.y > cellCoor.p2.y && charCoor.p2.y < cellCoor.p3.y)) {
        isInCell.y = true;
        }
      if (charCoor.p2.x > cellCoor.p1.x && charCoor.p2.x <= cellCoor.p2.x) {
        isInCell.x = true;
      }

    }
    isInCell.result = isInCell.x && isInCell.y;
    return isInCell
  }

  createFireArray(cell) {
    const fireWays = [];
    const wallDestroy = [];
    const charRemove = [];

    fireWays.push(cell);

    //  بررسی سلول مربوط به خود بمب
    const dirs = { up: "up", right: "right", down: "down", left: "left" };
    for (let key in dirs) {
    const isBombInCell = this.indexBuilder({ element: this.bomberMan, cell: cell, dir: dirs[key] });
      if (isBombInCell.result) {
        charRemove.push({ char: "BOMBERMAN", element: this.bomberMan });
        break;
      }
    }
    for (let key in dirs) {
      let enemyEl = [];
    this.enemies.map((element) => {
      const isEnInCell = this.indexBuilder({ element: element, cell: cell, dir: dirs[key] });
      if (isEnInCell.result) {
        enemyEl.push(element);
      }

    });
      if (enemyEl.length > 0) {
        enemyEl.map((element) => {
          charRemove.push({ char: "ENEMY", element: element });

        })
      }
    }



    // ======== Up Way:
    if (!cell.banDirs.includes("up")) {

      // مشخص کردن خط آتش بمب:
      for (let i = 1; i < this.powerExplosion + 1; i++) {
        const newCell = this.mapArr.find((element) => {
          return (element.index.x === cell.index.x && element.index.y === cell.index.y - i);
        });
        fireWays.push(newCell);

// آیا بمبر من در آتش انفجار است
        const isInCell = this.indexBuilder({ element: this.bomberMan, cell: newCell, dir: "up" });
        if (isInCell.result) charRemove.push({ char: "BOMBERMAN", element: this.bomberMan });

// آیا دشمنی در خط آتش انفجار قرار دارد
        this.enemies.map((element) => {
          const isEnInCell = this.indexBuilder({ element: element, cell: newCell, dir: "up" });
          if (isEnInCell.result) charRemove.push({ char: "ENEMY", element: element });

        })
// آیا دیواری در خط آتش انفجار قرار دارد
        if (newCell.banDirs.includes("up")) {
          const item = this.walls.find((element) => {
            const x = element.coordinate.p1.x / 50;
            const y = element.coordinate.p1.y / 50;
            return (x === cell.index.x && y === cell.index.y - (i + 1) )
          })
          if (item) wallDestroy.push(item);
          break;
        }

      }
      // دیوار بالایی چسبیده به بمب
    } else if(cell.index.y > 0) {
      const newCell = this.mapArr.find((element) => {
        return (element.index.x === cell.index.x && element.index.y === cell.index.y - 1);
      });
      const item = this.walls.find((element) => {
        const x = element.coordinate.p1.x / 50;
        const y = element.coordinate.p1.y / 50;
        return (x === newCell.index.x && y === newCell.index.y);
      })
      if (item) wallDestroy.push(item);
    }

    // ======== Right Way:
    if (!cell.banDirs.includes("right")) {

            // مشخص کردن خط آتش بمب:
      for (let i = 1; i < this.powerExplosion + 1; i++) {
        const newCell = this.mapArr.find((element) => {
          return (element.index.y === cell.index.y && element.index.x === cell.index.x + i);
        });
        fireWays.push(newCell);

        // آیا بمبر من در آتش انفجار است
        const isInCell = this.indexBuilder({ element: this.bomberMan, cell: newCell, dir: "right" });
        if (isInCell.result) charRemove.push({ char: "BOMBERMAN", element: this.bomberMan });

        // آیا دشمنی در خط آتش انفجار قرار دارد
        this.enemies.map((element) => {
          const isEnInCell = this.indexBuilder({ element: element, cell: newCell, dir: "right" });
          if (isEnInCell.result) charRemove.push({ char: "ENEMY", element: element });
        })
        // آیا دیواری در خط آتش انفجار قرار دارد
        if (newCell.banDirs.includes("right")) {
          const item = this.walls.find((element) => {
            const x = element.coordinate.p1.x / 50;
            const y = element.coordinate.p1.y / 50;
            return (y === cell.index.y && x === cell.index.x + (i + 1) )
          })
          if (item) wallDestroy.push(item);
          break;
        }

      }
      // دیوار چسبیده به سمت راست بمب
    } else if(cell.index.x < 12) {
      const newCell = this.mapArr.find((element) => {
        return (element.index.y === cell.index.y && element.index.x === cell.index.x + 1);
      });
      const item = this.walls.find((element) => {
        const x = element.coordinate.p1.x / 50;
        const y = element.coordinate.p1.y / 50;
        return (x === newCell.index.x && y === newCell.index.y);
      })
      if (item) wallDestroy.push(item);
    }

    // ======== Down Way:
    if (!cell.banDirs.includes("down")) {

      // مشخص کردن خط آتش بمب
      for (let i = 1; i < this.powerExplosion + 1; i++) {
        const newCell = this.mapArr.find((element) => {
          return (element.index.x === cell.index.x && element.index.y === cell.index.y + i);
        });
        fireWays.push(newCell);

        // آیا بمبر من در آتش انفجار است
        const isInCell = this.indexBuilder({ element: this.bomberMan, cell: newCell, dir: "down" });
        if (isInCell.result) charRemove.push({ char: "BOMBERMAN", element: this.bomberMan });

        // آیا دشمنی در خط آتش انفجار قرار دارد
        this.enemies.map((element) => {
          const isEnInCell = this.indexBuilder({ element: element, cell: newCell, dir: "down" });
          if (isEnInCell.result) charRemove.push({ char: "ENEMY", element: element });

        })
        // آیا دیواری در خط آتش انفجار قرار دارد
        if (newCell.banDirs.includes("down")) {
          const item = this.walls.find((element) => {
            const x = element.coordinate.p1.x / 50;
            const y = element.coordinate.p1.y / 50;
            return (x === cell.index.x && y === cell.index.y + (i + 1) )
          })
          if (item) wallDestroy.push(item);
          break;
        }

      }
      // دیوار چسبیده به پایین بمب
    } else if(cell.index.y < 12) {
      const newCell = this.mapArr.find((element) => {
        return (element.index.x === cell.index.x && element.index.y === cell.index.y + 1);
      });
      const item = this.walls.find((element) => {
        const x = element.coordinate.p1.x / 50;
        const y = element.coordinate.p1.y / 50;
        return (x === newCell.index.x && y === newCell.index.y);
      })
      if (item) wallDestroy.push(item);
    }

    // ======== Left Way:
    if (!cell.banDirs.includes("left")) {

      // مشخص کردن خط آتش انفجار بمبر
      for (let i = 1; i < this.powerExplosion + 1; i++) {
        const newCell = this.mapArr.find((element) => {
          return (element.index.y === cell.index.y && element.index.x === cell.index.x - i);
        });
        fireWays.push(newCell);

        // آیا بمبر من در آتش انفجار است
        const isInCell = this.indexBuilder({ element: this.bomberMan, cell: newCell, dir: "left" });
        if (isInCell.result) charRemove.push({ char: "BOMBERMAN", element: this.bomberMan });

        // آیا دشمنی در خط آتش انفجار قرار دارد
      this.enemies.map((element) => {
        const isEnInCell = this.indexBuilder({ element: element, cell: newCell, dir: "down" });
        if (isEnInCell.result) charRemove.push({ char: "ENEMY", element: element });
      })
        // آیا دیواری در خط آتش انفجار بمب قرار دارد
        if (newCell.banDirs.includes("left")) {
          const item = this.walls.find((element) => {
            const x = element.coordinate.p1.x / 50;
            const y = element.coordinate.p1.y / 50;
            return (y === cell.index.y && x === cell.index.x - (i + 1) )
          })
          if (item) wallDestroy.push(item);
          break;
        }

      }
      // دیوار چسبیده به سمت چپ بمبر
    } else if(cell.index.x > 0) {
      const newCell = this.mapArr.find((element) => {
        return (element.index.y === cell.index.y && element.index.x === cell.index.x - 1);
      });
      const item = this.walls.find((element) => {
        const x = element.coordinate.p1.x / 50;
        const y = element.coordinate.p1.y / 50;
        return (x === newCell.index.x && y === newCell.index.y);
      })
      if (item) wallDestroy.push(item);
    }

    return { fireWays, wallDestroy, charRemove };
  }

  // ========================= Explosion:
  explosion(fireArray) {
    // ===== Fire Explosion:
    const { fireWays, wallDestroy, charRemove } = fireArray;
    fireWays.map((element) => {
      const x = element.index.x * 50;
      const y = element.index.y * 50;
      const coordinates = {
        p1: {x: x, y: y},
        p2: {x: x + 50, y: y},
        p3: {x: x + 50, y: y + 50},
        p4: {x: x, y: y + 50},
      };

      this.fillTracer(this.bombMap, { fill: "orange" }, coordinates);
    });

    setTimeout(() => {
      this.renderBombs();
      this.renderStaticItems();
    }, 900);

    // ===== Remove Items:
    wallDestroy.map((element) => {
      const indexItem = this.walls.findIndex((item) => {
        return item.coordinate.p1.x === element.coordinate.p1.x && item.coordinate.p1.y === element.coordinate.p1.y;
      });
      if (indexItem !== -1) {
        this.walls.splice(indexItem, 1);
        this.analyseMap();
      }
    });

    // ===== Remove Characters:
    charRemove.map((element) => {
      if (element.char === "BOMBERMAN") {
        if (this.bomberMan.chance > 1) {
        this.bomberMan.chance--;
          this.bomberMan.coordinate = {
            p1: { x: 0, y: 0 },
            p2: { x: 50, y: 0 },
            p3: { x: 50, y: 50 },
            p4: { x: 0, y: 50 },
          };

        } else this.youLose();

      } else if (element.char === "ENEMY") {
        const item = element.element;
        this.enemies = this.enemies.filter((member) => {
          return !(member.coordinate.p1.x === item.coordinate.p1.x && member.coordinate.p1.y === item.coordinate.p1.y)
        });
      }
    });
    if (this.enemies.length === 0) this.youWin();
    this.renderMonitorDOM();
  };

  youLose() {
    this.messageEls.messageContainer.classList.remove("hidden");
    this.messageEls.messageContainer.classList.add("flex", "flex-row", "justify-center", "items-center");

    this.messageEls.messageContent.classList.remove("hidden");
    this.messageEls.messageContent.classList.add("flex", "flex-col", "justify-around", "items-center", "border-orange-600", "text-red-600");

    this.messageEls.messageText.textContent = "You Lose";


  };

  youWin() {
    this.messageEls.messageContainer.classList.remove("hidden");
    this.messageEls.messageContainer.classList.add("flex", "flex-row", "justify-center", "items-center");

    this.messageEls.messageContent.classList.remove("hidden");
    this.messageEls.messageContent.classList.add("flex", "flex-col", "justify-around", "items-center", "border-lime-600", "text-teal-800");

    this.messageEls.messageText.textContent = "You Win";

  };
  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~  Move Mechanism:
  checkAccidentByBombMan(enemy) {
    const bomb = this.bomberMan.coordinate;
    const enemi = enemy.coordinate;


    // check UP: دشمن از پایین به بمبرمن میرسد
    if ((bomb.p3.x <= enemi.p2.x && bomb.p3.x > enemi.p1.x ||
      bomb.p4.x >= enemi.p1.x && bomb.p4.x < enemi.p2.x) &&
   ( enemi.p1.y >= bomb.p4.y && enemi.p1.y < bomb.p1.y)) {
      if (this.bomberMan.chance > 1) {
      this.bomberMan.chance--;
        this.bomberMan.coordinate = {
          p1: { x: 0, y: 0 },
          p2: { x: 50, y: 0 },
          p3: { x: 50, y: 50 },
          p4: { x: 0, y: 50 },
        };
        this.renderMonitorDOM();
      }
      else this.youLose();

      // check Right: دشمن از سمت راست به بمبرمن میرسد
    } else if ((bomb.p2.y < enemi.p4.y && bomb.p2.y >= enemi.p1.y ||
      bomb.p3.y <= enemi.p4.y && bomb.p3.y > enemi.p1.y) &&
    (enemi.p1.x < bomb.p2.x && enemi.p1.x >= bomb.p1.x)) {
      if (this.bomberMan.chance > 1) {
      this.bomberMan.chance--;
        this.bomberMan.coordinate = {
          p1: { x: 0, y: 0 },
          p2: { x: 50, y: 0 },
          p3: { x: 50, y: 50 },
          p4: { x: 0, y: 50 },
        };
        this.renderMonitorDOM();
      }
      else this.youLose();

      // check Down:دشمن از بالا به بمبرمن میرسد
    } else if ((bomb.p2.x > enemi.p4.x && bomb.p2.x <= enemi.p3.x ||
      bomb.p1.x >= enemi.p4.x && bomb.p1.x < enemi.p3.x) && (
      enemi.p4.y >= bomb.p1.y && enemi.p4.y < bomb.p4.y)) {
      if (this.bomberMan.chance > 1) {
      this.bomberMan.chance--;
        this.bomberMan.coordinate = {
          p1: { x: 0, y: 0 },
          p2: { x: 50, y: 0 },
          p3: { x: 50, y: 50 },
          p4: { x: 0, y: 50 },
        };
        this.renderMonitorDOM();
      } else this.youLose();

      // check Left: دشمن از چپ با بمبرمن میرسد
    } else if ((bomb.p1.y < enemi.p3.y && bomb.p1.y >= enemi.p2.y ||
      bomb.p4.y <= enemi.p3.y && bomb.p4.y > enemi.p2.y) && (
      enemi.p2.x >= bomb.p1.x && enemi.p2.x < bomb.p2.x)) {
      if (this.bomberMan.chance > 1) {
      this.bomberMan.chance--;
        this.bomberMan.coordinate = {
          p1: { x: 0, y: 0 },
          p2: { x: 50, y: 0 },
          p3: { x: 50, y: 50 },
          p4: { x: 0, y: 50 },
        };
        this.renderMonitorDOM();
      } else this.youLose();
    }
  }

  move() {
    this.enemies.map((element) => {
      this.isBan(element);
      this.checkAccidentByBombMan(element);
      if (!element.banDirs.includes(element.direction)) {
        this.beMove(element, 5);
      } else {
        this.selectDirection(element);
      }
    });
    if (this.bomberMan.direction !== "") {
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
  renderMonitorDOM() {

      this.monitorDOM.innerHTML = "";
      const bChanceEl = document.createElement("p");
      bChanceEl.textContent = `Bomber Man Life: ${this.bomberMan.chance}`;

      const eNumEl = document.createElement("p");
      eNumEl.textContent = `Number of Enemy: ${this.enemies.length}`;

      this.monitorDOM.appendChild(bChanceEl);
      this.monitorDOM.appendChild(eNumEl);


  };
}

export default Game;
