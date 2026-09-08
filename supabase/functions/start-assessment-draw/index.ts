// start-assessment-draw
//
// Server-side random draw for the lessons.content.assessment (bank + drawCount + passPercent)
// random-draw assessment mechanism. The client never picks its own question set -- it asks this
// function for "my current attempt", and this function either returns the existing draw for an
// in-progress attempt (so refetching -- reload, reopen the modal, etc. -- shows the exact same
// questions instead of re-rolling) or, if the prior attempt was already submitted, rolls a new
// attempt_number and draws a fresh random subset.
//
// The response carries only question ids, types and prompts/options/sequence/pairs with their
// answer-bearing fields stripped -- never the bank's answer/sequence/pairs -- mirroring the
// hasKey-redaction convention already used by redact_lesson_content()/lessons_public for the
// modules[].quiz[] mechanism. Options for mc/truefalse/scenario, and term/definition order for
// matching, are shuffled once per draw and persisted in assessment_draws.shuffle so re-fetching
// an in-progress attempt renders identically.
//
// Deploy: verify_jwt = true (caller must be authenticated). Requires SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY, both provided automatically in the Edge Function runtime.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

interface StartPayload {
  lesson_id: string;
  assessment_id?: string;
}

interface BankQuestion {
  id: string;
  type: "mc" | "truefalse" | "scenario" | "ordering" | "matching";
  module?: number | string;
  prompt: string;
  options?: string[];
  answer?: string;
  sequence?: string[];
  pairs?: { term: string; definition: string }[];
  explanation?: string;
}

interface AssessmentConfig {
  id?: string;
  drawCount?: number;
  passPercent?: number;
  bank?: BankQuestion[];
}

function optionsFor(q: BankQuestion): string[] {
  if (q.type === "truefalse") return q.options && q.options.length ? q.options : ["True", "False"];
  return Array.isArray(q.options) ? q.options : [];
}

// Deterministic-per-call shuffle (Fisher-Yates); randomness source only, not a seeded PRNG --
// the RESULT is what gets persisted to assessment_draws.shuffle so it's stable across refetches.
function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function redactedQuestion(q: BankQuestion, shuffleForQuestion: Record<string, unknown>) {
  const base = { id: q.id, type: q.type, module: q.module ?? null, prompt: q.prompt };
  if (q.type === "ordering") {
    return { ...base, steps: shuffleForQuestion.steps ?? shuffle(q.sequence ?? []) };
  }
  if (q.type === "matching") {
    return {
      ...base,
      terms: shuffleForQuestion.terms ?? shuffle((q.pairs ?? []).map((p) => p.term)),
      choices: shuffleForQuestion.choices ?? shuffle((q.pairs ?? []).map((p) => p.definition)),
    };
  }
  return { ...base, opts: shuffleForQuestion.opts ?? shuffle(optionsFor(q)) };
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

  const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData?.user) {
    return new Response(JSON.stringify({ error: "Invalid or expired session" }), { status: 401 });
  }
  const userId = userData.user.id;

  let payload: StartPayload;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400 });
  }
  if (!payload.lesson_id) {
    return new Response(JSON.stringify({ error: "lesson_id is required" }), { status: 400 });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey);

  const { data: lesson, error: lessonErr } = await admin
    .from("lessons")
    .select("id, content")
    .eq("id", payload.lesson_id)
    .single();
  if (lessonErr || !lesson) {
    return new Response(JSON.stringify({ error: "Lesson not found" }), { status: 404 });
  }

  const assessment: AssessmentConfig | undefined = lesson.content?.assessment;
  if (!assessment || !Array.isArray(assessment.bank) || assessment.bank.length === 0) {
    return new Response(JSON.stringify({ error: "This lesson has no random-draw assessment" }), { status: 404 });
  }
  const assessmentId = payload.assessment_id || assessment.id || "final";
  const bank = assessment.bank;
  const drawCount = Math.min(Number(assessment.drawCount) || 30, bank.length);
  const passPercent = Number.isFinite(Number(assessment.passPercent)) ? Number(assessment.passPercent) : 90;

  // Reuse the in-progress (not yet submitted) draw for this (user, lesson, assessment_id) if one
  // exists, so refetching mid-attempt never re-rolls the question set from under the learner.
  const { data: existingDraws, error: drawsErr } = await admin
    .from("assessment_draws")
    .select("id, attempt_number, question_ids, shuffle, submitted")
    .eq("user_id", userId)
    .eq("lesson_id", payload.lesson_id)
    .eq("assessment_id", assessmentId)
    .order("attempt_number", { ascending: false });
  if (drawsErr) {
    return new Response(
      JSON.stringify({ error: "Failed to read prior draws", detail: drawsErr.message }),
      { status: 500 },
    );
  }

  const inProgress = (existingDraws ?? []).find((d: { submitted: boolean }) => !d.submitted);
  let attemptNumber: number;
  let questionIds: string[];
  let shuffleMap: Record<string, Record<string, unknown>>;

  if (inProgress) {
    attemptNumber = inProgress.attempt_number;
    questionIds = inProgress.question_ids as string[];
    shuffleMap = (inProgress.shuffle ?? {}) as Record<string, Record<string, unknown>>;
  } else {
    attemptNumber = ((existingDraws ?? [])[0]?.attempt_number ?? 0) + 1;
    const bankById = new Map(bank.map((q) => [q.id, q]));
    questionIds = shuffle(bank.map((q) => q.id)).slice(0, drawCount);
    shuffleMap = {};
    for (const id of questionIds) {
      const q = bankById.get(id);
      if (!q) continue;
      if (q.type === "ordering") shuffleMap[id] = { steps: shuffle(q.sequence ?? []) };
      else if (q.type === "matching") {
        shuffleMap[id] = {
          terms: shuffle((q.pairs ?? []).map((p) => p.term)),
          choices: shuffle((q.pairs ?? []).map((p) => p.definition)),
        };
      } else shuffleMap[id] = { opts: shuffle(optionsFor(q)) };
    }
    const { error: insertErr } = await admin.from("assessment_draws").insert({
      user_id: userId,
      lesson_id: payload.lesson_id,
      assessment_id: assessmentId,
      attempt_number: attemptNumber,
      question_ids: questionIds,
      shuffle: shuffleMap,
      submitted: false,
    });
    if (insertErr) {
      return new Response(
        JSON.stringify({ error: "Failed to persist draw", detail: insertErr.message }),
        { status: 500 },
      );
    }
  }

  // Read back any already-answered questions for this attempt so a refetch can restore progress
  // (e.g. reopening the assessment after a page reload) without the client re-deriving anything.
  const { data: responses } = await admin
    .from("quiz_responses")
    .select("question_id, selected, is_correct")
    .eq("user_id", userId)
    .eq("lesson_id", payload.lesson_id)
    .eq("assessment_id", assessmentId)
    .eq("attempt_number", attemptNumber);
  const answeredByQuestionId: Record<string, { selected: unknown }> = {};
  for (const r of responses ?? []) answeredByQuestionId[r.question_id as string] = { selected: r.selected };

  const bankById = new Map(bank.map((q) => [q.id, q]));
  const questions = questionIds
    .map((id) => bankById.get(id))
    .filter((q): q is BankQuestion => !!q)
    .map((q) => redactedQuestion(q, shuffleMap[q.id] ?? {}));

  return new Response(
    JSON.stringify({
      assessment_id: assessmentId,
      attempt_number: attemptNumber,
      draw_count: questionIds.length,
      pass_percent: passPercent,
      questions,
      answered: answeredByQuestionId,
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
