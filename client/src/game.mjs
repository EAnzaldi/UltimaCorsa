function Route(id, station1, station2, line) {
  this.id = id;
  this.station1 = station1;
  this.station2 = station2;
  this.line = line;
}

function Result(isValid = false, score = 0, isTopScore = false, events = []){
  this.isValid = isValid;
  this.score = score;
  this.isTopScore = isTopScore;
  this.events = events;
}

export {Route, Result};