function Route(station1, station2, line) {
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

function Game(uID, startStation = null, endStation = null, startedAt = null){
  this.uID = uID;
  this.startStation = startStation;
  this.endStation = endStation;
  this.startedAt = startedAt;
}

export {Route, Result, Game};