import express from "express";
import morgan from "morgan";
import cors from "cors";
import UserDao from "./dao-users.js";
import passport from 'passport';
import LocalStrategy from 'passport-local';
import session from 'express-session';
import {check, validationResult} from 'express-validator';
import { RouteDao, StationDao, EventDao, GameDao } from "./dao-game.js";
import { getStartAndEndStations, isPathValid, generateEvents, dateToString, filterRoutes } from "./utils.js"
import { Result, Game } from "./models/models.js";
import dayjs from "dayjs";

const userDao = new UserDao();
const routeDao = new RouteDao();
const stationDao = new StationDao();
const eventDao = new EventDao();
const gameDao = new GameDao();

/*** init express and set up the middlewares ***/
const app = express();
app.use(morgan('dev'));
app.use(express.json());


/** Set up and enable Cross-Origin Resource Sharing (CORS) **/
const corsOptions = {
    origin: 'http://localhost:5173',
    credentials: true
};
app.use(cors(corsOptions));

/** Set up authentication strategy to search in the DB a user with a matching password.
 * The user object will contain other information extracted by the method userDao.getUserByCredentials() (i.e., id, username, name).
 **/
passport.use(new LocalStrategy(async function verify(username, password, callback) {
    const user = await userDao.getUserByCredentials(username, password)
    if(!user)
      return callback(null, false, 'Incorrect username or password');

    return callback(null, user); // NOTE: user info in the session (all fields returned by userDao.getUserByCredentials(), i.e, id, username, name)
}));

// Serializing in the session the user object given from LocalStrategy(verify).
passport.serializeUser(function (user, callback) {
    callback(null, user);
});

// Starting from the data in the session, we extract the current (logged-in) user.
passport.deserializeUser(function (user, callback) {
    return callback(null, user); // this will be available in req.user
});

/** Creating the session */

