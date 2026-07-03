import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './App.css'
import { useState, useEffect } from 'react';
import { Route, Routes, Navigate } from 'react-router';
import { RulesPage } from './components/RulesPage.jsx';
import { Header } from './components/Header.jsx';
import { LoginForm } from './components/LoginForm.jsx';
import { NetworkPage } from './components/NetworkPage.jsx'
import { GamePage } from './components/GamePage.jsx'
import { ResultPage } from './components/ResultPage.jsx'
import { UserScoreList } from './components/UserScoreList.jsx'
import NotFound from './components/NotFound.jsx'
import API from'./API/API.js'
import '../theme.css'

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [path, setPath] = useState([]);
  const [startStation, setStartStation] = useState(null);
  const [endStation, setEndStation] = useState(null);
  const [gameResults, setGameResults] = useState(null);
  const [topUsers, setTopUsers] = useState([]);

  useEffect(() => {
        // Checking if the user is already logged-in
        // This useEffect is called only the first time the component is mounted (i.e., when the page is (re)loaded.)
        API.getUserInfo()
            .then(user => {
                setLoggedIn(true);
                setUser(user);  // here you have the user info, if already logged in
            }).catch(e => {
                setLoggedIn(false);
                setUser(null);
            }); 
    }, []);

    /**
     * This function handles the login process.
     * It requires a username and a password inside a "credentials" object.
     */
    const handleLogin = async (credentials) => {
        const user = await API.logIn(credentials);
        setUser(user);
        setLoggedIn(true);
    };

    /**
     * This function handles the logout process.
     */ 
    const handleLogout = async () => {
        await API.logOut();
        // clean up everything
        setLoggedIn(false);
        setUser(null);
        setRoutes([]);
        setPath([]);
        setStartStation(null);
        setEndStation(null);
        setGameResults(null);
    };

    const loadRoutes = async () => {
      await API.getRoutes()
            .then(routes => {
                setRoutes(routes);
            }).catch(e => {
                //console.log(e);
                setRoutes([]);
      }); 
    }

    const startGame = async () => {
      setRoutes([]);
      setPath([]);
      setGameResults(null);
      await API.startGame()
            .then(stations => {
                setStartStation(stations.startStation);
                setEndStation(stations.endStation);
            }).catch(e => {
                //console.log(e);
                setStartStation(null);
                setEndStation(null);
      }); 
    }

    const endGame = async (path) => {
      const cleanPath = path.map(r => ({
        station1ID: r.station1.sID,
        station2ID: r.station2.sID,
        lID: r.line.lID
      }));
      await API.endGame(cleanPath)
            .then(res => {
                setGameResults(res);
            }).catch(e => {
                //console.log(e);
                setGameResults(null);
      }); 
    }

    const getTopUsers = async () => {
      await API.getTopUsers()
            .then(users => {
                setTopUsers(users);
            }).catch(e => {
                //console.log(e);
                setTopUsers([]);
      }); 
    }

  return (
    <>
      <Header
        loggedIn={loggedIn} handleLogout={handleLogout} user={user}/>
      <Routes>
        <Route path="/" element={ !loggedIn ? <RulesPage/> : <Navigate replace to="/game" />}></Route>
        <Route path="/login" element={ !loggedIn ? <LoginForm  handleLogin={handleLogin}/> : <Navigate replace to="/game"/>}></Route>
        <Route path="/game" element={ loggedIn ? <NetworkPage startGame={startGame}/> : <Navigate replace to="/" />}></Route>
        <Route path="/game/play" element={loggedIn ?
                                  <GamePage routes={routes}
                                            setRoutes={setRoutes}
                                            path={path}
                                            setPath={setPath}
                                            loadRoutes={loadRoutes}
                                            startStation={startStation}
                                            endStation={endStation}
                                            endGame={endGame}/> : <Navigate replace to="/" />}></Route>
        <Route path="/game/results" element={loggedIn ?
                                  <ResultPage result={gameResults}
                                              path={path}
                                              startStation={startStation}
                                              endStation={endStation}
                                              /> : <Navigate replace to="/" />}></Route>
        <Route path="game/topscores" element={loggedIn ? <UserScoreList user={user} topUsers={topUsers} getTopUsers={getTopUsers}/> : <Navigate replace to="/" />}></Route>
        <Route path="*" element={<NotFound/>}></Route>
      </Routes>
    </>
  )
}

export default App
