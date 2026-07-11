class Bomb {
  constructor(coordinate, power, time, mapContext) {
    this.coordinate = coordinate;
    this.powerExplosion = power;
    this.remainTime = time;
    this.ctx = mapContext;
  }
}

export default Bomb;
