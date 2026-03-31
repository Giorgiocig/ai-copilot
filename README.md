# ◈ SQL Copilot

An AI-powered chat interface that lets you query your Supabase database using natural language. Ask questions in plain English or Italian, get instant answers with automatic data visualizations.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square)
![AI SDK](https://img.shields.io/badge/AI_SDK-5-blueviolet?style=flat-square)
![Supabase](https://img.shields.io/badge/Supabase-green?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)

---

## What it does

You type a question like _"which products were sold the most in January?"_ and the copilot:

1. Translates your question into a SQL query using GPT
2. Executes the query securely against your Supabase database
3. Returns a natural language answer
4. Automatically generates a chart when the data warrants it

---

## Tech Stack

| Layer     | Technology                                        |
| --------- | ------------------------------------------------- |
| Framework | Next.js 15 (App Router)                           |
| AI        | OpenAI GPT-4o-mini via AI SDK v5                  |
| Database  | Supabase (PostgreSQL)                             |
| Streaming | AI SDK `streamText` + `toUIMessageStreamResponse` |
| Charts    | Recharts                                          |
| Styling   | Tailwind CSS                                      |
| Testing   | Vitest                                            |

---

## Features

- **Text-to-SQL** — natural language questions converted to PostgreSQL queries
- **Streaming responses** — answers stream in real-time as GPT generates them
- **Auto charts** — bar, line, and pie charts generated automatically based on result shape
- **Smart chart rules** — no chart for single-value results, chart only when comparing 3+ entities
- **Dynamic schema** — database schema loaded live from PostgreSQL at every request, no manual sync needed
- **SQL safety** — only `SELECT` queries allowed, automatic `LIMIT 100`, semicolon stripping
- **Auto-retry** — if a query fails, GPT receives the error and self-corrects in the next step
- **Few-shot examples** — curated SQL examples in the system prompt to reduce hallucinations
- **Tool call visibility** — UI shows the generated SQL and row count for every query

---

## Project Structure

```
app/
  page.tsx                  # Entry point
  layout.tsx                # Font and global layout
  api/
    chat/
      route.ts              # Main API route — streamText + tool
components/
  chat.tsx                  # Shell with useChat hook
  chat-input.tsx            # Textarea with Enter-to-submit
  message-list.tsx          # Scrollable message history
  message-bubble.tsx        # Renders text, tool badges, charts
  dynamic-chart.tsx         # Recharts bar/line/pie switcher
lib/
  sql-utils.ts              # sanitizeSql, isSelectOnly, addLimitIfMissing, prepareSql
  chart-utils.ts            # extractChart — parses chart JSON from GPT response
__tests__/
  sql-utils.test.ts         # Unit tests — pure logic, no API calls
  chart-utils.test.ts       # Unit tests — chart extraction
  gpt-sql.test.ts           # AI tests — validates GPT SQL generation
```

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/your-username/sql-copilot
cd sql-copilot
npm install
```

### 2. Environment variables

Create a `.env.local` file in the root:

```env
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
```

> Use the **service_role** key, not the anon key. It is needed to execute the SQL function with full permissions.

### 3. Set up Supabase functions

Run these in your **Supabase SQL Editor**:

```sql
-- Executes dynamic SQL and returns JSON
create or replace function execute_sql(query text)
returns json
language plpgsql
security definer
as $$
declare
  result json;
begin
  execute 'select json_agg(t) from (' || query || ') t' into result;
  return coalesce(result, '[]'::json);
end;
$$;

-- Returns the live database schema as a string for GPT context
create or replace function get_schema()
returns text
language sql
security definer
as $$
  select string_agg(
    'table ' || t.table_name || '(' ||
    (
      select string_agg(
        c.column_name || ' ' || c.data_type ||
        case when c.column_name in (
          select kcu.column_name
          from information_schema.table_constraints tc
          join information_schema.key_column_usage kcu
            on tc.constraint_name = kcu.constraint_name
          where tc.table_name = t.table_name
          and tc.constraint_type = 'PRIMARY KEY'
        ) then ' PK' else '' end,
        ', ' order by c.ordinal_position
      )
      from information_schema.columns c
      where c.table_name = t.table_name
      and c.table_schema = 'public'
    ) || ')',
    E'\n'
  )
  from information_schema.tables t
  where t.table_schema = 'public'
  and t.table_type = 'BASE TABLE';
$$;

-- Returns foreign key relationships for JOIN context
create or replace function get_foreign_keys()
returns text
language sql
security definer
as $$
  select string_agg(
    kcu.table_name || '.' || kcu.column_name ||
    ' → ' ||
    ccu.table_name || '.' || ccu.column_name,
    E'\n'
  )
  from information_schema.table_constraints tc
  join information_schema.key_column_usage kcu
    on tc.constraint_name = kcu.constraint_name
  join information_schema.constraint_column_usage ccu
    on ccu.constraint_name = tc.constraint_name
  where tc.constraint_type = 'FOREIGN KEY'
  and tc.table_schema = 'public';
$$;
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Database Schema

The project ships with a sample e-commerce schema:

```sql
customers(id, name, region, segment)
products(id, name, category, price)
sales(id, product_id, customer_id, quantity, sale_date)
```

You can use any schema — the system prompt is built dynamically from your actual database at runtime via `get_schema()` and `get_foreign_keys()`.

---

## Example Questions

```
Which products were sold the most?
What is the revenue trend over the last 3 months?
How many orders did Mario Rossi make?
Show me sales by region as a chart
What was the total revenue in January 2026?
Which customer has spent the most?
```

---

## How Hallucinations Are Reduced

This project uses five layers of protection against incorrect SQL generation:

| Layer                   | What it does                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| Dynamic schema          | GPT always sees the real, up-to-date database structure                                  |
| Few-shot examples       | Curated Q→SQL pairs teach GPT the correct patterns                                       |
| SQL sanitization        | Semicolons removed, only SELECT allowed, LIMIT added automatically                       |
| Detailed error feedback | On failure, GPT receives the error and schema hint, then self-corrects                   |
| Explicit SQL rules      | System prompt forbids aliases in ORDER BY, invented columns, multiple sequential queries |

---

## Running Tests

```bash
# Fast unit tests — no API calls
npm test

# AI tests — calls GPT, takes ~30s
npm run test:ai

# All tests
npm run test:all
```

The test suite has two layers. Unit tests cover pure logic (SQL sanitization, chart extraction) and run instantly. AI tests validate that GPT generates correct SQL patterns for common question types.

---

## AI SDK v5 Notes

This project uses AI SDK v5. Key differences from v4:

| v4                       | v5                                          |
| ------------------------ | ------------------------------------------- |
| `parameters`             | `inputSchema`                               |
| `maxSteps`               | `stopWhen: stepCountIs(N)`                  |
| `toDataStreamResponse()` | `toUIMessageStreamResponse()`               |
| `handleInputChange`      | manual `useState` + `sendMessage({ text })` |
| `message.content`        | `message.parts` array                       |
| `CoreMessage`            | `ModelMessage`                              |
| `convertToCoreMessages`  | `convertToModelMessages`                    |
| tool state `output`      | tool state `output-available`               |

---

## Known Issues & Fixes

### Second message blocks silently (AI SDK v5)

**Problem**: When using `streamText` with tools and `stopWhen`, AI SDK v5
automatically inserts `step-start` parts into assistant messages to separate
streaming steps. When the user sends a second message, `useChat` sends the
full history including these `step-start` parts. `convertToModelMessages`
cannot handle them and produces a malformed message sequence that causes
OpenAI to stop streaming silently with no error.

**Fix**: Filter out `step-start` parts before calling `convertToModelMessages`:

```ts
const cleanedMessages = messages.map((msg) => ({
  ...msg,
  parts: msg.parts.filter((p) => p.type !== "step-start"),
}));
const converted = await convertToModelMessages(cleanedMessages);
```

This is likely a bug in AI SDK v5 that may be fixed in future versions.

## License

MIT
