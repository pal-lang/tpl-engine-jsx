import assert from "node:assert/strict";
import { test } from "node:test";
import spec from "../src/index.js";

// The engine alone: a file's text in, its uses out at offsets of that text, each a binding; React says which are events.
const read = (text: string) => spec.readRegion!(text, "src/app.jsx").bindings;

test("the engine reads only regions: no extension, no scan, no queries, and a topic", () => {
  assert.deepEqual([spec.extensions, spec.scan, spec.queries], [undefined, undefined, undefined]);
  assert.match(spec.topic ?? "", /^# tpl-engine\/jsx: /);
  for (const line of spec.topic!.split("\n")) assert.ok(line.length <= 100, line);
});

test("tags, members and attribute values at their names, resolved to the statement that declares them", () => {
  const text = 'import * as W from "./w";\nexport function save() {}\nconst App = (p) => <W.Row onClick={save} title={p} />;\n';
  assert.deepEqual(read(text).map(({ name, kind, label, member, offset, declaration }) =>
    [name, kind, label, member ?? null, text.slice(offset, offset + name.length), declaration ?? null]), [
    ["W", "binding", "<W.Row>", "Row", "W", 0],
    ["save", "binding", "onClick", null, "save", text.indexOf("export function")],
    ["p", "binding", "title", null, "p", null],
  ]);
});

test("a file that does not parse gives no use", () => {
  assert.deepEqual(read("<div>{</div"), []);
});
