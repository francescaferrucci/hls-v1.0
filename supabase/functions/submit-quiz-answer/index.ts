// submit-quiz-answer
//
// Trusted per-question scoring boundary for TWO quiz mechanisms:
//   1. lesson.content.modules[].quiz[] fixed per-module quizzes (module_id + question_index
//      addressing, unchanged from the original version of this function).
//   2. lesson.content.assessment.bank[] random-draw assessment questions (assessment_id +
//      question_id addressing, new). A question_id is only accepted if it belongs to the
//      caller's OWN persisted draw for that attempt_number (assessment_draws) -- this stops a
//      learner from answering bank questions outside their assigned random subset.
// The browser no longer receives a question's answer key (correct/exp for modules[].quiz[];
// answer/sequence/pairs for the bank) until it submits a response for that specific question --
// this function is the only thing that ever reads the real answer key (via the service role,
// straight from the base `lessons` table) and it returns a verdict only after scoring the
// learner's submitted response against it. It never trusts a correctness value sent by the
// client, and it never reveals the key for a question that hasn't been answered yet.
//
// Deploy: verify_jwt = true (caller must be authenticated). Requires SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY, both provided automatically in the Edge Function runtime.
//
// Scope: the DB-backed lesson.content.modules[].quiz[] and lesson.content.assessment.bank[]
// systems used for lesson_progress / certificate scoring. Content Studio case-decision points
// (content.cases[].stages[].decision) have a similar answer-key shape but gate only boolean case
// completion, not scoring, and are intentionally out of scope for this pass.
//
// No status check is applied on purpose: Content Studio's "Preview" also plays draft lessons
// through the same quiz UI (matching submit-assessment-attempt, which has never restricted by
// status either), so staff can test-answer a draft's quiz before it is published. Learners only
// ever reach a lesson_id via the redacted, published-only lessons_public view, so this does not
// expose the existence or content of drafts to them in practice.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

interface SubmitPayload {
  lesson_id: string;
  module_id?: number | string;
  question_index?: number;
  selected?: number | number[];
  // Random-draw assessment addressing (mutually exclusive with module_id/question_index/selected).
  assessment_id?: string;
  question_id?: string;
  attempt_number?: number;
  response?: string | string[] | Record<string, string>;
}

interface QuizQuestion {
  correct?: number | number[];
  exp?: string;
  type?: string;
}

interface BankQuestion {
  id: string;
  type: "mc" | "truefalse" | "scenario" | "ordering" | "matching";
  options?: string[];
  answer?: string;
  sequence?: string[];
  pairs?: { term: string; definition: string }[];
  explanation?: string;
}

function hasAnswerKey(q: QuizQuestion | undefined): boolean {
  return (
    Number.isInteger(q?.correct) ||
    (Array.isArray(q?.correct) && (q!.correct as unknown[]).every((n) => Number.isInteger(n)))
  );
}

function selectionsMatch(selected: number[], correct: number[]): boolean {
  if (!Array.isArray(selected) || !Array.isArray(correct)) return false;
  if (selected.length !== correct.length) return false;
  const a = [...selected].sort((x, y) => x - y);
  const b = [...correct].sort((x, y) => x - y);
  return a.every((v, i) => v === b[i]);
}

// Bank-question correctness, mirroring academies/foundations/course-2/app.js's isCorrect()
// exactly (the legacy client-side reference this ports the mechanism for) -- ordering compares
// the submitted array element-by-element against `sequence`; matching requires every pair's
// term to map to its exact definition; mc/truefalse/scenario compare the submitted string
// against `answer` by value (options are shuffled per draw, so there is no stable index to key
// off of).
function bankAnswerCorrect(q: BankQuestion, response: unknown): boolean {
  if (response == null) return false;
  if (q.type === "ordering") {
    const seq = q.sequence ?? [];
    return Array.isArray(response) && response.length === seq.length && seq.every((step, i) => response[i] === step);
  }
  if (q.type === "matching") {
    const pairs = q.pairs ?? [];
    if (typeof response !== "object" || Array.isArray(response)) return false;
    const asMap = response as Record<string, string>;
    return pairs.length > 0 && pairs.every((pair) => asMap[pair.term] === pair.definition);
  }
  return typeof response === "string" && response === q.answer;
}

