import {Container, Navbar, Button} from 'react-bootstrap';
import { Link, useNavigate, NavLink, useLocation } from 'react-router';
import logo from "../../img/underground.png";

export function Header(props) {
    let navigate = useNavigate();
    let location = useLocation();
    const isOnTopscores = location.pathname === '/game/topscores';
    const isOnLogin = location.pathname === '/login';

    return (
        <Navbar bg='primary' data-bs-theme='dark' sticky='top'>
        <Container fluid>
            <Navbar.Brand
                className="user-select-none d-flex align-items-center"
                style={{ cursor: 'pointer', gap: 10 }}
                onClick={()=> navigate('/game')}
            >
                <img src={logo} alt="logo" style={{ width: 60, height: 'auto' }} />
                <span>Ultima corsa</span>
            </Navbar.Brand>
            {props.loggedIn && 
            <div className="d-flex align-items-center" style={{ gap: 30 }}>
            {!isOnTopscores && (
                <NavLink className="text-light" style={{ fontSize: 15 }} to="/game/topscores">Classifica</NavLink>
            )}
            <span className="d-flex align-items-center text-light" style={{ gap: 6 }}>
                <i className="bi bi-person-circle"/>
                {props.user?.username}
            </span>
            <Button variant="outline-light" onClick={props.handleLogout}><i className="bi bi-box-arrow-right"/>{' '}Logout</Button>
            </div>}
            {!props.loggedIn && !isOnLogin && <Button variant="outline-light" onClick={()=> navigate('/login')}>Login</Button>}
        </Container>
        </Navbar>
    );
}
