import x from "../../img/x.svg";

function NotFound() {
  return(
    <div className="d-flex justify-content-center align-items-center" style={{ flex: 1 }}>
        <div className="d-flex flex-column align-items-center" style={{ gap: '1rem' }}>
          <span style={{fontSize: 32}}>Mi dispiace, la metro di qui non passa!</span>
          <img src={x} alt="x" style={{ width: 60, height: 'auto' }} />
      </div>
    </div>
  );
}

export default NotFound;