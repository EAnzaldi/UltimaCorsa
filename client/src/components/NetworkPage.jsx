
import { useNavigate } from "react-router";
import map from "../../img/map.svg";
import { Button } from 'react-bootstrap';

export function NetworkPage(props){
    const navigate = useNavigate();

    const createGameAndStart = async () => {
        await props.startGame();
        navigate('/game/play')
    };

    return(
        <div className="d-flex flex-column align-items-center justify-content-center mb-3" style={{ flex: 1 }}>
            <img src={map} alt="map" className="img-fluid" style={{ maxWidth: 660 }} />
            <Button variant="primary" onClick={createGameAndStart}>
                Inizia a giocare
            </Button>
        </div>
    )

}