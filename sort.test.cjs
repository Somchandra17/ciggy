const test = require("node:test"),
  assert = require("node:assert/strict"),
  vm = require("node:vm"),
  fs = require("node:fs");
const code = fs.readFileSync("public/app.js", "utf8");
const ctx = {
  all: [
    { country: "India", rating: 8, id: "a" },
    { country: "China", rating: 9.8, id: "b" },
    { country: "India", rating: null, id: "c" },
    { country: "India", rating: 9.5, id: "d" },
    { country: "", rating: 0, id: "e" },
  ],
  document: {},
  $: () => ({ children: [] }),
  grid: true,
  renderGrid: () => {},
  group: [],
  filter: "",
  active: 0,
  turn: 0,
};
vm.runInNewContext(
  code.slice(code.indexOf("function select("), code.indexOf("function slot(")),
  ctx,
);
function ids(country, sortKey, direction) {
  Object.assign(ctx, { sortKey, direction });
  ctx.select(country);
  return ctx.group.map((p) => p.id).join("");
}
test("countries in either direction, unknown last", () => {
  assert.equal(ids("", "country", 1), "bacde");
  assert.equal(ids("", "country", -1), "acdbe");
});
test("rating preserves decimals, missing scores last", () => {
  assert.equal(ids("", "rating", -1), "bdaec");
  assert.equal(ids("", "rating", 1), "eadbc");
});
test("filter then rank, leaving original shelf order intact", () => {
  assert.equal(ids("India", "rating", -1), "dac");
  assert.equal(ids("", "", 1), "abcde");
});
