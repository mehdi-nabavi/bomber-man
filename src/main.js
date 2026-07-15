import Game from "./classes/game";
import BomberMan from "./classes/bomberMan";
import Enemy from "./classes/enemy";
import Wall from "./classes/wall";
import Block from "./classes/block";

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

  const monitorEl = document.querySelector("#monitor");
  const messageEls = {
    messageContainer: document.querySelector("#message-container"),
    messageContent: document.querySelector("#message-content"),
    messageText: document.querySelector("#message-text"),
  };

  const tryAgainBtn = document.querySelector("#try-again");


  const startGameHandler = () => {
    if (interval === null) {
      console.log("Start Game");
      messageEls.messageContainer.classList.remove("flex", "flex-row", "justify-center", "items-center");
      messageEls.messageContainer.classList.add("hidden");

      messageEls.messageContent.classList.remove("flex", "flex-row", "justify-center", "items-center");
      messageEls.messageContent.classList.add("hidden");
      playGame();
    }
  };

  let game = null;
  let interval = null;

  startBtn.addEventListener("click", startGameHandler);



  tryAgainBtn.addEventListener("click", () => {
    if (interval) clearInterval(interval);
    messageEls.messageContainer.classList.remove("flex", "flex-row", "justify-center", "items-center");
    messageEls.messageContainer.classList.add("hidden");

    messageEls.messageContent.classList.remove("flex", "flex-col", "justify-around", "items-center");
    messageEls.messageContent.classList.add("hidden");

    playGame();
  });




  const playGame = () => {
    game = null;

    const staticBoom = document.querySelector("#static-map");
    const dynamicBoom = document.querySelector("#dynamic-map");
    const bombBoom = document.querySelector("#bomb-map");
    const maps = {};
    maps.staticMap = staticBoom.getContext("2d");
    maps.dynamicMap = dynamicBoom.getContext("2d");
    maps.bombMap = bombBoom.getContext("2d");


    const creator = new Creator();
    const blocks = creator.blocks();
    const walls = creator.walls(26);
    const bombMan = creator.bombMan();
    const enemies = creator.enemies(5, [...blocks, ...walls]);
    game = new Game(blocks, walls, enemies, bombMan, maps, monitorEl, messageEls);
    game.renderStaticItems();
    game.renderDynamicItems();

    // ______________________________________________________ Listener:


    document.addEventListener("keyup", (event) => {
      event.preventDefault();
      game.bomberMan.direction = "";
    });

    document.addEventListener("keydown", (event) => {
      event.preventDefault();
      if (event.key === "ArrowUp") game.bomberMan.direction = "up";
      if (event.key === "ArrowRight") game.bomberMan.direction = "right";
      if (event.key === "ArrowDown") game.bomberMan.direction = "down";
      if (event.key === "ArrowLeft") game.bomberMan.direction = "left";
    });

    document.addEventListener("keydown", (event) => {
      event.preventDefault();
      if (event.key === " ") {
        game.createBomb();
      }
    })
    game.renderMonitorDOM();
    game.analyseMap();
    interval = setInterval(() => {
      game.move();
      game.renderDynamicItems();
    }, 75);

    stopBtn.addEventListener("click", () => {
      clearInterval(interval);
      interval = null;
      game = null;

    });
  };
});
