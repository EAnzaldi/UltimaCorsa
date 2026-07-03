import {Route, Result} from "../game.mjs";

const SERVER_URL = 'http://localhost:3001/api';

/**
 * This function wants username and password inside a "credentials" object.
 * It executes the log-in.
 */
const logIn = async (credentials) => {
    return await fetch(SERVER_URL + '/sessions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(credentials),
    }).then(handleInvalidResponse)
    .then(response => response.json());
};
  
/**
 * This function is used to verify if the user is still logged-in.
 * It returns a JSON object with the user info.
 */
const getUserInfo = async () => {
    return await fetch(SERVER_URL + '/sessions/current', {
        credentials: 'include'
    }).then(handleInvalidResponse)
    .then(response => response.json());
};
  
/**
 * This function destroy the current user's session (executing the log-out).
 */
const logOut = async() => {
return await fetch(SERVER_URL + '/sessions/current', {
    method: 'DELETE',
    credentials: 'include'
}).then(handleInvalidResponse);
}

const getRoutes = async () => {
    return await fetch(SERVER_URL + '/routes', {
        method: 'GET',
        headers: {
                'Content-Type': 'application/json',
        },
        credentials: 'include'
    })
    .then(handleInvalidResponse)
    .then(res => res.json())
    .then(mapToRouteObj);
}

const startGame = async () => {
    return await fetch(SERVER_URL + '/game/start', {
        method: 'POST',
        headers: {
                'Content-Type': 'application/json',
        },
        credentials: 'include'
    })
    .then(handleInvalidResponse)
    .then(res => res.json());
}

const endGame = async (path) => {
    //console.log(JSON.stringify({path: path}));
    return await fetch(SERVER_URL + '/game/end', {
        method: 'POST',
        headers: {
                'Content-Type': 'application/json',
        },
        credentials: 'include',
        body:  JSON.stringify({path: path})
    })
    .then(async res => {
        const data = await res.json();
        //console.log("SERVER RESPONSE:", data);
        return mapToResultObj(data);
    });
}

const getTopUsers = async (path) => {
    return await fetch(SERVER_URL + '/users/topscores', {
        method: 'GET',
        headers: {
                'Content-Type': 'application/json',
        },
        credentials: 'include'
    })
    .then(handleInvalidResponse)
    .then(res => res.json());
}

function handleInvalidResponse(response) {
    if (!response.ok) { throw new Error(response.statusText) }
    let type = response.headers.get('Content-Type');
    if (type !== null && type.indexOf('application/json') === -1){
        throw new TypeError(`Expected JSON, got ${type}`)
    }
    return response;
}

function mapToRouteObj(apiRoutes) {
    return apiRoutes.map((r, i) => new Route(i, r.station1, r.station2, r.line));
}

function mapToResultObj(apiResult) {
    return new Result(apiResult.isValid, apiResult.score, apiResult.isTopScore, apiResult.events);
}

const API = {logIn, getUserInfo, logOut, getRoutes, startGame, endGame, getTopUsers};
export default API;