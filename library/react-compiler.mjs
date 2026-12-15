import { transform } from 'sucrase';
import { parse } from 'acorn';

export const SUPPORTED_IMPORTS = [
  'react', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom', 'react-dom/client',
  'gsap', 'gsap/ScrollTrigger', 'gsap/SplitText', 'gsap/Observer', 'gsap/Draggable',
  '@gsap/react', 'motion/react', 'framer-motion', 'ogl', 'three'
];

function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  if (node.type) visit(node);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(child => walk(child, visit));
    else if (value && typeof value === 'object') walk(value, visit);
  }
}

function compile(source, filename) {
  let code;
  try {
    code = transform(source, { transforms: ['typescript', 'jsx', 'imports'],
      production: true, preserveDynamicImport: true, jsxRuntime: 'classic', jsxPragma: '__CollectorReact.createElement',
      jsxFragmentPragma: '__CollectorReact.Fragment', filePath: filename }).code;
  } catch (error) { throw Error(`${filename}: ${error.message}`); }
  const ast = parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
  const imports = new Set();
  walk(ast, node => {
    if (node.type === 'ImportExpression') throw Error('暂不支持动态 import；请使用静态 import。');
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'require') {
      const value = node.arguments[0];
      if (value?.type !== 'Literal' || typeof value.value !== 'string') throw Error('依赖名称必须是固定字符串。');
      imports.add(value.value);
    }
  });
  return { code, ast, imports: [...imports] };
}

export function compileReact(material) {
  const component = compile(material.component || '', 'Component.tsx');
  const usage = compile(material.usage || '', 'Usage.tsx');
  const relatives = usage.imports.filter(name => name.startsWith('.') && !name.endsWith('.css'));
  if (relatives.length > 1) throw Error('Usage 目前只能引用一个本地组件；请将其他本地文件合并到组件源码。');
  const localName = relatives[0] || './Component';
  const required = new Set([...component.imports, ...usage.imports]);
  for (const name of required) {
    if (name.endsWith('.css') && name.startsWith('.')) continue;
    if (name === localName && usage.imports.includes(name) && !component.imports.includes(name)) continue;
    if (!SUPPORTED_IMPORTS.includes(name)) {
      throw Error(`尚未接入依赖「${name}」。支持 React、GSAP、Motion、OGL 和 Three.js；本地文件请合并，Tailwind 版请改选 CSS 版。`);
    }
  }
  // React Bits Usage can be a JSX expression instead of an exported App component.
  const expression = usage.ast.body.filter(node => node.type === 'ExpressionStatement' && !node.directive).at(-1);
  let hasDefault = false;
  walk(usage.ast, node => {
    if (node.type === 'AssignmentExpression' && node.left.type === 'MemberExpression'
      && node.left.object.name === 'exports' && node.left.property.name === 'default') hasDefault = true;
  });
  let usageCode = usage.code;
  if (!hasDefault) {
    if (!expression) throw Error('Usage 中没有 JSX 示例或默认导出的 React 组件。');
    const value = usage.code.slice(expression.expression.start, expression.expression.end);
    usageCode = usage.code.slice(0, expression.start) + `exports.default = function CollectorUsage(){return (${value});};` + usage.code.slice(expression.end);
  }
  return { component: component.code, usage: usageCode, localName,
    imports: [...required].filter(name => SUPPORTED_IMPORTS.includes(name)) };
}

export function reactCodeParts(material) {
  return [
    { label: 'Install', language: 'sh', code: material.dependencies || 'npm install react react-dom' },
    { label: 'Usage', language: 'jsx', code: material.usage || '' },
    { label: 'Component', language: 'tsx', code: material.component || '' },
    { label: 'CSS', language: 'css', code: material.css || '' }
  ];
}
