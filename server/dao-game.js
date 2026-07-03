import db from "./db.js";
import {Route, Game} from "./models/models.js"

export function RouteDao() {
    // This function retrieves the whole list of routes from the database.
  this.listRoutes = () => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT routes.station1, routes.station2, routes.line,
                    s1.name as station1Name, s2.name as station2Name,
                    lines.name as lineName
                    FROM routes
                  JOIN stations AS s1 ON routes.station1 = s1.sID
                  JOIN stations AS s2 ON routes.station2 = s2.sID
                  JOIN lines ON routes.line = lines.lID`;
      db.all(sql, [], (err, rows) => {
        if(err)
          reject(err);
        else {
          const routes = rows.map((r) => new Route(
            {sID: r.station1, name: r.station1Name},
            {sID: r.station2, name: r.station2Name},
            {lID: r.line, name: r.lineName}
          ));
          if(routes.length === 0){
            resolve({error: 'No routes found'});
          } else {
            resolve(routes);
          }
        }
      });
    });
  }
}

export function StationDao() {
    // This function retrieves the whole list of stations from the database.
  this.listStations = () => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT stations.* FROM stations`;
      db.all(sql, [], (err, rows) => {
        if(err)
          reject(err);
        else {
          const stations = rows.map((s) => ({sID: s.sID, name: s.name}));
          if(stations.length === 0){
            resolve({error: 'No stations found'});
          } else {
            resolve(stations);
          }
        }
      });
    });
  }
}

export function EventDao() {
    // This function retrieves the whole list of events from the database.
  this.listEvents = () => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT events.* FROM events`;
      db.all(sql, [], (err, rows) => {
        if(err)
          reject(err);
        else {
          const events = rows.map((e) => ({eID: e.eID, description: e.description, effect: e.effect}));
          if(events.length === 0){
            resolve({error: 'No events found'});
          } else {
            resolve(events);
          }
        }
      });
    });
  }
}

export function GameDao() {
    // This function retrieves current game of the user uID from the database.
  this.getCurrentGameByUserId = (uID) => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT cg.uID, cg.startedAt,
                  s1.sID AS startStationId, s1.name AS startStationName,
                  s2.sID AS endStationId, s2.name AS endStationName
                  FROM current_games cg
                  JOIN stations AS s1 ON cg.startStation = s1.sID
                  JOIN stations AS s2 ON cg.endStation = s2.sID
                  WHERE cg.uID=?`;
      db.get(sql, [uID], (err, row) => {
        if(err)
          reject(err);
        else {
          if(!row){
            return resolve({error: `Current game of user ${uID} not found`});
          }
          const game = new Game(row.uID, 
            {sID: row.startStationId, name: row.startStationName},
            {sID: row.endStationId, name: row.endStationName},
            row.startedAt);
          resolve(game);
        }
      });
    });
  }

  this.createCurrentGame = (game) => {
    return new Promise((resolve, reject) => {
      const query = 'INSERT INTO current_games (uID, startStation, endStation, startedAt) VALUES(?, ?, ?, ?)';

      db.run(query, [game.uID, game.startStation.sID, game.endStation.sID, game.startedAt], function (err) {
          if (err) {
              reject(err);
          } else {
            resolve(game);
          }
          
      });
    });
  }

  this.deleteCurrentGame = (game) => {
    return new Promise((resolve, reject) => {
        const query = 'DELETE FROM current_games WHERE uID = ?';
        db.run(query, [game.uID], function (err) {
            if (err) {
                reject(err);
            } else
                resolve(this.changes);
        });
    });
  }

}