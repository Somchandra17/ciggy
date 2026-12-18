const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("public/app.js", "utf8");
class Element {
  children = [];
  style = { setProperty: (key, val) => (this.fill = val) };
  firstChild = { cloneNode: () => ({}) };
  setAttribute(k, v) {
    this[k] = v;
  }
  append(x) {
    this.children.push(x);
  }
}
const score = vm.runInNewContext(
  source.slice(
    source.indexOf("function score"),
    source.indexOf("function renderGrid"),
  ) + ";score",
  { document: { createElement: () => new Element() } },
);
for (const [rating, fills] of [
  [0, [0, 0, 0, 0, 0]],
  [7, [100, 100, 100, 50, 0]],
  [7.5, [100, 100, 100, 75, 0]],
  [10, [100, 100, 100, 100, 100]],
  [null, [0, 0, 0, 0, 0]],
  [undefined, [0, 0, 0, 0, 0]],
])
  test(`score ${rating}`, () => {
    const el = score({ rating });
    assert.equal(el.children.length, 5);
    assert.deepEqual(
      el.children.map((star) => star.fill),
      fills.map((v) => `${v}%`),
    );
    assert.equal(
      el.children.filter((s) => s.children.length).length,
      fills.filter(Boolean).length,
    );
    assert.equal(
      el["aria-label"],
      rating == null ? "Not rated" : `My rating: ${rating / 2} out of 5`,
    );
    assert.equal(el.title, rating == null ? "" : el["aria-label"]);
  });
test("published scores match the catalog and retain fractional precision", () => {
  const ratings = vm.runInNewContext(
    fs.readFileSync("public/ratings.js", "utf8") + ";publishedRatings",
  );
  const packs = vm.runInNewContext(
    fs.readFileSync("public/catalog.js", "utf8") + ";catalog",
  );
  assert.ok(
    Object.values(ratings).some((p) => Number.isFinite(p.rating)),
    "Empty ratings export",
  );
  for (const [id, record] of Object.entries(ratings)) {
    assert.ok(packs.some((p) => p.id === id));
    const r = record.rating;
    assert.ok(r == null || (Number.isFinite(r) && r >= 0 && r <= 10));
    assert.equal(
      score(record).children.reduce((sum, s) => sum + parseInt(s.fill), 0),
      Math.round((r ?? 0) * 50),
    );
  }
});
