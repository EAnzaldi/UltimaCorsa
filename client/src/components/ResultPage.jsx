import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Card } from 'react-bootstrap';
import { getLineColor, getEventImage, getLineImage } from '../utils/utils.mjs';

const INITIAL_MONEY = 20;

export function ResultPage(props){
    const navigate = useNavigate();
    const [index, setIndex] = useState(0);
    const [currentScore, setCurrentScore] = useState(INITIAL_MONEY);

    const events = props.result?.events ?? [];
    const isShowingEvent = index < events.length;
    const currentEvent = isShowingEvent ? events[index] : null;
    const currentRoute = isShowingEvent ? props.path[index] : null;

    function handleNext() {
        setCurrentScore((s) => s + currentEvent.effect);
        setIndex((i) => i + 1);
    }

    function cleanAndExit() {
        setIndex(0);
        navigate('/game')
    }
    
    return (
        <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
            {props.result.isValid && isShowingEvent && currentRoute && currentEvent && (
        
            <div 
                className="d-flex flex-row align-items-center" 
                style={{ position: 'absolute', top: 16, left: 16, gap: '1rem', zIndex: 1,  fontSize: 32 }}
            >
                <span style={{ fontWeight: 'bold', fontSize: 32 }}>🪙 {currentScore}</span>
            </div>
        )}
        <div className="d-flex justify-content-center align-items-center" style={{ flex: 1 }}>
            <div className="d-flex flex-column align-items-center" style={{ gap: '1rem' }}>
                {!props.result.isValid && (
                    <Card style={{ width: 450 }} className="text-center border-danger">
                        <Card.Body>
                            <Card.Title>Percorso non valido</Card.Title>
                            <Card.Subtitle>Il percorso scelto non è risultato corretto.</Card.Subtitle>
                            <Card.Text style={{ fontSize: 32, fontWeight: 'bold' }}>🪙 {props.result.score}</Card.Text>
                        </Card.Body>
                    </Card>
                )}

                {props.result.isValid && isShowingEvent && currentRoute && currentEvent && (
                    <>
                    {currentRoute && (<RouteCard
                                        line={currentRoute.line?.name}
                                        station1={currentRoute.station1?.name}
                                        station2={currentRoute.station2?.name}/>)}
                    {currentEvent && (<EventCard
                                        description={currentEvent.description}
                                        effect={currentEvent.effect}/>)}
                    <Button variant="primary" onClick={handleNext}>
                        Avanti
                    </Button>
                    </>
                    
                )}

                {props.result.isValid && !isShowingEvent && (
                    <Card style={{ width: 450 }} className="text-center shadow-sm border-primary">
                        <Card.Body>
                            <Card.Title>Punteggio finale</Card.Title>
                            <Card.Text style={{ fontSize: 32, fontWeight: 'bold' }}>🪙 {props.result.score}</Card.Text>
                            {props.result.isTopScore && (
                                <Card.Text  style={{ fontSize: 18}} className="text-warning">🏆 Nuovo record!</Card.Text>
                            )}
                        </Card.Body>
                    </Card>
                )}

                {(!props.result.isValid || !isShowingEvent) && (
                    <Button variant="primary" onClick={cleanAndExit}>
                        Continua a giocare
                    </Button>
                )}
            </div>
        </div>
        </div>

    );
}

function RouteCard(props){
    return(
        <Card 
            style={{ 
                width: 450, 
                borderBlockColor: getLineColor(props.line),
                borderBlockStyle: "solid",
                borderBlockWidth: 4,
            }} 
            className="text-center shadow-sm"
        >
            <Card.Body>
                <Card.Title>
                    {props.station1} - {props.station2}
                </Card.Title>
                <Card.Subtitle style={{ color: getLineColor(props.line), fontSize: 18 }}>
                    {props.line}
                </Card.Subtitle>
                {getLineImage(props.line) && (
                    <Card.Img 
                    src={getLineImage(props.line)} 
                    style={{ height: 100, objectFit: "contain", padding: 0 }}
                    />
                )}
            </Card.Body>
        </Card>
    )
}

function EventCard(props){
    return(
        <Card style={{ width: 450 }} className="text-center shadow-sm">
            <Card.Body>
                <Card.Title  >{props.description}</Card.Title>
                <Card.Text className={props.effect >= 0 ? "text-success" : "text-danger"} style={{ fontWeight: 'bold', fontSize: 18 }} >
                    {props.effect >= 0 ? `+${props.effect}🪙` : `${props.effect}🪙`}
                </Card.Text>
                {getEventImage(props.description) && (
                    <Card.Img 
                        src={getEventImage(props.description)} 
                        style={{ height: 200, objectFit: "contain", padding: 0 }}
                    />
                )}
            </Card.Body>
        </Card>
    )
}