#!/usr/bin/env node
// Before You Go (Nov 28, 2026, proposal): which objectives each Unit 1 CLASS MEETING's exit ticket would cover.
//   node tools/insights/exit-ticket-plan.mjs [--check]
// One exit ticket per actual class meeting (Mr. Bennett, Nov 28), not one per concept lesson. Meetings come from the
// site's own planner (tests/tools/learn-lib.mjs keyDates mirrors weekPlan), for each semester x group x pathway, so folded
// and combined days are handled exactly as Today's Lesson handles them (tests/tools/learn-lib.mjs meetingsWithKeys: the
// same SLSchedule.meetings + weekPlan, including the fall "Getting started" class). This file holds COVERAGE ONLY: no questions,
// options or answer keys (exit tickets are graded in Canvas; their items are delivered privately, never committed).
//
// Coverage rule (a starting point for Mr. Bennett's judgment):
//   - 3 questions per meeting with new concept lessons; at least one is real-world application ("transfer").
//   - Every concept lesson taught that meeting gets at least one question (up to 3 lessons); spare questions go to the
//     earliest lesson of the meeting.
//   - College tickets: the first question uses the earliest lesson's college objective while it is unassessed.
//   - Within a lesson, objectives rotate: the first essential objective for the pathway not yet assessed in an earlier
//     meeting of the same group comes first.
//   - Objectives taught but not assessed are listed for the meeting (the Unit Review and formal assessments cover them).
//   - A concept lesson met again in a later class (fall "Getting started" + the next class share w01d1) is an optional
//     review there (L6.1): it is listed as a repeat and gets no question; its ticket was in the first class.
//   - Meetings with no new concept lesson (speech and work days) have no ticket by default.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, meetingsWithKeys, SEMS, GROUPS, json } from "../../tests/tools/learn-lib.mjs";

const UNIT = 1, PER = 3;
const M = json("site/data/learn/index.json"), U = json("site/data/units.json").units.find(u => u.id === UNIT);
const inUnit = k => U.weeks.includes(Number(k.slice(1, 3)));
const concepts = {}; for (const p of M.placements) if ((p.kind || "initial") === "initial" && p.lesson.startsWith("u" + UNIT + "-")) (concepts[p.key] = concepts[p.key] || []).push(p.lesson);
const objectives = (lesson, path) => json("site/data/learn/skills/" + lesson + ".json").objectives.filter(o => o.essential && (!o.path || o.path === path)).map(o => o.id);

export function plan() {
  const out = [];
  for (const sem of SEMS) for (const group of GROUPS) for (const path of ["hs", "col"]) {
    const all = meetingsWithKeys(sem, group, path).filter(m => m.keys.some(inUnit)), met = new Set(all.flatMap(m => m.keys));
    const unitKeys = Object.keys(concepts).concat(["w01d1"]).filter(inUnit), folded = [...new Set(unitKeys)].filter(k => !met.has(k)).sort();
    const done = {}, meetings = [], taught = new Set();
    for (const m of all) {
      const date = m.date, days = m.keys.filter(inUnit), repeats = days.filter(k => taught.has(k)), fresh = days.filter(k => !taught.has(k));
      fresh.forEach(k => taught.add(k));
      const lessons = fresh.flatMap(k => concepts[k] || []), review = repeats.flatMap(k => concepts[k] || []);
      if (!lessons.length) { meetings.push({ date, plannedDays: days, lessons: [], review, ticket: null, note: review.length ? "Only an optional review of an earlier lesson: no ticket by default." : "No new concept lesson: no ticket by default." }); continue; }
      const slots = lessons.slice(0, PER); while (slots.length < PER) slots.push(lessons[0]);
      const items = [], used = {};
      slots.forEach((l, i) => {
        const objs = objectives(l, path), pool = objs.filter(o => !(done[l] || []).includes(o) && !(used[l] || []).includes(o));
        // College tickets include a college objective (brief §4): the first question uses the lesson's college objective
        // when it hasn't been assessed yet.
        const colObj = path === "col" && i === 0 ? json("site/data/learn/skills/" + l + ".json").objectives.find(x => x.path === "col" && pool.includes(x.id)) : null;
        const o = (colObj && colObj.id) || pool[0] || objs.find(x => !(used[l] || []).includes(x)) || objs[0];
        (used[l] = used[l] || []).push(o);
        items.push({ n: i + 1, lesson: l, objective: o, type: i === PER - 1 ? "transfer" : "application-or-conceptual" });
      });
      for (const [l, os] of Object.entries(used)) done[l] = [...new Set([...(done[l] || []), ...os])];
      const unassessed = lessons.flatMap(l => objectives(l, path).filter(o => !(used[l] || []).includes(o)).map(o => l + ":" + o));
      meetings.push({ date, plannedDays: days, lessons, review, ticket: { questions: PER, items }, unassessed,
        note: lessons.length > PER ? "More concept lessons than questions: rotate the uncovered lessons into the next ticket or the Unit Review." : null });
    }
    out.push({ semester: sem, group, path, folded, meetings });
  }
  return out;
}

const P = plan();
const doc = { $comment: "GENERATED by tools/insights/exit-ticket-plan.mjs from the site's planner and the Unit 1 practice-bank objective ids. Coverage only: no questions, options or answer keys (graded exit tickets are delivered privately and live in Canvas). Proposal, Nov 28, 2026.", unit: UNIT, questionsPerMeeting: PER, groups: P };
const file = join(ROOT, "docs/insights/before-you-go-u1-plan.json"), text = JSON.stringify(doc, null, 1) + "\n";
if (process.argv.includes("--check")) { if (readFileSync(file, "utf8") !== text) { console.error("before-you-go-u1-plan.json is out of date"); process.exit(1); } console.log("exit-ticket plan: up to date"); }
else { writeFileSync(file, text); const n = P.reduce((a, g) => a + g.meetings.filter(m => m.ticket).length, 0); console.log("wrote docs/insights/before-you-go-u1-plan.json (" + n + " ticketed meetings across 8 group/pathway schedules)"); }
