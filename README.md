# Ultima corsa

## React Client Application Routes

- Route `/`: home page for not authenticated users with the rules of the game
- Route `/game`: home page for authenticated users with the map and the start button to begin the game
- Route `/game/play`: page where the user can play (only for authenticated users)
- Route `/game/results`: page that shows the result of the game played (only for authenticated users)
- Route `/game/topscores`: page that shows the users' top scores (only for authenticated users)
- Route `/login`: login route
- Wrong route: fallback page with error

## API Server

- POST `/api/sessions`
  - request parameters: none
  - request body: none
  - response body content: a user object with username and password or error message
  - possible responses: 200 - OK, 401 - Unauthorized
  - example of body in case of success:
    ```
    {
      "uID": "1",
      "username": "armadillo"
    }
    ```
  - example of body in case of 401:
    ```
    {
      "error": "Incorrect username or password"
    }
    ```

- GET `/api/sessions/current`
  - request parameters: none
  - request body: none
  - response body content: the current session or error message
  - possible responses: 200 - OK, 401 - Unauthorized
  - example of body in case of success:
    ```
    {
      "uID": "1",
      "username": "armadillo"
    }
    ```
  - example of body in case of 401:
    ```
    {
      "error": "Not authenticated"
    }
    ```

- DELETE `/api/sessions/current`
  - request parameters: none
  - request body: none
  - response body: none
  - possible responses: 200 - OK

- GET `/api/users/topscores`
  - request parameters: none
  - request body: none
  - response body content: the list of top scores for every user or error message
  - possible responses: 500 - Internal Server Error (answer with no body), 200 - OK, 401 - Unauthorized
  - example of body in case of success:
      ```
      {
        [
          {
            "uID": 1,
            "username": "armadillo",
            "topScore": "34",
          },
          ...
        ]
      }
      ```
  - example of body in case of 401:
    ```
    {
      "error": "Not authenticated"
    }
    ```

- GET `/api/routes`
  - request parameters: none
  - request body: none
  - response body content: the list of the routes in the network or error message
  - possible responses: 500 - Internal Server Error (answer with no body), 200 - OK, 404 - Not Found, 401 - Unauthorized
  - example of body in case of success:
      ```
      {
        [
          {
            "station1": {
              "sID": 1,
              "name": "Largo Nuvole"
            },
            "station2": {
              "sID": 2,
              "name": "Centrale"
            },
            "line": {
              "lID": 1,
              "name": "Linea Rossa"
            }
          },
          ...
        ]
      }
      ```
  - example of body in case of 401:
    ```
    {
      "error": "Not authenticated"
    }
    ```
  - example of body in case of 404:
    ```
    {
      "error": "No routes found"
    }
    ```

- POST `/api/game/start`
  - request parameters: none
  - request body: none
  - response body content: valid start station and end station or error message
  - possible responses: 500 - Internal Server Error (answer with no body), 200 - OK, 404 - Not Found, 401 - Unauthorized
  - example of body in case of success:
    ```
    {
      "startStation": {
        "sID": 13,
        "name": "Campo dell'Eco"
      },
      "endStation": {
        "sID": 1,
        "name": "Largo Nuvole"
      }
    }
    ```
  - example of body in case of 401:
    ```
    {
      "error": "Not authenticated"
    }
    ```
  - example of body in case of 404 (no routes):
    ```
    {
      "error": "No routes found"
    }
    ```
  - example of body in case of 404 (no stations):
    ```
    {
      "error": "No stations found"
    }
    ```
  - example of body in case of 404 (no valid end station):
    ```
    {
      "error": "No valid end station found"
    }
    ```

- POST `/api/game/end`
  - request parameters: none
  - request body: the path of the game
  - response body content: isValid (true if path is valid) and isTopScore (true if top score for user) flags, the final score and the list of events happened on the path or error message
  - possible responses: 500 - Internal Server Error (answer with no body), 200 - OK, 404 - Not Found, 401 - Unauthorized, 422 - Unprocessable Entity
  - example of request body (valid path):
    ```
    {
      "path": [
        {
          "station1ID": 13,
          "station2ID": 8,
          "lID": 3
        },
        {
          "station1ID": 8,
          "station2ID": 6,
          "lID": 3
        },
        {
          "station1ID": 6,
          "station2ID": 2,
          "lID": 2
        }
      ]
    }
    ```
  - example of body in case of success and valid path:
    ```
    {
      "isValid": true,
      "score": 29,
      "isTopScore": "true"
      "events": [
        {
          "eID": 1
          "description": "Accarezzi un bel cane",
          "effect": 4
        }, 
        {
          "eID": 2
          "description": "Passeggero gentile",
          "effect": 3
        },
        {
          "eID": 3
          "description": "Trovi una moneta",
          "effect": 2
        }
      ],
    }
    ```
  - example of body in case of success and invalid path:
    ```
    {
      "isValid": false,
      "score": 0,
      "isTopScore": false,
      "events": []
    }
    ```
  - example of body in case of 401:
    ```
    {
      "error": "Not authenticated"
    }
    ```
  - example of body in case of 404 (no routes):
    ```
    {
      "error": "No routes found"
    }
    ```
  - example of body in case of 404 (no stations):
    ```
    {
      "error": "No stations found"
    }
    ```
  - example of body in case of 404 (no user):
    ```
    {
      "error": "User 1 not found"
    }
    ```
  - example of body in case of 404 (no game for user):
    ```
    {
      "error": "Current game of user 1 not found"
    }
    ```
  - example of body in case of 422 (wrong body):
    ```
    {
      "validationErrors": {
        "path": "Invalid value"
      }
    }
    ```

## Database Tables

- Table `users` - table of the users of the application, contains uID, username, topScore, hash, salt
- Table `stations` - list of all the stations of the network, contains sID, name
- Table `lines` - list of all the lines of the network, contains lID, name
- Table `routes` - list of all the routes of the network, contains station1, station2, line, where station1 -> station2*
- Table `events` - list of all the events that can happen along the path, contains eID, description, effect
- Table `current_games` - table of the current games of the users saved in the server, contains uID, startStation, endStation, startedAt

*by design choice for each route a - b in the database, a -> b and b -> a are stored

## Main React Components

- `GamePage`(in `GamePage.jsx`): shows the map of the metro (without the connections) and the routes cards,
user can select/deselect routes according to start and end station and send the chosen path to be evaluated
- `Header` (in `Header.jsx`): shows the NavBar with the logo, the login/logout buttons, the name of the logged user and the link to `UserScoreList` (if logged)
- `LoginForm` (in `LoginForm.jsx`): shows the login form where user can enter username and password
- `NetworkPage` (in `NetworkPage.jsx`): shows the map of the metro and the start button, main page if logged
- `NotFound` (in `NotFound.jsx`): error page if route is wrong
- `ResultPage` (in `ResultPage.jsx`): shows the result of the game, if the path is valid shows the events
happened one at a time
- `RulesPage` (in `RulesPage.jsx`): lists the rules of the game, main page if not logged
- `UserScoreList` (in `UserScoreList.jsx`): shows the global list of the best score for every user

## Screenshot

![Screenshot](./img/leaderboard.png)

![Screenshot](./img/game.png)


## Users Credentials

| Id  | Username  | Password |
| :-: | :-------: | -------- |
|  1  | armadillo | password |
|  2  | schiocco  | password |
|  3  |  giulio   | password |
|  4  |   zero    | password |