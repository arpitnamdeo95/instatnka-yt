import Papa from "papaparse";

export interface ParsedMcqRow {
  rowNum: number;
  text_en: string;
  text_hi: string;
  options: [string, string, string, string];
  options_hi: [string, string, string, string];
  correct_index: number;
  explanation_en: string;
  explanation_hi: string;
  section_name: string;
  difficulty: "easy" | "medium" | "hard";
  error?: string;
}

export interface ParsedFlashcardRow {
  rowNum: number;
  front_en: string;
  front_hi: string;
  back_en: string;
  back_hi: string;
  hook: string;
  error?: string;
}

function normKey(key: string): string {
  return key
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function buildNormalizedRow(raw: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw || {})) {
    const nk = normKey(k);
    if (!nk) continue;
    const val = v === null || v === undefined ? "" : String(v).trim();
    if (!(nk in out) || !out[nk]) out[nk] = val;
  }
  return out;
}

function pick(row: Record<string, string>, keys: string[]): string {
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== "") return row[k];
  }
  return "";
}

function parseCorrectIndex(rawAnswer: string, options: [string, string, string, string]): number | null {
  const v = rawAnswer.trim();
  if (!v) return null;

  const lower = v.toLowerCase();
  if (["0", "1", "2", "3"].includes(lower)) return Number(lower);
  // Support 1-based numbering when '4' is present or 'a'/'b'/'c'/'d'
  if (lower === "4") return 3;

  const letterMatch = lower.match(/^(?:option|opt|choice|ans)?\s*[\(\[]?([a-d])[\)\].:]?$/);
  if (letterMatch) {
    return letterMatch[1].charCodeAt(0) - 97;
  }

  const numMatch = lower.match(/^(?:option|opt|choice|ans)?\s*([1-4])$/);
  if (numMatch) {
    return Number(numMatch[1]) - 1;
  }

  // Match answer text directly against one of the 4 options (case-insensitive)
  const exactIdx = options.findIndex((o) => o && o.trim().toLowerCase() === lower);
  if (exactIdx !== -1) return exactIdx;

  return null;
}

function normalizeDifficulty(raw: string): "easy" | "medium" | "hard" {
  const v = raw.trim().toLowerCase();
  if (v === "easy" || v === "1" || v === "low") return "easy";
  if (v === "hard" || v === "3" || v === "high" || v === "difficult") return "hard";
  return "medium";
}

/**
 * Parses ANY CSV file (with or without headers, any common column names,
 * A/B/C/D or 0-3 or 1-4 or exact option text as the answer) into clean MCQs.
 */
