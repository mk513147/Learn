import { memo, useState } from 'react';
import { inline } from './RichText';

const KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'of', 'in', 'while', 'do', 'break', 'continue',
  'new', 'class', 'extends', 'import', 'export', 'from', 'async', 'await', 'try', 'catch', 'finally', 'throw',
  'typeof', 'instanceof', 'switch', 'case', 'default', 'this', 'null', 'undefined', 'true', 'false',
]);

const JAVA_KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'continue', 'default', 'do', 'double', 'else',
  'enum', 'extends', 'false', 'final', 'finally', 'float', 'for', 'if', 'implements', 'import', 'instanceof', 'int', 'interface', 'long',
  'new', 'null', 'package', 'permits', 'private', 'protected', 'public', 'record', 'return', 'sealed', 'short', 'static', 'super', 'switch',
  'synchronized', 'this', 'throw', 'throws', 'true', 'try', 'var', 'void', 'volatile', 'while', 'yield',
]);

type Tok = { t: 'kw' | 'str' | 'num' | 'com' | 'fn' | 'txt' | 'prop'; v: string };

/** HTML: tags, attribute names, quoted values and comments. */
function highlightHtml(code: string): Tok[] {
  const out: Tok[] = [];
  const re = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][\w-]*)|([a-zA-Z_:][\w:.-]*)(?==)|("[^"]*"|'[^']*')/g;
  let last = 0;
  let inTag = false;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    const between = code.slice(last, m.index);
    if (between) {
      out.push({ t: 'txt', v: between });
      if (between.includes('>')) inTag = false;
    }
    if (m[1]) out.push({ t: 'com', v: m[1] });
    else if (m[3]) { out.push({ t: 'txt', v: m[2]! }); out.push({ t: 'kw', v: m[3] }); inTag = true; }
    else if (m[4]) out.push({ t: inTag ? 'prop' : 'txt', v: m[4] });
    else if (m[5]) out.push({ t: inTag ? 'str' : 'txt', v: m[5] });
    last = re.lastIndex;
  }
  if (last < code.length) out.push({ t: 'txt', v: code.slice(last) });
  return out;
}

/** CSS: selectors, property names, values and comments. */
function highlightCss(code: string): Tok[] {
  const out: Tok[] = [];
  const re = /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|([{};])|(-?-?[a-zA-Z][\w-]*)(?=\s*:(?!:)[^{};]*[;}\n])|(#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|rem|em|%|vh|vw|fr|s|ms|deg|ch)?\b)/g;
  let last = 0;
  let depth = 0;
  let m: RegExpExecArray | null;
  const push = (t: Tok['t'], v: string) => out.push({ t, v });
  while ((m = re.exec(code))) {
    if (m.index > last) push(depth === 0 ? 'fn' : 'txt', code.slice(last, m.index));
    if (m[1]) push('com', m[1]);
    else if (m[2]) push('str', m[2]);
    else if (m[3]) { push('txt', m[3]); if (m[3] === '{') depth++; else if (m[3] === '}') depth = Math.max(0, depth - 1); }
    else if (m[4]) push(depth > 0 ? 'prop' : 'fn', m[4]);
    else if (m[5]) push(depth > 0 ? 'num' : 'fn', m[5]);
    last = re.lastIndex;
  }
  if (last < code.length) push(depth === 0 ? 'fn' : 'txt', code.slice(last));
  return out;
}

const SQL_KEYWORDS = /^(SELECT|FROM|WHERE|AND|OR|NOT|NULL|IS|IN|AS|ON|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|GROUP|BY|ORDER|ASC|DESC|LIMIT|OFFSET|HAVING|DISTINCT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|UNIQUE|PRIMARY|FOREIGN|KEY|REFERENCES|CASCADE|DEFAULT|CHECK|CONSTRAINT|ALTER|ADD|DROP|COLUMN|BEGIN|COMMIT|ROLLBACK|TRANSACTION|EXPLAIN|ANALYZE|FOR|LIKE|BETWEEN|COUNT|SUM|AVG|MIN|MAX|CASE|WHEN|THEN|ELSE|END|RETURNING|EXISTS|UNION|ALL|WITH|SERIAL|INTEGER|INT|BIGINT|TEXT|VARCHAR|BOOLEAN|NUMERIC|TIMESTAMPTZ|TIMESTAMP|DATE|TRUE|FALSE|ISOLATION|LEVEL|READ|COMMITTED|REPEATABLE|SERIALIZABLE|LOCK|SHARE|NOWAIT|SKIP|LOCKED|IF)$/i;

/** SQL: keywords, quoted strings, numbers and -- comments. */
function highlightSql(code: string): Tok[] {
  const out: Tok[] = [];
  const re = /(--[^\n]*)|('(?:''|[^'])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push({ t: 'txt', v: code.slice(last, m.index) });
    if (m[1]) out.push({ t: 'com', v: m[1] });
    else if (m[2]) out.push({ t: 'str', v: m[2] });
    else if (m[3]) out.push({ t: 'num', v: m[3] });
    else out.push({ t: SQL_KEYWORDS.test(m[4]!) && m[4] === m[4]!.toUpperCase() ? 'kw' : 'txt', v: m[4]! });
    last = re.lastIndex;
  }
  if (last < code.length) out.push({ t: 'txt', v: code.slice(last) });
  return out;
}

/** Small, dependency-free highlighter for JS-like code. Good enough for teaching snippets. */
export function highlight(code: string, language: string): Tok[] {
  if (language === 'html') return highlightHtml(code);
  if (language === 'css') return highlightCss(code);
  if (language === 'sql') return highlightSql(code);
  if (language !== 'js' && language !== 'ts' && language !== 'jsx' && language !== 'java') {
    // Shell/HTTP/text: only highlight comments.
    return code.split(/(#[^\n]*|\/\/[^\n]*)/g).map((v) => ({ t: v.startsWith('#') || v.startsWith('//') ? 'com' : 'txt', v }));
  }
  const keywords = language === 'java' ? JAVA_KEYWORDS : KEYWORDS;
  // Java text blocks ("""...""") come before ordinary strings.
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("""[\s\S]*?"""|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g;
  const out: Tok[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push({ t: 'txt', v: code.slice(last, m.index) });
    if (m[1]) out.push({ t: 'com', v: m[1] });
    else if (m[2]) out.push({ t: 'str', v: m[2] });
    else if (m[3]) out.push({ t: 'num', v: m[3] });
    else if (m[4]) out.push({ t: keywords.has(m[4]) ? 'kw' : 'fn', v: m[4] });
    else if (m[5]) out.push({ t: keywords.has(m[5]) ? 'kw' : code[m.index - 1] === '.' ? 'prop' : 'txt', v: m[5] });
    last = re.lastIndex;
  }
  if (last < code.length) out.push({ t: 'txt', v: code.slice(last) });
  return out;
}

export const CodeBlock = memo(function CodeBlock({ code, language = 'js', caption, copyable = true }: { code: string; language?: string; caption?: string; copyable?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <figure className="code-block">
      <div className="code-block-bar">
        <span className="lang">{language}</span>
        {copyable && (
          <button
            className="link-button"
            onClick={() => {
              navigator.clipboard?.writeText(code).then(
                () => {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1200);
                },
                () => undefined,
              );
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>
      <pre tabIndex={0}>
        <code>
          {highlight(code, language).map((tok, i) => (tok.t === 'txt' ? tok.v : <span key={i} className={`tok-${tok.t}`}>{tok.v}</span>))}
        </code>
      </pre>
      {caption && <figcaption>{inline(caption)}</figcaption>}
    </figure>
  );
});
