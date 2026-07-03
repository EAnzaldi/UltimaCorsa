import { Container } from "react-bootstrap"

export function RulesPage(props) {
    return(
        <div className="d-flex justify-content-center align-items-center" style={{ flex: 1 }}>
        <Container as="article" className="rules-page" style={{ maxWidth: 1000 }}>
            <h2>Regole del Gioco</h2>
            <p>
                Il gioco si basa su una rete metropolitana composta da un insieme fisso di stazioni 
                collegate da linee. Ogni partita inizia con <strong>20 monete</strong>.
            </p>
            <section>
                <h3>1. Setup</h3>
                <p>
                    All'inizio vedi la mappa della rete con tutte le stazioni e le loro connessioni.
                    Quando sei è pronto per giocare, passi alla fase successiva.
                </p>
            </section>
            <section>
                <h3>2. Pianificazione</h3>
                <p>Vedi tre elementi nella pagina:</p>
                <ul>
                    <li>Una stazione di partenza e una di arrivo, assegnate casualmente</li>
                    <li>La mappa della rete, che mostra le stazioni, ma senza le connessioni</li>
                    <li>L'elenco di tutte le tratte (coppie di stazioni collegate)</li>
                </ul>
                <p>
                    Da quando inizia questa fase, hai <strong>90 secondi</strong> per 
                    costruire il tuo percorso selezionando le tratte in sequenza.
                </p>
            </section>
            <section>
                <h3>3. Esecuzione</h3>
                <p>Il percorso inviato viene validato:</p>
                    <ul>
                        <li>Se valido, viene selezionato casualmente un evento per ogni tratta del viaggio
                            che può aumentare o diminuire le monete iniziali</li>
                        <li>Se errato o incompleto, perdi immediatamente tutte le monete della partita</li>
                    </ul>
            </section>
            <section>
                <h3>4. Risultato</h3>
                <p>
                    Il punteggio finale corrisponde alle monete rimanenti.
                    Se risultasse negativo, verrà mostrato pari a zero.
                </p>
            </section>
        </Container>
        </div>
    )
}