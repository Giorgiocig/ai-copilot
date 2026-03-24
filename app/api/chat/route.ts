import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, stepCountIs, streamText, tool } from "ai";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import {
  CHART_RULES,
  FEW_SHOTS,
  STATIC_NOTES,
  SYSTEM_PROMPT,
} from "@/lib/utlis/prompts";

export async function POST(req: Request) {
  const supabase = await createSupabaseServerClient();

  const [{ data: schemaData }, { data: fkData }] = await Promise.all([
    supabase.rpc("get_schema"),
    supabase.rpc("get_foreign_keys"),
  ]);

  const dynamicSchema = `
  Available Tables:
  ${schemaData ?? "schema not available"}

  Relationships (foreign keys):
  ${fkData ?? "no relationships found"}

  ${FEW_SHOTS}

  ${STATIC_NOTES}
  `;

  const { messages } = await req.json();

  const result = streamText({
    model: openai("gpt-4o-mini"),
    system: `${SYSTEM_PROMPT}

Database Schema:
${dynamicSchema}

${CHART_RULES}
`,
    messages: await convertToModelMessages(messages),

    tools: {
      queryDatabase: tool({
        description:
          "Executes a SQL query on the database and returns the results",
        inputSchema: z.object({
          sql: z.string().describe("The SQL query to execute (SELECT only)"),
          explanation: z
            .string()
            .describe("Explanation of what the query does"),
        }),
        execute: async ({ sql }) => {
          let cleanSql = sql.trim().replace(/;+$/, "");

          if (!cleanSql.trim().toLowerCase().startsWith("select")) {
            return { error: "Only SELECT queries are allowed" };
          }

          if (!cleanSql.toLowerCase().includes("limit")) {
            cleanSql = `${cleanSql} LIMIT 100`;
          }

          const { data, error } = await supabase.rpc("execute_sql", {
            query: cleanSql,
          });

          if (error) return { error: error.message };
          return { data, rowCount: data?.length ?? 0 };
        },
      }),
    },
    stopWhen: stepCountIs(3),
  });

  return result.toUIMessageStreamResponse();
}