function bankCorrectAnswer(q: BankQuestion): unknown {
  if (q.type === "ordering") return q.sequence ?? [];
  if (q.type === "matching") {
    const out: Record<string, string> = {};
    (q.pairs ?? []).forEach((p) => (out[p.term] = p.definition));
    return out;
  }
  return q.answer ?? null;
}

async function handleRequest(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Missing Authorization header" }), { status: 401 });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // Client used only to resolve who the caller is, from their own JWT.
  const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData?.user) {
    return new Response(JSON.stringify({ error: "Invalid or expired session" }), { status: 401 });
  }

  let payload: SubmitPayload;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400 });
  }
  if (!payload.lesson_id) {
    return new Response(JSON.stringify({ error: "lesson_id is required" }), { status: 400 });
  }

  // Service-role client bypasses RLS -- this function IS the trusted boundary that may read the
  // unredacted answer key. It never returns the raw row to the caller, only a per-question verdict.
  const admin = createClient(supabaseUrl, serviceRoleKey);
  const userId = userData.user.id;

  const isBankAddressed = payload.assessment_id !== undefined || payload.question_id !== undefined;
  if (isBankAddressed) {
    return await handleBankQuestion(admin, userId, payload);
  }
  return await handleModuleQuizQuestion(admin, userId, payload);
}

async function handleModuleQuizQuestion(
  admin: ReturnType<typeof createClient>,
  userId: string,
  payload: SubmitPayload,
): Promise<Response> {
  if (
    payload.module_id === undefined ||
    payload.module_id === null ||
    !Number.isInteger(payload.question_index) ||
    (payload.question_index as number) < 0 ||
    (typeof payload.selected !== "number" && !Array.isArray(payload.selected))
  ) {
    return new Response(
      JSON.stringify({ error: "lesson_id, module_id, question_index and selected are required" }),
      { status: 400 },
    );
  }

  const { data: lesson, error: lessonErr } = await admin
    .from("lessons")
    .select("id, content")
    .eq("id", payload.lesson_id)
    .single();

  if (lessonErr || !lesson) {
    return new Response(JSON.stringify({ error: "Lesson not found" }), { status: 404 });
  }

  const modules = Array.isArray(lesson.content?.modules) ? lesson.content.modules : [];
  const module = modules.find((m: { id: unknown }) => String(m?.id) === String(payload.module_id));
  if (!module || !Array.isArray(module.quiz)) {
    return new Response(JSON.stringify({ error: "Module or quiz not found" }), { status: 404 });
  }
  const question: QuizQuestion | undefined = module.quiz[payload.question_index as number];
  if (!question) {
    return new Response(JSON.stringify({ error: "Question not found" }), { status: 404 });
  }

  const keyed = hasAnswerKey(question);
  if (!keyed) {
    return new Response(
      JSON.stringify({ has_key: false, correct: null, correct_answer: null, explanation: question.exp ?? null }),
      { headers: { "Content-Type": "application/json" } },
    );
  }

  const multi = question.type === "multi_select";
  let isCorrect: boolean;
  if (multi) {
    const selected = Array.isArray(payload.selected) ? payload.selected.map(Number) : [];
    isCorrect = selectionsMatch(selected, question.correct as number[]);
  } else {
    const selected = typeof payload.selected === "number" ? payload.selected : Number(payload.selected);
    isCorrect = selected === question.correct;
  }

  // Record this verdict in the quiz_responses ledger so a later trusted aggregate step
  // (submit-assessment-attempt's finalize-module-attempt path) has something authoritative to
  // read instead of trusting a client-side tally. Upsert on (user_id, lesson_id, module_id,
  // question_index) so retakes overwrite the prior verdict for that question rather than
  // accumulating duplicates.
  const { error: ledgerErr } = await admin.from("quiz_responses").upsert(
    {
      user_id: userId,
      lesson_id: payload.lesson_id,
      module_id: String(payload.module_id),
      question_index: payload.question_index,
      selected: payload.selected,
      is_correct: isCorrect,
      answered_at: new Date().toISOString(),
    },
    { onConflict: "user_id,lesson_id,module_id,question_index" },
  );
  if (ledgerErr) {
    // Don't fail the learner's answer submission over a ledger write hiccup -- they already
    // have their verdict. Surface it in the response so it's visible in function logs/monitoring.
    console.error("quiz_responses ledger write failed", ledgerErr);
  }

  return new Response(
    JSON.stringify({
      has_key: true,
      correct: isCorrect,
      correct_answer: question.correct,
      explanation: question.exp ?? null,
    }),
    { headers: { "Content-Type": "application/json" } },
  );
}

