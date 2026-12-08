# @pal-lang/tpl-engine-jsx

The [PAL](https://github.com/pal-lang) template-engine plugin for JSX. It reads JSX and TSX in the region a framework plugin hands it, and gives each use (a component tag, a name an attribute's or a child's expression reads) at its line and column, resolved by the file's own scope to the statement that declares it. Which uses are event handlers, and which code a name is, are the framework's: [`framework/react`](https://github.com/pal-lang/framework-react/blob/main/README.md) needs it and says both.

Preinstalled with [`pal-cli`](https://github.com/pal-lang/cli/blob/main/README.md), and on for every TypeScript and JavaScript source through the framework that needs it, with no line in `pal.toml`. `pal-cli docs tpl-engine/jsx` says what it reads. Not released yet.

What it does not do: it states no extension (no file is walked as one of its templates) and no queries (no code renders its templates by name); it says nothing for a file that does not parse.

- `src/jsx.ts` is the reader: Babel parses the region and walks JSX in its lexical scope. `src/babel.ts` loads Babel only when a region is read.
- `test/` holds its own tests, one with a made-up framework that reuses it through `regionReader("tpl-engine/jsx")`, and the template-engine kit (`regions/*` from `conformance/`; the template-file cases are skipped: it reads regions only).
- To work on it: `npm install`, then `npm test`.