export function parseMcqCsvText(csvText: string): ParsedMcqRow[] {
  const parsed = Papa.parse<Record<string, unknown>>(csvText.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
  });

  // Fallback: if headers looked like data (only 1 row or no recognized columns), try headerless positional parse
  const fields = (parsed.meta.fields || []).map(normKey);
  const looksHeaderless =
    fields.length >= 5 &&
    !fields.some((f) =>
      ["text_en", "question", "ques", "q", "prompt", "title", "statement", "question_en", "option_a", "option_a_en", "a", "option1"].includes(f)
    );

  if (looksHeaderless) {
    const rawRows = Papa.parse<string[]>(csvText.replace(/^\uFEFF/, ""), {
      header: false,
      skipEmptyLines: "greedy",
    }).data;

    return rawRows.map((cols, i) => {
      const c = cols.map((x) => String(x ?? "").trim());
      const options: [string, string, string, string] = [c[1] || "", c[2] || "", c[3] || "", c[4] || ""];
      const ans = parseCorrectIndex(c[5] || "0", options);
      const textEn = c[0] || "";
      let error: string | undefined;
      if (!textEn) error = "Missing question text";
      else if (options.filter(Boolean).length < 2) error = "Need at least 2 options";
      else if (ans === null) error = `Invalid answer "${c[5] || ""}" (use A-D, 0-3, or 1-4)`;

      return {
        rowNum: i + 1,
        text_en: textEn,
        text_hi: "",
        options: [options[0] || "Option A", options[1] || "Option B", options[2] || "Option C", options[3] || "Option D"],
        options_hi: ["", "", "", ""],
        correct_index: ans ?? 0,
        explanation_en: c[6] || "",
        explanation_hi: "",
        section_name: c[7] || "",
        difficulty: normalizeDifficulty(c[8] || "medium"),
        error,
      };
    });
  }

  return (parsed.data || []).map((raw, i) => {
    const r = buildNormalizedRow(raw);
    const textEn = pick(r, [
      "text_en",
      "question",
      "question_en",
      "ques",
      "q",
      "prompt",
      "statement",
      "title",
      "question_text",
      "mcq",
    ]);
    const textHi = pick(r, ["text_hi", "question_hi", "ques_hi", "hindi_question"]);

    const optA = pick(r, ["option_a_en", "option_a", "optiona", "opt_a", "a", "option_1", "option1", "opt_1", "opt1", "choice_a", "choice_1", "choice1"]);
    const optB = pick(r, ["option_b_en", "option_b", "optionb", "opt_b", "b", "option_2", "option2", "opt_2", "opt2", "choice_b", "choice_2", "choice2"]);
    const optC = pick(r, ["option_c_en", "option_c", "optionc", "opt_c", "c", "option_3", "option3", "opt_3", "opt3", "choice_c", "choice_3", "choice3"]);
    const optD = pick(r, ["option_d_en", "option_d", "optiond", "opt_d", "d", "option_4", "option4", "opt_4", "opt4", "choice_d", "choice_4", "choice4"]);

    const options: [string, string, string, string] = [optA, optB, optC, optD];
    const optionsHi: [string, string, string, string] = [
      pick(r, ["option_a_hi", "opt_a_hi", "a_hi"]),
      pick(r, ["option_b_hi", "opt_b_hi", "b_hi"]),
      pick(r, ["option_c_hi", "opt_c_hi", "c_hi"]),
      pick(r, ["option_d_hi", "opt_d_hi", "d_hi"]),
    ];

    const rawAns = pick(r, [
      "correct_index",
      "correct",
      "answer",
      "ans",
      "correct_answer",
      "correct_option",
      "right_answer",
      "key",
      "answer_key",
    ]);
    const parsedAns = parseCorrectIndex(rawAns, options);

    let error: string | undefined;
    if (!textEn) error = "Missing question text";
    else if (options.filter(Boolean).length < 2) error = "Need at least 2 options";
    else if (parsedAns === null) error = `Invalid answer "${rawAns}" (use A/B/C/D, 0-3, 1-4, or option text)`;

    return {
      rowNum: i + 1,
      text_en: textEn,
      text_hi: textHi,
      options: [optA || "Option A", optB || "Option B", optC || "Option C", optD || "Option D"],
      options_hi: optionsHi,
      correct_index: parsedAns ?? 0,
      explanation_en: pick(r, ["explanation_en", "explanation", "solution", "reason", "hint", "notes", "details"]),
      explanation_hi: pick(r, ["explanation_hi", "solution_hi"]),
      section_name: pick(r, ["section_name", "section", "topic", "subject", "category"]),
      difficulty: normalizeDifficulty(pick(r, ["difficulty", "level"])),
      error,
    };
  });
}

/**
 * Parses ANY CSV file into flashcards (accepts front/back, question/answer, term/definition, etc.).
 */
export function parseFlashcardCsvText(csvText: string): ParsedFlashcardRow[] {
  const parsed = Papa.parse<Record<string, unknown>>(csvText.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
  });

  return (parsed.data || []).map((raw, i) => {
    const r = buildNormalizedRow(raw);
    const frontEn = pick(r, ["front_en", "front", "question", "term", "title", "concept", "text_en", "topic", "q"]);
    const backEn = pick(r, ["back_en", "back", "answer", "definition", "meaning", "explanation", "explanation_en", "a"]);
    let error: string | undefined;
    if (!frontEn) error = "Missing front/question text";
    else if (!backEn) error = "Missing back/answer text";

    return {
      rowNum: i + 1,
      front_en: frontEn,
      front_hi: pick(r, ["front_hi", "text_hi", "question_hi"]),
      back_en: backEn,
      back_hi: pick(r, ["back_hi", "answer_hi", "explanation_hi"]),
      hook: pick(r, ["hook", "memory_hook", "mnemonic", "trick", "hint"]),
      error,
    };
  });
}
