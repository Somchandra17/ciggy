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
for (const rating of [0, 7, 7.5, 10, null])
  test(`score ${rating}`, () => {
    const el = score({ rating });
    let stars = el.children.filter((x) => x.className === "star");
    assert.equal(stars.length, 10);
    assert.equal(
      stars.filter((x) => x.fill === "100%").length,
      Math.floor(rating ?? 0),
    );
    assert.equal(
      stars.filter((x) => x.children.length).length,
      Math.ceil(rating ?? 0),
    );
    assert.equal(
      el["aria-label"],
      rating == null ? "Not rated" : `My rating: ${rating} out of 10`,
    );
    if (rating === 7.5) assert.equal(stars[7].fill, "50%");
  });
