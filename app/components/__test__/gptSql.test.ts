import { describe, it, expect } from "vitest";
import { generateText, tool } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { prepareSql } from "@/lib/utlis/sql-utils";

// Fixed schema for tests — not dynamic so tests are deterministic
const TEST_SCHEMA = `
Available tables:
- customers(id integer PK, name text, region text, segment text)
- products(id integer PK, name text, category text, price numeric)
- sales(id integer PK, product_id integer, customer_id integer, quantity integer, sale_date date)

Relationships:
- sales.customer_id → customers.id
- sales.product_id → products.id

Notes:
- sale_date format YYYY-MM-DD
- For monthly trends use TO_CHAR(sale_date, 'YYYY-MM') AS month
- Revenue is calculated as SUM(sales.quantity * products.price)
`;

// Helper: asks GPT to generate SQL for a question
async function getSqlFromGpt(question: string): Promise<string> {
  let generatedSql = "";

  await generateText({
    model: openai("gpt-4o-mini"),
    system: `You are a text-to-SQL assistant. Given a schema, ALWAYS use the runSql tool with the correct SQL query.
Rules: SELECT only, no trailing semicolon, no aliases in ORDER BY.
Schema: ${TEST_SCHEMA}`,
    prompt: question,
    toolChoice: "required", // ← always force tool usage
    tools: {
      runSql: tool({
        description: "Receives the generated SQL query",
        inputSchema: z.object({
          sql: z.string().describe("The SQL SELECT query to execute"),
        }),
        execute: async ({ sql }) => {
          generatedSql = sql;
          return { ok: true };
        },
      }),
    },
  });

  // If GPT did not generate SQL, the test must fail with a clear message
  if (!generatedSql) {
    throw new Error(
      "GPT did not call the runSql tool — no SQL generated",
    );
  }

  return generatedSql;
}

describe("GPT text-to-SQL", () => {
  it("generates a valid SELECT query", async () => {
    const sql = await getSqlFromGpt("Show me all customers");
    const result = prepareSql(sql);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.sql.toLowerCase()).toContain("select");
      expect(result.sql.toLowerCase()).toContain("customers");
    }
  }, 15000);

  it("uses JOIN between sales and products", async () => {
    const sql = await getSqlFromGpt("What are the best-selling products?");
    const lower = sql.toLowerCase();

    expect(lower).toContain("join");
    expect(lower).toContain("sales");
    expect(lower).toContain("products");
  }, 15000);

  it("uses TO_CHAR for temporal trends", async () => {
    const sql = await getSqlFromGpt("Show me the monthly revenue trend");
    const lower = sql.toLowerCase();

    expect(lower).toContain("to_char");
    expect(lower).toContain("sales");
  }, 15000);

  it("does not add a trailing semicolon", async () => {
    const sql = await getSqlFromGpt("How many customers are there?");
    expect(sql.trim()).not.toMatch(/;$/);
  }, 15000);

  it("filters correctly by month and year", async () => {
    const sql = await getSqlFromGpt("Revenue for January 2026");
    const lower = sql.toLowerCase();

    // GPT can use EXTRACT or TO_CHAR — both are correct
    const usesExtract = lower.includes("extract") && lower.match(/month|year/);
    const usesToChar = lower.includes("to_char") && lower.includes("2026");

    expect(
      usesExtract || usesToChar,
      `The query must filter by date with EXTRACT or TO_CHAR, received: ${sql}`,
    ).toBe(true);

    // In any case it must calculate revenue correctly
    expect(lower).toContain("quantity");
    expect(lower).toContain("price");
  }, 15000);

  it("does not invent non-existent columns", async () => {
    const sql = await getSqlFromGpt("What is the total revenue?");
    const lower = sql.toLowerCase();

    // Must not use columns that do not exist
    expect(lower).not.toContain("total_amount");
    expect(lower).not.toContain("revenue");
    expect(lower).not.toContain("amount");
    // Must calculate revenue
    expect(lower).toContain("quantity");
    expect(lower).toContain("price");
  }, 15000);
});
