/**
 * The JSX template engine (tpl-engine contract 1): JSX and TSX, read in the region a framework hands it
 * (`framework/react`: a whole component file). It resolves each name by the file's own scope (`declaration`). It states
 * no extension, so no file is walked as one of its templates, and no code renders its templates by name: it states no
 * queries.
 */
import { readFileSync } from "node:fs";
import type { TemplateEngineSpec } from "@pal-lang/sdk/tpl-engine";
import { readRegion } from "./jsx.js";

const spec: TemplateEngineSpec = {
  readRegion,
  topic: readFileSync(new URL("../../docs/jsx.md", import.meta.url), "utf8"),
};

export default spec;
