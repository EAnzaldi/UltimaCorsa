import dogImg from '../../img/dog.png';
import nicePassengerImg from '../../img/nice_passengers.jpg';
import coinImg from '../../img/coin.png';
import onTimeImg from '../../img/metro_on_time.jpeg';
import quietImg from '../../img/quiet_carriage.jpg';
import dirtyImg from '../../img/dirty_seats.png';
import noisyPassengerImg from '../../img/noisy_passenger.jpg';
import crowdedImg from '../../img/metro_crowded.jpg';
import lateImg from '../../img/metro_delayed.jpg';
import redLine from '../../img/red_line.svg';
import blueLine from '../../img/blue_line.svg';
import greenLine from '../../img/green_line.svg';
import purpleLine from '../../img/purple_line.svg';
import yellowLine from '../../img/yellow_line.svg';

const EVENT_IMAGES = {
    "Accarezzi un bel cane": dogImg,
    "Passeggeri simpatici": nicePassengerImg,
    "Trovi una moneta": coinImg,
    "Il treno arriva puntuale": onTimeImg,
    "Carrozza tranquilla": quietImg,
    "Carrozza sporca": dirtyImg,
    "Passeggero rumoroso": noisyPassengerImg,
    "Carrozza affollata": crowdedImg,
    "Treno in ritardo": lateImg
};

function getEventImage(description) {
    return EVENT_IMAGES[description] ?? null;
}

const LINE_IMAGES = {
    "Linea Rossa": redLine,
    "Linea Blu": blueLine,
    "Linea Verde": greenLine,
    "Linea Lilla": purpleLine,
    "Linea Gialla": yellowLine
};

function getLineImage(lineName) {
    return LINE_IMAGES[lineName] ?? null;
}

const PRIMARY_COLOR = "#384a88"

const LINE_COLORS = {
    "Linea Rossa": "#BD2A32",
    "Linea Blu": "#5A68A8",
    "Linea Verde": "#53B856",
    "Linea Lilla": "#9D4CA9",
    "Linea Gialla": "#D3C02E"
};

function getLineColor(lineName) {
    return LINE_COLORS[lineName] ?? PRIMARY_COLOR;
}

const TOP_USER_COLOR = {
    1: "#FFD700",
    2: "#C0C0C0",
    3: "#CD7F32"
};

function getTopUserColor(position) {
    return TOP_USER_COLOR[position] ?? PRIMARY_COLOR;
}

export {getEventImage, getLineColor, getLineImage, getTopUserColor};