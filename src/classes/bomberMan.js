class BomberMan {
  constructor(coordinate, chance) {
    this.coordinate = coordinate;
    this.chance = chance;
    this.weapons = {};
    this.direction = "";
    this.banDirs = [];
  }
}

export default BomberMan;