// Random-draw assessment-bank question scoring. Addressed by assessment_id + question_id +
// attempt_number rather than module_id + question_index. The question_id MUST belong to the
// caller's own persisted draw for that attempt_number (assessment_draws, written by
// start-assessment-draw) -- so a learner can never submit a response for a bank question outside
// their randomly assigned subset, even if they know or guess another question's id.
async function handleBankQuestion(
  admin: ReturnType<typeof createClient>,
  userId: string,
  payload: SubmitPayload,
): Promise<Response> {
  if (
    !payload.assessment_id ||
    !payload.question_id ||
    !Number.isInteger(payload.attempt_number) ||
    (payload.attempt_number as number) < 1 ||
    payload.response === undefined ||
    payload.response === null
  ) {
    return new Response(
      JSON.stringify({
        error: "lesson_id, assessment_id, question_id, attempt_number and response are required",
      }),
      { status: 400 },
    );
  }

  const { data: draw, error: drawErr } = await admin
    .from("assessment_draws")
    .select("question_ids, submitted")
    .eq("user_id", userId)
    .eq("lesson_id", payload.lesson_id)
    .eq("assessment_id", payload.assessment_id)
    .eq("attempt_number", payload.attempt_number)
    .maybeSingle();
  if (drawErr || !draw) {
    return new Response(JSON.stringify({ error: "No matching assessment draw for this attempt" }), { status: 404 });
  }
  const drawnIds: string[] = Array.isArray(draw.question_ids) ? draw.question_ids : [];
  if (!drawnIds.includes(payload.question_id)) {
    return new Response(
      JSON.stringify({ error: "This question is not part of your drawn question set for this attempt" }),
      { status: 403 },
    );
  }
  if (draw.submitted) {
    return new Response(JSON.stringify({ error: "This attempt has already been submitted" }), { status: 409 });
  }

  const { data: lesson, error: lessonErr } = await admin
    .from("lessons")
    .select("id, content")
    .eq("id", payload.lesson_id)
    .single();
  if (lessonErr || !lesson) {
    return new Response(JSON.stringify({ error: "Lesson not found" }), { status: 404 });
  }
  const bank: BankQuestion[] = Array.isArray(lesson.content?.assessment?.bank) ? lesson.content.assessment.bank : [];
  const question = bank.find((q) => q.id === payload.question_id);
  if (!question) {
    return new Response(JSON.stringify({ error: "Question not found in bank" }), { status: 404 });
  }

  const isCorrect = bankAnswerCorrect(question, payload.response);

  // Upsert on (user_id, lesson_id, assessment_id, question_id, attempt_number) so re-answering
  // the same question within the same in-progress attempt overwrites rather than duplicates --
  // mirroring the module-quiz ledger's retake behavior, but scoped per attempt_number here since
  // a bank question can recur across different draws/attempts for the same learner.
  const { error: ledgerErr } = await admin.from("quiz_responses").upsert(
    {
      user_id: userId,
      lesson_id: payload.lesson_id,
      assessment_id: payload.assessment_id,
      question_id: payload.question_id,
      attempt_number: payload.attempt_number,
      selected: payload.response,
      is_correct: isCorrect,
      answered_at: new Date().toISOString(),
    },
    { onConflict: "user_id,lesson_id,assessment_id,question_id,attempt_number" },
  );
  if (ledgerErr) {
    console.error("quiz_responses ledger write failed (bank question)", ledgerErr);
  }

  return new Response(
    JSON.stringify({
      has_key: true,
      correct: isCorrect,
      correct_answer: bankCorrectAnswer(question),
      explanation: question.explanation ?? null,
    }),
    { headers: { "Content-Type": "application/json" } },
  );
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }
  const res = await handleRequest(req);
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
});