app.use(session({
  secret: "This is a very secret information used to initialize the session!",
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.authenticate('session'));


/** Defining authentication verification middleware **/
const isLoggedIn = (req, res, next) => {
    if(req.isAuthenticated()) {
      return next();
    }
    return res.status(401).json({error: 'Not authorized'});
}

/*** Validation utils ***/
const gameValidation = [
    check('path').isArray(),
    check('path.*.station1ID').isInt(),
    check('path.*.station2ID').isInt(),
    check('path.*.lID').isInt(),
];

// This function is used to handle validation errors
const onValidationErrors = (validationResult, res) => {
    const errors = validationResult.formatWith(errorFormatter);
    return res.status(422).json({validationErrors: errors.mapped()});
};

// Only keep the error message in the response
const errorFormatter = ({msg}) => {
    return msg;
};

/*** Users APIs ***/

// POST /api/sessions
// This route is used for performing login.
app.post('/api/sessions', function(req, res, next) {
    passport.authenticate('local', (err, user, info) => {
        if (err)
            return next(err);
        if (!user) {
            // display wrong login messages
            return res.status(401).json({ error: info});
        }
        // success, perform the login and extablish a login session
        req.login(user, (err) => {
            if (err)
            return next(err);

            // req.user contains the authenticated user, we send all the user info back
            // this is coming from userDao.getUserByCredentials() in LocalStratecy Verify Function
            return res.json(req.user);
        });
    })(req, res, next);
  });

  // GET /api/sessions/current
  // This route checks whether the user is logged in or not.
  app.get('/api/sessions/current', (req, res) => {
    if(req.isAuthenticated()) {
      res.status(200).json(req.user);}
    else
      res.status(401).json({error: 'Not authenticated'});
  });

  // DELETE /api/sessions/current
  // This route is used for loggin out the current user.
  app.delete('/api/sessions/current', (req, res) => {
    req.logout(() => {
      res.end();
    });
  });

  // GET /api/users/topscores
  // This route gets the users' top scores.
  app.get('/api/users/topscores', isLoggedIn, (req, res) => {
    userDao.getTopScores()
    .then(scores => res.status(200).json(scores))
    .catch((err) => res.status(500).end());
  });

/*** Game APIs ***/

// This route lists all the routes.
// GET /api/routes
app.get("/api/routes", isLoggedIn, (req, res) => {
  routeDao.listRoutes()
    .then(routes => {
      if (routes.error) {
        return res.status(404).json(routes);
      }
      let filteredRoutes = filterRoutes(routes);
      res.status(200).json(filteredRoutes);
    })
    .catch((err) => res.status(500).end());
});

// This route starts the game returning start and end stations.
// POST /api/game/start
app.post("/api/game/start", isLoggedIn, async (req, res) => {
    try {
      const startedAt = dayjs();

      const routes = await routeDao.listRoutes();
      const stations = await stationDao.listStations();
      
      if (routes.error) {
        return res.status(404).json(routes);
      }
      if (stations.error) {
        return res.status(404).json(stations);
      }

      let id = req.user.uID;
      let game = await gameDao.getCurrentGameByUserId(id);

      if(!game.error){
        await gameDao.deleteCurrentGame(game);
      }
      
      let result = getStartAndEndStations(stations, routes);
      if (result.error) {
        return res.status(404).json(result);
      }
      let {startStation, endStation} = result;
      //console.log(startStation + endStation);

      game = new Game(id, startStation, endStation, dateToString(startedAt));

      await gameDao.createCurrentGame(game);

      res.status(200).json({startStation, endStation});
    } catch (err) {
      res.status(500).end();
    }
});

const BASE_SCORE = 20;
const TIME = 90 //sec
const EPS = 2; //sec

// This route end the game validating the result and calculating the score.
// POST /api/game/end
app.post("/api/game/end", isLoggedIn, gameValidation,
  async (req, res) => {
    const invalidFields = validationResult(req);

    if (!invalidFields.isEmpty()) {
        return onValidationErrors(invalidFields, res);
    }

    let id =  req.user.uID;
    let path = req.body.path;

    try {
      const endedAt = dayjs();
      //console.log("ENDED AT " + dateToString(endedAt));

      const routes = await routeDao.listRoutes();
      const events = await eventDao.listEvents();
      let user = await userDao.getUserById(id);

      if (routes.error) {
        return res.status(404).json(routes);
      }
      if (events.error) {
        return res.status(404).json(events);
      }
      if (user.error){
        return res.status(404).json(user);
      }

      let game = await gameDao.getCurrentGameByUserId(id);
      if (game.error || !game.startStation
        || !game.endStation || !game.startedAt) {
        return res.status(404).json(game);
      }

      await gameDao.deleteCurrentGame(game);

      let result = new Result();

      let startedAt = dayjs(game.startedAt);
      //console.log("STARTED AT " + dateToString(startedAt));
      let diff = endedAt.diff(startedAt, 'second');
      //console.log("DIFF: " + diff);
      let isTimeOk = diff <= (TIME + EPS);//client send data with time > TIME + eps -> INVALID

      if(!isTimeOk){
        //console.log("TIME NOT OK")
        return res.status(200).json(result);
      }

      let isPathOk = isPathValid(game.startStation.sID, game.endStation.sID, routes, path);

      //console.log(path);
      if(!isPathOk){
        //console.log("PATH NOT OK")
        return res.status(200).json(result);
      }

      result.isValid=true;

      result.events = generateEvents(events, path.length);
      //console.log(result.events);

      result.score = BASE_SCORE;
      result.events.forEach(e => {
        result.score += e.effect;
      });

      result.score = Math.max(result.score, 0);//no negative final score

      if(user.topScore<result.score){
        result.isTopScore=true;
        userDao.updateTopScore(id, result.score);
      }

      //console.log(result)

      res.status(200).json(result);
    } catch (err) {
      res.status(500).end();
    }
});

const PORT = 3001;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}/`));