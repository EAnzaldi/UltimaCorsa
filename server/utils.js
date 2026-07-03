export function getStartAndEndStations(stations, routes){
  let startStation = stations[getRandomInt(stations.length)];
  //console.log("Chosen start station:" + startStation.name);
  let dist = bfs(startStation, stations, routes);
  let distantStations = stations.filter(s => dist[s.sID-1] == -1);
  if (distantStations.length === 0) {
    return { error: "No valid end station found" };
  }
  let endStation = distantStations[getRandomInt(distantStations.length)];
  //console.log("Chosen end station:" + endStation.name);
  return {startStation, endStation};
}

export function isPathValid(startStationID, endStationID, routes, path){
  //empty path
  if(!path || path.length === 0){
    //console.log("empty path");
    return false;
  }
    
  //normalize from bidirectional to unidirectional
  path = normalizePath(startStationID, path);
  if(!path){//discontinued path
    //console.log("discontinued path");
    return false;
  }
  //validates end stations
  if(endStationID != path[path.length-1].station2ID){//end station not observed
    //console.log("end station not observed");
    return false;
  }
  //validates the routes
  let routesIsVisited= new Array(routes.length).fill(false);
  for(let i=0; i<path.length; i++){
    let found = false;
    for(let j=0; j<routes.length; j++){
      let routeExists = path[i].station1ID===routes[j].station1.sID
                        && path[i].station2ID===routes[j].station2.sID
                        && path[i].lID === routes[j].line.lID;
      if(routeExists && !routesIsVisited[j]){
        routesIsVisited[j]= true;
        found = true;
        break;
      }
    }
    if(!found){
      //console.log("route not found or duplicated");
      return false;
    }
  }
  return true;
}

function normalizePath(startStationID, path){
  let currentStation = startStationID;
  const normalized = [];
  for(const seg of path){
    if(seg.station1ID === currentStation){//route not changed
      normalized.push(seg);
      currentStation = seg.station2ID;
    } else if(seg.station2ID === currentStation){//swap stations
      normalized.push({...seg, station1ID: seg.station2ID, station2ID: seg.station1ID});
      currentStation = seg.station1ID;
    } else {
      return null;//discontinued path, can't normalize
    }
  }

  //console.log("NORMALIZED" + normalized);
  return normalized;
}

const DISTANCE = 3;

function bfs(startStation, stations, routes){
  const queue = [startStation];
  let dist = new Array(stations.length).fill(-1);
  let found = false;
  dist[startStation.sID-1]=0;
  while (queue.length > 0){
    const current = queue.shift();
    if (current === null) continue;
    //console.log("Current station: ", current.name)
    let adj = findAdjacents(current, routes, dist);
    found = adj.some(s => {
      if((dist[current.sID-1] + 1) === DISTANCE){
        return true;//Found station with dist=3
      }
      dist[s.sID-1] = dist[current.sID-1] + 1;
      return false;
    });
    //console.log("Distance vector" + dist);
    if (!found) {
      queue.push(...adj);
    }
  }

  return dist;
}

export function filterRoutes(routes){
  const filteredRoutes = [];

  for(const r of routes){
    let alreadyExists = false;
    for(const f of filteredRoutes){
      const sameLine = r.line.lID === f.line.lID;
      const sameStations =
        (r.station1.sID === f.station1.sID && r.station2.sID === f.station2.sID) ||
        (r.station1.sID === f.station2.sID && r.station2.sID === f.station1.sID);
      if(sameLine && sameStations){
        alreadyExists = true;
        break;
      }
    }
    if(!alreadyExists){
      filteredRoutes.push(r);
    }
  }

  return filteredRoutes;
}

export function generateEvents(events, number){
  let generatedEvents = [];
  for(let i=0; i<number; i++)
    generatedEvents.push(events[getRandomInt(events.length)]);
  return generatedEvents;
}

export function dateToString(date){
  return date.format('YYYY-MM-DD HH:mm:ss');
}

function getRandomInt(max) {
  return Math.floor(Math.random() * max);// range [0, max)
}

function findAdjacents(current, routes, dist){
  return routes.filter(r => r.station1.sID === current.sID
                          && dist[r.station2.sID-1] === -1)
                .map(r => r.station2);
}