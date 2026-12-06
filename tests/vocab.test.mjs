import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { CATEGORIES, MINIMAL_PAIRS, TONE_GUIDE, VOCAB } from "../data/vocab.js";

test("vocab entries are complete, unique, and mapped to valid categories", () => {
  const validCategories = new Set(CATEGORIES.filter((c) => c.id !== "all").map((c) => c.id));
  const seenIds = new Set();

  assert.ok(VOCAB.length >= 40, `expected at least 40 cards, got ${VOCAB.length}`);

  for (const item of VOCAB) {
    assert.ok(item.id && !seenIds.has(item.id), `duplicate or empty id: ${item.id}`);
    seenIds.add(item.id);
    assert.ok(validCategories.has(item.category), `invalid category: ${item.category}`);
    assert.ok(item.hanzi.trim().length > 0, `empty hanzi in ${item.id}`);
    assert.ok(item.pinyin.trim().length > 0, `empty pinyin in ${item.id}`);
    assert.ok(item.idMeaning.trim().length > 0, `empty Indonesian meaning in ${item.id}`);
    assert.ok(item.enMeaning.trim().length > 0, `empty English meaning in ${item.id}`);
    assert.ok(item.exampleHanzi.trim().length > 0, `empty exampleHanzi in ${item.id}`);
    assert.ok(item.examplePinyin.trim().length > 0, `empty examplePinyin in ${item.id}`);
    assert.ok(item.exampleId.trim().length > 0, `empty exampleId in ${item.id}`);
  }

  for (const cat of validCategories) {
    const count = VOCAB.filter((v) => v.category === cat).length;
    assert.ok(count >= 8, `category ${cat} should have >= 8 cards, got ${count}`);
  }
});

test("tone guide and minimal pairs cover all 4 tones", () => {
  assert.deepEqual(
    TONE_GUIDE.map((t) => t.tone),
    [1, 2, 3, 4],
  );
  assert.ok(MINIMAL_PAIRS.length >= 3);
  for (const group of MINIMAL_PAIRS) {
    assert.deepEqual(
      group.items.map((i) => i.tone),
      [1, 2, 3, 4],
    );
  }
});

test("web trainer and study markdown files exist and app.js avoids strict-mode pitfalls", () => {
  const required = [
    "index.html",
    "styles.css",
    "app.js",
    "data/vocab.js",
    "notes/week-01-pinyin-tones.md",
    "vocab/hsk1-essentials.md",
    "vocab/freight-china.md",
    "practice/daily-drills.md",
    "resources/README.md",
  ];
  for (const file of required) {
    assert.ok(existsSync(file), `missing required file: ${file}`);
  }

  const appSrc = readFileSync("app.js", "utf-8");
  assert.doesNotMatch(appSrc, /arguments\.callee/, "ES modules run in strict mode; do not use arguments.callee");
});
