import { templateConformance } from "@pal-lang/sdk/testing";
import spec from "../src/index.js";

// It reads regions only: the region cases run on JSX in `conformance/`, the template-file cases skip, and so do
// the region cases for what JSX does not give (an event of its own, another spelling of a name).
templateConformance(spec, { sources: new URL("../../conformance/", import.meta.url), extension: ".jsx", hosts: {} });
