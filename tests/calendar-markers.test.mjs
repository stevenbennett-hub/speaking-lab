import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = p => readFileSync(new URL("../site/"+p, import.meta.url),"utf8");
const data = p => JSON.parse(read("data/"+p+".json"));
test("The combined preview keeps Calendar, Heritage and schedule markers", () => {
  const beta = read("js/beta.js"), cal = read("js/calendar.js");
  for (const part of ["#/calendar", "heritage.html", "planKey"]) assert.ok(beta.includes(part), part);
  assert.ok(cal.includes("Always check Canvas first"));
  assert.ok(cal.includes("Consulta siempre Canvas primero"));
  const ctx = {};
  vm.runInNewContext(read("js/schedule.js"),ctx);
  const c=data("calendar-2026-27"), units=data("units").units, journals=data("journals").journals;
  assert.deepEqual(Object.values(c.quarterEnds),["2026-10-08","2026-12-17","2027-03-11","2027-05-20"]);
  for(const group of ["odd","even"]){
    const ms=ctx.SLSchedule.meetings({start:c.semesterStart.spring,cal:c,group,units,journals,overrides:data("overrides")});
    const marks=ms.filter(m=>m.number && m.number%10===0);
    assert.ok(marks.length>=3);
    marks.forEach((m,i)=>assert.equal(m.set,i+1));
  }
});
