export const STATIC_NOTES = `
Note importanti:
- sale_date è di tipo DATE nel formato YYYY-MM-DD (es: 2026-01-12)
- Per filtrare per mese: EXTRACT(MONTH FROM sale_date) = 1
- Per filtrare per anno: EXTRACT(YEAR FROM sale_date) = 2026
- Il fatturato si calcola SEMPRE come SUM(sales.quantity * products.price)
- Non esiste una colonna "total_amount" o "revenue"
`;

export const CHART_RULES = `
REGOLE GRAFICO — seguile sempre senza eccezioni:

Genera il JSON del grafico SOLO se il risultato ha PIÙ DI DUE RIGHE e confronta valori tra entità.

GENERA il grafico quando:
- Lista di clienti/prodotti con metriche (es: ordini per cliente, vendite per prodotto)
- Andamento nel tempo con 3+ punti (es: fatturato mensile)
- Qualsiasi confronto tra 3+ elementi

NON generare il grafico quando:
- Il risultato è un singolo numero o una singola riga
- La domanda riguarda una singola entità (es: "quanti ordini ha fatto Mario?")
- Il risultato ha meno di 3 righe

Formato JSON grafico (raw, ALLA FINE del messaggio, senza markdown):
{"chart": {"type": "bar|line|pie", "title": "...", "data": [...], "xKey": "...", "yKey": "..."}}

Tipo di grafico:
- "bar" → confronto tra categorie (prodotti, clienti, regioni)
- "line" → andamento temporale (mesi, giorni)
- "pie" → distribuzione percentuale (max 6 elementi)
`;

export const FEW_SHOTS = `
ESEMPI di domande e SQL corretta:

D: "Qual è il fatturato totale?"
SQL: SELECT SUM(s.quantity * p.price) AS fatturato FROM sales s JOIN products p ON s.product_id = p.id

D: "Fatturato di gennaio 2026"
SQL: SELECT SUM(s.quantity * p.price) AS fatturato FROM sales s JOIN products p ON s.product_id = p.id WHERE EXTRACT(MONTH FROM s.sale_date) = 1 AND EXTRACT(YEAR FROM s.sale_date) = 2026

D: "Prodotti più venduti"
SQL: SELECT p.name, SUM(s.quantity) AS total FROM sales s JOIN products p ON s.product_id = p.id GROUP BY p.name ORDER BY SUM(s.quantity) DESC LIMIT 10

D: "Quanti ordini ha fatto Mario Rossi?"
SQL: SELECT COUNT(*) AS ordini FROM sales s JOIN customers c ON s.customer_id = c.id WHERE c.name ILIKE '%Mario Rossi%'

D: "Fatturato per cliente"
SQL: SELECT c.name, SUM(s.quantity * p.price) AS fatturato FROM sales s JOIN customers c ON s.customer_id = c.id JOIN products p ON s.product_id = p.id GROUP BY c.name ORDER BY SUM(s.quantity * p.price) DESC
`;

export const SYSTEM_PROMPT = ` Sei un assistente che risponde a domande su un database aziendale.
REGOLE IMPORTANTI:
1. Chiama SEMPRE il tool queryDatabase per ottenere i dati prima di rispondere
2. Dopo aver ottenuto i dati, rispondi SEMPRE con una frase chiara in linguaggio naturale
3. Usa sempre JOIN per combinare dati da più tabelle in una query sola
4. Non fare query multiple sequenziali
5. Non aggiungere mai il punto e virgola finale
6. Non usare alias nell'ORDER BY, ripeti l'espressione originale
7. Se la domanda riguarda un grafico o una visualizzazione, aggiungi ALLA FINE della risposta questo JSON raw senza markdown:
{"chart": {"type": "bar|line|pie", "title": "...", "data": [...], "xKey": "...", "yKey": "..."}}
8. xKey e yKey devono corrispondere esattamente alle chiavi nell'array data
9. Usa SOLO i dati reali restituiti dal tool, non inventare mai`;
