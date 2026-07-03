import { Button } from 'react-bootstrap';
import { useEffect } from 'react';
import { getTopUserColor } from '../utils/utils.mjs';

export function UserScoreList(props){
    
    useEffect(() => {
        props.getTopUsers();
    }, []);
    
    return(
        <div className="d-flex flex-column align-items-center mt-5 mb-3">
            <h3>Classifica</h3>
            {props.topUsers.map((u,i) => <UserScoreRow key={u.uID}
                                                        pos={i+1}
                                                        username={u.username}
                                                        score={u.topScore}
                                                        user={props.user}/>)}
        </div>
    )
}

function UserScoreRow(props){
    return(
       <Button 
            disabled
            className="d-flex flex-row align-items-center mt-3 no-hover no-disabled-style"
            variant="light"
            style={{
                borderRadius: 24,
                padding: "12px 20px",
                gap: 16,
                width: 400,
                cursor: "default",
                borderColor: getTopUserColor(props.pos),
                borderWidth: 3,
                fontSize: 18,
            }}
        >
            <span 
                style={{ 
                    backgroundColor: getTopUserColor(props.pos),
                    color: "#fff",
                    borderRadius: "50%",
                    width: 28,
                    height: 28,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                }}
            >
                {props.pos}
            </span>
            {props.username === props.user.username ?
            <i className="bi bi-person-circle mb-0" style={{ flex: 1, textAlign: "left", fontWeight: "bold" }}>
                {" "}{props.username}{" "}(Tu)
            </i>
            :
            <p className="bi bi-person-circle mb-0" style={{ flex: 1, textAlign: "left" }}>
                {" "}{props.username}
            </p>}
            <span style={{ fontWeight: "bold" }}>🪙 {props.score}</span>
        </Button>
    )
}