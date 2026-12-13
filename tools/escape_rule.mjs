// ESLint rule "escape" (#323): a value put into HTML must be escaped. It looks at every template or joined string that
// contains a tag, and at what is written to innerHTML and the like, and asks of each value: can it only be text written
// in this file, a number, true/false, or something through a helper that escapes? It follows variables, small functions
// and lists within the file. Anything else needs esc(), or a note on the spot saying why it is safe:
//   `<b>${/* safe: whole HTML from sheetMap() */ html}</b>`
// It cannot see into other files: what is imported is trusted only if eslint.config.js names it. It also misses:
// - a list or object filled other than by push(), unshift() or =: with Object.assign(), under a second name for it, by a
//   function it is handed to, or (a class's own fields) from outside the class, by this[key] = or ({ name: this.n } = m)
// - HTML written by other means: Object.assign(el, { innerHTML }), document.write(), or text without a tag handed to a
//   function that writes it
// - a "length" or "size" that is not a number
// - a wrong name in the trusted list, a wrong "safe:" note, and a local function called esc or t that does not escape
// - link addresses (javascript:) and CSS, where escaping is not enough
const TAG = /<[a-z!/]/i;
const SINKS = new Set(['innerHTML', 'outerHTML', 'srcdoc']);
const NUMBER_PROPS = new Set(['length', 'size']);
const NUMBER_CALLS = new Set(['Number', 'parseInt', 'parseFloat', 'Boolean', 'isFinite', 'isNaN', 'encodeURIComponent']);
const NUMBER_METHODS = new Set(['toFixed', 'getTime', 'getFullYear', 'toLocaleTimeString', 'toLocaleDateString', 'indexOf', 'findIndex', 'includes', 'has', 'some', 'every', 'startsWith', 'endsWith', 'test']);
const LIST_CALLBACKS = new Set(['map', 'flatMap', 'filter', 'find', 'forEach', 'some', 'every', 'sort', 'findIndex']);
const ADDERS = new Set(['push', 'unshift']);
const isFunction = (n) => !!n && /Function/.test(n.type);
const nameOf = (m) => (!m.computed ? m.property.name : m.property.type === 'Literal' ? String(m.property.value) : null);

