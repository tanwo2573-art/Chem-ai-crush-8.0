// Optional self-hosted inference. No learner text, identity or credentials reach the model.
const cors = {
  "Access-Control-Allow-Origin": "https://tanwo2573-art.github.io",
  "Access-Control-Allow-Headers": "authorization,apikey,content-type",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
};
const facts = {
  "q2-g8-general-16":
    "One mole contains exactly 6.02214076 × 10^23 specified entities. n=m/M, mass in g and molar mass in g/mol.",
  "q3-g8-general-39":
    "Mass fraction is solute mass divided by mass of the entire solution. Multiply by 100 to express it in percent.",
  "q3-g9-general-35":
    "Percent yield is actual mass divided by theoretical mass of the same product times 100, on the same purity basis.",
  "q1-g10-jmb-17":
    "Amount n=m/M in mol. With mass in grams, use molar mass in grams per mole.",
};
export async function handle(req, env, send = fetch) {
  const reply = (status, data = {}) =>
    Response.json(data, { status, headers: cors });
  if (req.method === "OPTIONS") return reply(200);
  if (req.method !== "POST") return reply(405);
  const endpoint = env("CHEM9_LOCAL_INFERENCE");
  if (
    !endpoint?.startsWith("https://") ||
    !env("CHEM9_MODEL") ||
    !env("CHEM9_MODEL_TOKEN")
  )
    return reply(503);
  const token = req.headers.get("authorization");
  if (!token?.startsWith("Bearer ")) return reply(401);
  try {
    const raw = await req.text();
    if (raw.length > 256) return reply(413);
    const { lesson, lang } = JSON.parse(raw);
    if (
      typeof lesson !== "string" ||
      !Object.hasOwn(facts, lesson) ||
      !["kk", "ru"].includes(lang)
    )
      return reply(400);
    // PostgREST authenticates the JWT. Only an enrolled profile may consume its own quota.
    const quota = await send(
      env("SUPABASE_URL") + "/rest/v1/rpc/chem9_tutor_quota",
      {
        method: "POST",
        headers: {
          Authorization: token,
          apikey: env("SUPABASE_ANON_KEY"),
          "Content-Type": "application/json",
        },
        body: "{}",
        signal: AbortSignal.timeout(3000),
      },
    );
    if (!quota.ok) return reply(403);
    if ((await quota.json()) !== true) return reply(429);
    const response = await send(endpoint, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + env("CHEM9_MODEL_TOKEN"),
      },
      body: JSON.stringify({
        model: env("CHEM9_MODEL"),
        stream: false,
        options: { num_predict: 180, temperature: 0 },
        prompt:
          "Explain this school chemistry relationship in " +
          (lang === "kk" ? "Kazakh" : "Russian") +
          " using only these facts. Two sentences. No procedures, new quantities, experiments, or links. " +
          facts[lesson],
      }),
    });
    if (!response.ok) return reply(502);
    const { response: answer } = await response.json();
    if (
      typeof answer !== "string" ||
      !answer.trim() ||
      answer.length > 1200 ||
      /https?:/i.test(answer)
    )
      return reply(502);
    return reply(200, { answer });
  } catch {
    return reply(503);
  }
}
if (typeof Deno !== "undefined")
  Deno.serve((req) => handle(req, (key) => Deno.env.get(key)));
