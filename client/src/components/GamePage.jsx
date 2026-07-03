
import { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router';
import map from '../../img/map_empty.svg';
import dayjs from "dayjs";

const GAME_TIME = 90;//sec

export function GamePage(props){
    const navigate = useNavigate();
    const [seconds, setSeconds] = useState(GAME_TIME);
    const [startTime, setStartTime] = useState(null);
    const [gameEnd, setGameEnd] = useState(false);

    const usedRouteIds = new Set(props.path.map((r) => r.id));

    useEffect(() => {
        props.loadRoutes();
        setStartTime(dayjs());
    }, []);

    /*
    useEffect(() => {
        if (seconds === 0) {
            endGameAndSeeResult();
            return;
        }
        const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);//decrementa di 1 ogni 1000ms=1s
        return () => clearTimeout(timer);
    }, [seconds]);*/

    useEffect(() => {
        if (startTime === null) return; // aspetta che startTime sia stato impostato

        const interval = setInterval(() => {
            const now = dayjs();
            const seconds = now.diff(startTime, 'second');//secondi passati
            const remaining = Math.max(GAME_TIME - seconds, 0);//secondi rimanenti
            setSeconds(remaining);

            if (remaining === 0) {
                setStartTime(null);
                clearInterval(interval);
                setGameEnd(true);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [startTime]);

    useEffect(() => {
        if (gameEnd) {
            endGameAndSeeResult();
        }
    }, [gameEnd]);

    function selectRoute(route) {
        if (usedRouteIds.has(route.id)) return;
        props.setPath((p) => [...p, route]);
    }

    function deselectRoute(route) {
        if (!usedRouteIds.has(route.id)) return;
        let newPath = props.path.filter((r) => r.id != route.id);
        props.setPath(newPath);
    }

    const endGameAndSeeResult = async () => {
        setGameEnd(false);
        await props.endGame(props.path);
        navigate('/game/results')
    };

    return(
        <div className="d-flex flex-column align-items-center justify-content-center  mb-3" style={{ flex: 1, gap: '0.5rem' }}>
            <h3>Parti da {props.startStation? props.startStation.name : "???"} e arriva a {props.endStation? props.endStation.name : "???"}</h3>
            <span style={{ color: seconds <= 10 ? 'red' : 'black', fontSize: 18 }}>Tempo rimasto: {seconds}</span>
            <div className="d-flex align-items-start" style={{ width: '100%', marginTop: '1rem' }}>
                <div className="d-flex justify-content-center" style={{ flex: 1 }}>
                    <img src={map} alt="map" className="img-fluid" style={{ maxWidth: 600, borderWidth: 2, borderStyle: 'solid', borderRadius: 8, borderColor: '#384a88' }} />
                </div>
                <div className="d-flex flex-column align-items-center" style={{ flex: 1, gap: '1rem' }}>
                <div
                    style={{
                    display: "flex",
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: 6,
                    maxWidth: 700,
                    marginBottom: "1rem",
                    }}
                >
                {(props.routes ?? []).map((r) => {
                const used = usedRouteIds.has(r.id);
                const orderIndex = props.path.findIndex((p) => p.id === r.id);
                return (
                    <RouteCard 
                        key={r.id} 
                        station1={r.station1?.name} 
                        station2={r.station2?.name} 
                        orderIndex={orderIndex} 
                        used={used}
                        onSelect={() => selectRoute(r)}
                        onDeselect={() => deselectRoute(r)}
                        result={props.result}
                    />
                );
                })}
                </div>
                </div>
                </div>
            <Button variant="primary" onClick={endGameAndSeeResult} disabled={seconds <= 1}>
                Invia
            </Button>
        </div>
    )

}

function RouteCard(props){
    return(
        <Button
                onClick={() => props.used ? props.onDeselect() : props.onSelect()}
                variant={props.used? 'primary' : 'light'}
                style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "center",
                padding: "4px 8px",
                lineHeight: 1.1,
                borderWidth: 2,
                borderRadius: 8,
                color: props.used ? '#ffffff' : '#384a88',
                fontWeight: props.used ? 'normal' : 'bold',
                fontSize: 14,
                borderColor: '#384a88',
                cursor: props.used || props.result ? "default" : "pointer",
                position: "relative"
                }}
            >
            {props.station1}<br />──────────────────<br />{props.station2}
            {props.used && (
                <span 
                    style={{ 
                        position: "absolute",
                        top: -6,
                        left: -6,
                        marginLeft: 8, 
                        backgroundColor: "#000",
                        color: "#fff",
                        borderRadius: "50%",
                        width: 22,
                        height: 22,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 12,
                    }}
                >
                    {props.orderIndex + 1}
                </span>
            )}
            </Button>
    )
}