export default {
  meta: {
    type: 'problem',
    schema: [{ type: 'object', properties: { trusted: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }],
    messages: { raw: '"{{what}}" goes into HTML unescaped: use esc() (src/safetext.js), or /* safe: why */ in front of it.' },
  },
  create(context) {
    const code = context.sourceCode, trusted = new Set(context.options[0]?.trusted || []);
    let loops = 0;
    const answers = new Map(), busy = new Set(), reported = new Set();
    const marked = (n) => code.getCommentsBefore(n).some((c) => /^\s*safe: \S/.test(c.value));
    const textOf = (n) => (n.type === 'Literal' ? String(n.value) : n.type === 'TemplateLiteral' ? n.quasis.map((q) => q.value.raw).join(' ') : '');
    const variable = (id) => { for (let s = code.getScope(id); s; s = s.upper) { const v = s.set.get(id.name); if (v) return v; } return null; };

    /** Everything a function can return. */
    function results(fn) {
      if (fn.body.type !== 'BlockStatement') return [fn.body];
      const out = [], walk = (n) => {
        if (!n || typeof n.type !== 'string' || isFunction(n)) return;
        if (n.type === 'ReturnStatement') { if (n.argument) out.push(n.argument); return; }
        for (const k of code.visitorKeys[n.type] || []) for (const c of [n[k]].flat()) walk(c);
      };
      walk(fn.body);
      return out;
    }
    const returnsSafe = (fn) => results(fn).every(safe);
    /** The function a name stands for in this file. */
    function functionOf(id) {
      const d = variable(id)?.defs[0];
      if (d?.type === 'FunctionName') return d.node;
      return d?.type === 'Variable' && d.parent.kind === 'const' && isFunction(d.node.init) ? d.node.init : null;
    }

    /** A function's own parameter: safe when every place that calls it hands over something safe. */
    function safeParameter(def) {
      const fn = def.node, i = fn.params.findIndex((p) => p.range[0] <= def.name.range[0] && p.range[1] >= def.name.range[1]);
      if (fn.params[i].type === 'RestElement') return false;
      const call = fn.parent;
      if (call.type === 'CallExpression' && call.arguments.includes(fn)) {
        if (call.callee.type !== 'MemberExpression') return false;
        const method = nameOf(call.callee);
        if (method === 'from') return i === 1;
        return LIST_CALLBACKS.has(method) && (i === 1 && method !== 'sort' || safe(call.callee.object));
      }
      const holder = fn.type === 'FunctionDeclaration' ? fn : call.type === 'VariableDeclarator' ? call : null;
      if (!holder || /^Export/.test((holder === fn ? fn : call.parent).parent.type)) return false;
      const uses = code.getDeclaredVariables(holder)[0].references.filter((r) => !r.init);
      return uses.length > 0 && uses.every(({ identifier: u }) => {
        const c = u.parent;
        if (c.type !== 'CallExpression' || c.callee !== u || c.arguments.some((a) => a.type === 'SpreadElement')) return false;
        const given = c.arguments[i] || (fn.params[i].type === 'AssignmentPattern' ? fn.params[i].right : null);
        return !given || safe(given);
      });
    }

    function safeName(id) {
      if (id.name === 'undefined' || id.name === 'NaN') return true;
      const v = variable(id), def = v?.defs[0];
      if (!def) return false;
      if (def.type === 'ImportBinding') return trusted.has(id.name);
      if (def.type === 'Parameter') return safeParameter(def) && v.references.every((r) => !r.isWrite() || r.init || safe(r.writeExpr));
      if (def.type !== 'Variable') return def.type === 'FunctionName';
      return v.references.every((r) => {
        if (r.isWrite()) return safe(r.writeExpr);
        return safeFill(r.identifier);
      });
    }
    /** A list or object filled in afterwards: list.push(x), object[key] = x, object.a.b = x. */
    function safeFill(n) {
      let m = n;
      while (m.parent.type === 'MemberExpression' && m.parent.object === m) m = m.parent;
      if (m === n) return true;
      if (m.parent.type === 'AssignmentExpression' && m.parent.left === m) return safe(m.parent.right);
      return !(ADDERS.has(nameOf(m)) && m.parent.type === 'CallExpression' && m.parent.callee === m) || m.parent.arguments.every(safe);
    }
    /** this.name in a class: every value the class gives it, and what it returns when it is a method. */
    function safeField(n) {
      let c = n;
      while (c && c.type !== 'ClassBody') c = c.parent;
      const name = nameOf(n), given = [];
      const walk = (x) => {
        if (!x || typeof x.type !== 'string') return;
        if (x.type === 'PropertyDefinition' && x.value && nameOf({ computed: x.computed, property: x.key }) === name) given.push(safe(x.value));
        if (x.type === 'MethodDefinition' && nameOf({ computed: x.computed, property: x.key }) === name) given.push(x.kind === 'set' || returnsSafe(x.value));
        if (x.type === 'MemberExpression' && x.object.type === 'ThisExpression' && nameOf(x) === name) {
          if (x.parent.type === 'AssignmentExpression' && x.parent.left === x) given.push(safe(x.parent.right));
          else if (!safeFill(x)) given.push(false);
        }
        for (const k of code.visitorKeys[x.type] || []) for (const y of [x[k]].flat()) walk(y);
      };
      if (name) walk(c);
      return given.length > 0 && given.every(Boolean);
    }

    function safeCall(n) {
      const f = n.callee, args = () => n.arguments.every((a) => isFunction(a) ? returnsSafe(a) : safe(a));
      if (f.type === 'Identifier') {
        if (f.name === 'esc' || f.name === 'hexColor' || NUMBER_CALLS.has(f.name)) return true;
        if (f.name === 't' || f.name === 'String') return args();
        const fn = functionOf(f);
        return fn ? returnsSafe(fn) : trusted.has(f.name);
      }
      if (f.type !== 'MemberExpression') return false;
      if (trusted.has(code.getText(f))) return true;
      const method = nameOf(f);
      if (f.object.type === 'Identifier' && (f.object.name === 'Math' || (f.object.name === 'Date' && method === 'now'))) return true;
      if (f.object.type === 'Identifier' && f.object.name === 'Object') return args();
      if (NUMBER_METHODS.has(method)) return true;
      if (f.object.type === 'Identifier' && f.object.name === 'Array' && method === 'from') return n.arguments[1] ? returnsSafe1(n.arguments[1]) : args();
      if (method === 'map' || method === 'flatMap') return returnsSafe1(n.arguments[0]);
      if (method === 'filter' || method === 'find' || method === 'sort') return safe(f.object);
      if (f.object.type === 'ThisExpression') return safeField(f);
      return safe(f.object) && args();
    }
    const returnsSafe1 = (f) => (isFunction(f) ? returnsSafe(f) : f.type === 'Identifier' && (NUMBER_CALLS.has(f.name) || f.name === 'esc' || trusted.has(f.name) || (!!functionOf(f) && returnsSafe(functionOf(f)))));

    function look(n) {
      switch (n.type) {
        case 'Literal': case 'UnaryExpression': case 'UpdateExpression': return true;
        case 'TemplateLiteral': return TAG.test(textOf(n)) || n.expressions.every(safe);   // one with tags is checked by itself
        case 'BinaryExpression': return n.operator !== '+' || (safe(n.left) && safe(n.right));
        case 'LogicalExpression': return safe(n.right) && (n.operator === '&&' || safe(n.left));
        case 'ConditionalExpression': return safe(n.consequent) && safe(n.alternate);
        case 'AssignmentExpression': return safe(n.right);
        case 'SequenceExpression': return safe(n.expressions.at(-1));
        case 'AwaitExpression': case 'SpreadElement': return safe(n.argument);
        case 'ChainExpression': return safe(n.expression);
        case 'ArrayExpression': return n.elements.every((e) => !e || safe(e));
        case 'ObjectExpression': return n.properties.every((p) => safe(p.type === 'Property' ? p.value : p));
        case 'Identifier': return safeName(n);
        case 'MemberExpression': return NUMBER_PROPS.has(nameOf(n)) || (n.object.type === 'ThisExpression' ? safeField(n) : safe(n.object));
        case 'CallExpression': return safeCall(n);
        default: return isFunction(n) && returnsSafe(n);
      }
    }
    /** While a value that depends on itself is being worked out it counts as safe: the rest of it decides. A "safe" that
     *  leaned on such a value is not remembered until the outermost question is answered. */
    function safe(n) {
      if (answers.has(n)) return answers.get(n);
      if (busy.has(n)) { loops++; return true; }
      const before = loops;
      busy.add(n);
      const yes = marked(n) || look(n);
      busy.delete(n);
      if (!yes || loops === before || !busy.size) answers.set(n, yes);
      return yes;
    }

    function check(n) {
      if (safe(n)) return;
      // point at the part that is unsafe, not at the whole condition around it
      if (n.type === 'ConditionalExpression') { check(n.consequent); check(n.alternate); return; }
      if (n.type === 'LogicalExpression') { if (n.operator !== '&&') check(n.left); check(n.right); return; }
      if (n.type === 'BinaryExpression') { check(n.left); check(n.right); return; }
      if (n.type === 'TemplateLiteral') { n.expressions.forEach(check); return; }
      if (reported.has(n)) return;
      reported.add(n);
      context.report({ node: n, messageId: 'raw', data: { what: code.getText(n).replace(/\s+/g, ' ').slice(0, 60) } });
    }
    const joined = (n) => (n.type === 'BinaryExpression' && n.operator === '+' ? [...joined(n.left), ...joined(n.right)] : [n]);

    return {
      TemplateLiteral(n) { if (TAG.test(textOf(n))) n.expressions.forEach(check); },
      BinaryExpression(n) {
        if (n.operator !== '+' || (n.parent.type === 'BinaryExpression' && n.parent.operator === '+')) return;
        const parts = joined(n);
        if (parts.some((p) => p.type === 'Literal' && TAG.test(textOf(p)))) parts.forEach(check);
      },
      AssignmentExpression(n) { if (n.left.type === 'MemberExpression' && SINKS.has(nameOf(n.left))) check(n.right); },
      CallExpression(n) { if (n.callee.type === 'MemberExpression' && nameOf(n.callee) === 'insertAdjacentHTML' && n.arguments[1]) check(n.arguments[1]); },
    };
  },
};
