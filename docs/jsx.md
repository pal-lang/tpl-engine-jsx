# tpl-engine/jsx: what PAL reads in JSX

The JSX template engine reads JSX and TSX in the region the React framework plugin hands it: a
whole component file. It is a package of its own that framework/react needs; both are
preinstalled and on for every TypeScript and JavaScript source, with no line in pal.toml.

Read, with Babel's parser, as uses each at its line and column: a component tag (<Panel>, and
<Panel.Header> as a member of Panel), and a name an attribute's or a child's expression reads.
Each name is resolved by the file's own scope to the statement that declares it. Which uses
are event handlers (onClick), and which code a name is, are the framework's: pal-cli docs
framework/react.
