import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { LanguageId } from '../types/language';

export interface ExecutionResult {
  logs: string[];
  error?: string;
  htmlPreview?: string;
  durationMs: number;
}

interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInterface>;
    __kodoronPyodide?: PyodideInterface;
  }
}

async function getPyodide(): Promise<PyodideInterface> {
  if (window.__kodoronPyodide) {
    return window.__kodoronPyodide;
  }
  if (!window.loadPyodide) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Pyodideの読み込みに失敗しました'));
      document.head.appendChild(script);
    });
  }
  if (!window.loadPyodide) {
    throw new Error('Pyodideが利用できません');
  }
  const pyodide = await window.loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
  });
  window.__kodoronPyodide = pyodide;
  return pyodide;
}

function runJavaScriptInSandbox(jsCode: string): { logs: string[]; error?: string } {
  const logs: string[] = [];
  const customConsole = {
    log: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(' ')),
    warn: (...args: unknown[]) => logs.push('[WARN] ' + args.map((a) => String(a)).join(' ')),
    error: (...args: unknown[]) => logs.push('[ERROR] ' + args.map((a) => String(a)).join(' ')),
  };
  const customAlert = (msg: unknown) => {
    logs.push(String(msg));
  };

  try {
    const fn = new Function('console', 'alert', jsCode);
    fn(customConsole, customAlert);
    return { logs };
  } catch (err) {
    return {
      logs,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function executeCode(
  language: LanguageId,
  code: string,
  workspace: Blockly.Workspace | null
): Promise<ExecutionResult> {
  const start = performance.now();

  if (language === 'html') {
    return {
      logs: ['HTML / CSS プレビューを更新しました'],
      htmlPreview: code,
      durationMs: Math.round(performance.now() - start),
    };
  }

  if (language === 'javascript') {
    const res = runJavaScriptInSandbox(code);
    return {
      ...res,
      durationMs: Math.round(performance.now() - start),
    };
  }

  if (language === 'typescript') {
    const stripped = code.replace(/:\s*(any|number|string|boolean|void)\b/g, '');
    const res = runJavaScriptInSandbox(stripped);
    return {
      ...res,
      durationMs: Math.round(performance.now() - start),
    };
  }

  if (language === 'cpp') {
    const jsEquivalent = workspace ? javascriptGenerator.workspaceToCode(workspace) : '';
    const res = runJavaScriptInSandbox(jsEquivalent);
    return {
      logs: res.logs.length > 0 ? res.logs : ['(出力なし)'],
      error: res.error,
      durationMs: Math.round(performance.now() - start),
    };
  }

  // Python via Pyodide
  try {
    const pyodide = await getPyodide();
    const wrapped = `
import sys, io
_kodoron_out = io.StringIO()
_old_stdout = sys.stdout
sys.stdout = _kodoron_out
try:
${code
  .split('\n')
  .map((line) => '    ' + line)
  .join('\n')}
finally:
    sys.stdout = _old_stdout
_kodoron_out.getvalue()
`;
    const output = await pyodide.runPythonAsync(wrapped);
    const lines = String(output || '')
      .split('\n')
      .filter((l, idx, arr) => idx < arr.length - 1 || l !== '');
    return {
      logs: lines.length > 0 ? lines : ['(出力なし)'],
      durationMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      logs: [],
      error: err instanceof Error ? err.message : String(err),
      durationMs: Math.round(performance.now() - start),
    };
  }
}
