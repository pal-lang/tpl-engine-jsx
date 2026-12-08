import assert from "node:assert/strict";
import { test } from "node:test";
import type { NeededPlugins } from "@pal-lang/sdk";
import type { FrameworkSpec } from "@pal-lang/sdk/framework";
import type { ComponentReference, NativeComponent } from "@pal-lang/sdk/lang";
import { frameworkConformance } from "@pal-lang/sdk/testing";
import engine from "../src/index.js";

/**
 * A made-up framework that reuses the engine through `regionReader("tpl-engine/jsx")`, as `pal-cli` gives it, with an
 * event rule of its own: a `when…` attribute is an event; an `on…` one is a binding.
 */
const reader: NativeComponent = {
  guide: "Made-up: `when…` attributes are events.",
  matches: (path, text) => /\.tsx$/.test(path) && text.includes("<"),
  references(path, text, scan, _read, needed?: NeededPlugins) {
    const jsx = needed?.regionReader("tpl-engine/jsx") ?? null;
    if (jsx === null) return [];
    const refs: ComponentReference[] = [];
    for (const use of jsx.read({ text, path })) {
      const symbols = scan.symbols.filter(({ name, parent }) => name === use.name && parent === null);
      const kind = /^when[A-Z]/.test(use.label) ? "event" : "binding";
      if (symbols.length === 1) refs.push({ binding: { name: use.name, position: use.position, kind, label: use.label }, target: { symbol: symbols[0]!.id } });
    }
    return refs;
  },
};
const madeUp: FrameworkSpec = { nativeComponents: [reader], topic: "# framework/made-up\n" };

// The framework kit's component case: `bump` is reached as an event through the made-up rule, through the engine.
frameworkConformance(madeUp, { sources: new URL("../../test/made-up/", import.meta.url), languages: ["typescript"], needs: { "tpl-engine/jsx": engine } });

test("the engine gives each attribute's use, its label for the framework's rule; without the engine the reader reads nothing", async () => {
  const text = "export function bump() {}\nconst A = () => <b whenPressed={bump} onClick={bump} />;\n";
  const scan = { symbols: [{ name: "bump", parent: null, id: "bump" }] } as unknown as Parameters<NativeComponent["references"]>[2];
  const uses = engine.readRegion!(text, "src/a.tsx").bindings;
  assert.deepEqual(uses.map(({ name, label }) => [name, label]), [["bump", "whenPressed"], ["bump", "onClick"]]);
  const given: NeededPlugins = { has: () => false, regionReader: () => null };
  assert.deepEqual(reader.references("src/a.tsx", text, scan, () => null, given), [], "without the engine, nothing");
});
