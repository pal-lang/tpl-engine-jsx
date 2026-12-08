import type { NodePath } from "@babel/traverse";
import type { Node as BabelNode } from "@babel/types";
import type { RegionBinding, RegionScan } from "@pal-lang/sdk/tpl-engine";
import { babel } from "./babel.js";

/**
 * Where the declaration `name` resolves to at `path` starts, by the file's own scope: the import statement that binds
 * it, or the declaring statement of a variable, function or class (an `export` before it included). None for a name no
 * statement declares (a parameter, a catch clause, a global).
 */
function declaration(path: NodePath, name: string): number | undefined {
  const bound = path.scope.getBinding(name);
  if (!bound) return undefined;
  if (bound.kind === "module") return bound.path.parentPath?.node.start ?? undefined;
  if (!(bound.path.isVariableDeclarator() || bound.path.isFunctionDeclaration() || bound.path.isClassDeclaration())) return undefined;
  const declared = bound.path.isVariableDeclarator() ? bound.path.parentPath : bound.path;
  const exported = declared.parentPath?.isExportNamedDeclaration() || declared.parentPath?.isExportDefaultDeclaration() ? declared.parentPath : null;
  return (exported ?? declared).node.start ?? undefined;
}

/**
 * Reads a whole JSX or TSX file: each component tag (`<Panel>`, `<Panel.Header>`) and each name an attribute's or a
 * child's expression reads, at the offset of its name. Every use is a `binding`: JSX has no events of its own.
 */
export function readRegion(text: string, path: string): RegionScan {
  const { parse, traverse } = babel();
  let ast;
  try {
    ast = parse(text, { sourceType: "unambiguous", plugins: path.endsWith(".tsx") ? ["jsx", "typescript", "decorators-legacy"] : ["jsx", "decorators-legacy"] });
  } catch {
    return { bindings: [] };
  }
  const bindings: RegionBinding[] = [];
  const add = (path: NodePath, at: BabelNode, name: string, label: string, member?: string) => {
    if (at.start == null) return;
    const declared = declaration(path, name);
    bindings.push({ name, label, kind: "binding", offset: at.start, ...(member !== undefined ? { member } : {}), ...(declared !== undefined ? { declaration: declared } : {}) });
  };
  traverse(ast, {
    JSXOpeningElement(path) {
      const { name } = path.node;
      if (name.type === "JSXIdentifier" && !/^[a-z]|-/.test(name.name)) add(path, name, name.name, `<${name.name}>`);
      if (name.type === "JSXMemberExpression" && name.object.type === "JSXIdentifier") {
        add(path, name, name.object.name, `<${name.object.name}.${name.property.name}>`, name.property.name);
      }
    },
    ReferencedIdentifier(path) {
      if (!path.isIdentifier()) return;
      // Calls and dotted accesses are already written sites in the script graph.
      if ((path.parentPath.isCallExpression() || path.parentPath.isOptionalCallExpression()) && path.key === "callee") return;
      if (path.parentPath.isMemberExpression() || path.parentPath.isOptionalMemberExpression()) return;
      const container = path.findParent((parent) => parent.isJSXExpressionContainer() || parent.isJSXSpreadAttribute());
      if (!container) return;
      const attr = container.parentPath;
      const label = attr?.isJSXAttribute() && attr.node.name.type === "JSXIdentifier" ? attr.node.name.name
        : container.isJSXSpreadAttribute() ? "JSX spread" : "JSX expression";
      add(path, path.node, path.node.name, label);
    },
  });
  return { bindings };
}
