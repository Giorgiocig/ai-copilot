import { describe, it, expect } from "vitest";
import { generateText, tool } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { prepareSql } from "@/lib/utlis/sql-utils";

// Schema fisso per i test — non dinamico così i test sono deterministici
const TEST_SCHEMA = `
Tabelle disponibili:
- customers(id integer PK, name text, region text, segment text)
- products(id integer PK, name text, category text, price numeric)
- sales(id integer PK, product_id integer, customer_id integer, quantity integer, sale_date date)

Relazioni:
- sales.customer_id → customers.id
- sales.product_id → products.id

Note:
- sale_date formato YYYY-MM-DD
- Per trend mensili usa TO_CHAR(sale_date, 'YYYY-MM') AS mese
- Il fatturato si calcola come SUM(sales.quantity * products.price)
`;

// Helper: chiede a GPT di generare SQL per una domanda
async function getSqlFromGpt(question: string): Promise<string> {
  let generatedSql = "";

  await generateText({
    model: openai("gpt-4o-mini"),
    system: `Sei un assistente text-to-SQL. Dato uno schema, usa SEMPRE il tool runSql con la query SQL corretta.
Regole: solo SELECT, no punto e virgola finale, no alias in ORDER BY.
Schema: ${TEST_SCHEMA}`,
    prompt: question,
    toolChoice: "required", // ← forza sempre l'uso del tool
    tools: {
      runSql: tool({
        description: "Riceve la query SQL generata",
        inputSchema: z.object({
          sql: z.string().describe("La query SQL SELECT da eseguire"),
        }),
        execute: async ({ sql }) => {
          generatedSql = sql;
          return { ok: true };
        },
      }),
    },
  });

  // Se GPT non ha generato SQL, il test deve fallire con un messaggio chiaro
  if (!generatedSql) {
    throw new Error(
      "GPT non ha chiamato il tool runSql — nessuna SQL generata",
    );
  }

  return generatedSql;
}

describe("GPT text-to-SQL", () => {
  it("genera una query SELECT valida", async () => {
    const sql = await getSqlFromGpt("Mostrami tutti i clienti");
    const result = prepareSql(sql);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.sql.toLowerCase()).toContain("select");
      expect(result.sql.toLowerCase()).toContain("customers");
    }
  }, 15000);

  it("usa JOIN tra sales e products", async () => {
    const sql = await getSqlFromGpt("Quali sono i prodotti più venduti?");
    const lower = sql.toLowerCase();

    expect(lower).toContain("join");
    expect(lower).toContain("sales");
    expect(lower).toContain("products");
  }, 15000);

  it("usa TO_CHAR per trend temporali", async () => {
    const sql = await getSqlFromGpt("Mostrami il trend del fatturato mensile");
    const lower = sql.toLowerCase();

    expect(lower).toContain("to_char");
    expect(lower).toContain("sales");
  }, 15000);

  it("non aggiunge punto e virgola finale", async () => {
    const sql = await getSqlFromGpt("Quanti clienti ci sono?");
    expect(sql.trim()).not.toMatch(/;$/);
  }, 15000);

  it("filtra correttamente per mese e anno", async () => {
    const sql = await getSqlFromGpt("Fatturato di gennaio 2026");
    const lower = sql.toLowerCase();

    // GPT può usare EXTRACT oppure TO_CHAR — entrambi sono corretti
    const usesExtract = lower.includes("extract") && lower.match(/month|year/);
    const usesToChar = lower.includes("to_char") && lower.includes("2026");

    expect(
      usesExtract || usesToChar,
      `La query deve filtrare per data con EXTRACT o TO_CHAR, ricevuto: ${sql}`,
    ).toBe(true);

    // In ogni caso deve calcolare il fatturato correttamente
    expect(lower).toContain("quantity");
    expect(lower).toContain("price");
  }, 15000);

  it("non inventa colonne inesistenti", async () => {
    const sql = await getSqlFromGpt("Qual è il fatturato totale?");
    const lower = sql.toLowerCase();

    // Non deve usare colonne che non esistono
    expect(lower).not.toContain("total_amount");
    expect(lower).not.toContain("revenue");
    expect(lower).not.toContain("amount");
    // Deve calcolare il fatturato
    expect(lower).toContain("quantity");
    expect(lower).toContain("price");
  }, 15000);
});
