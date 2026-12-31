import { useCallback, useRef, useState } from 'react';
import * as Blockly from 'blockly';
import {
  Play,
  Copy,
  Check,
  Trash2,
  Code2,
  Terminal,
  Globe,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { BlocklyWorkspace } from './components/BlocklyWorkspace';
import { generateCode } from './generators';
import { executeCode, type ExecutionResult } from './engine/executor';
import { LANGUAGE_LIST, LANGUAGES, type LanguageId } from './types/language';

export function App() {
  const [language, setLanguage] = useState<LanguageId>('python');
  const [code, setCode] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);

  const currentLang = LANGUAGES[language];

  const handleWorkspaceReady = useCallback((ws: Blockly.WorkspaceSvg) => {
    workspaceRef.current = ws;
  }, []);

  const handleWorkspaceChange = useCallback(
    (ws: Blockly.WorkspaceSvg) => {
      const generated = generateCode(ws, language);
      setCode(generated);
    },
    [language]
  );

  const handleLanguageChange = (nextLang: LanguageId) => {
    setLanguage(nextLang);
    if (workspaceRef.current) {
      const generated = generateCode(workspaceRef.current, nextLang);
      setCode(generated);
      if (nextLang === 'html') {
        setResult({
          logs: ['HTML / CSS プレビューを更新しました'],
          htmlPreview: generated,
          durationMs: 0,
        });
      } else {
        setResult(null);
      }
    }
  };

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const res = await executeCode(language, code, workspaceRef.current);
      setResult(res);
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleClear = () => {
    if (workspaceRef.current) {
      workspaceRef.current.clear();
      setResult(null);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* Scratch 3.0 Style Top Navigation Bar */}
      <header className="flex items-center justify-between px-4 py-2 bg-[#4C97FF] text-white shrink-0 gap-3 flex-wrap shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white">kodoron.com</span>
              <span className="hidden sm:inline-block ml-2 text-xs text-white/85 font-medium">
                Scratch × マルチ言語プログラミング
              </span>
            </div>
          </div>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1 bg-black/15 p-1 rounded-xl overflow-x-auto">
          {LANGUAGE_LIST.map((lang) => {
            const active = lang.id === language;
            return (
              <button
                key={lang.id}
                onClick={() => handleLanguageChange(lang.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#4C97FF] shadow-sm'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                <span
                  className="inline-block w-2 h-2 rounded-full mr-1.5"
                  style={{ backgroundColor: lang.color }}
                />
                {lang.name}
              </button>
            );
          })}
        </div>

        {/* Action Buttons (Scratch Green Flag) */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleClear}
            title="ブロックをすべて消去"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">クリア</span>
          </button>

          <button
            onClick={handleRun}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-extrabold bg-[#4CBF56] hover:bg-[#42ad4b] disabled:opacity-60 text-white transition-all shadow-sm cursor-pointer"
          >
            {isRunning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isRunning ? '実行中...' : currentLang.runLabel}</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left: Blockly Scratch-style Editor */}
        <section className="flex-1 lg:w-[58%] h-full relative bg-[#f9f9f9] border-b lg:border-b-0 lg:border-r border-slate-800 min-h-[320px]">
          <BlocklyWorkspace
            onWorkspaceReady={handleWorkspaceReady}
            onChange={handleWorkspaceChange}
          />
        </section>

        {/* Right: Code + Output / Preview */}
        <section className="lg:w-[42%] h-full flex flex-col min-h-0 bg-slate-950">
          {/* Generated Code Panel */}
          <div className="flex-1 flex flex-col min-h-0 border-b border-slate-800">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900/80 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-semibold text-slate-200">
                  生成されたコード ({currentLang.name})
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full border font-mono ${currentLang.badgeBg}`}
                >
                  .{currentLang.extension}
                </span>
              </div>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">コピー済み</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>コピー</span>
                  </>
                )}
              </button>
            </div>
            <pre className="flex-1 p-4 overflow-auto text-xs sm:text-sm font-mono text-slate-200 leading-relaxed select-text bg-slate-950">
              <code>{code}</code>
            </pre>
          </div>

          {/* Output Console / HTML Preview Panel */}
          <div className="h-[44%] flex flex-col min-h-[180px] bg-slate-950">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900/80 border-b border-slate-800">
              <div className="flex items-center gap-2">
                {language === 'html' ? (
                  <Globe className="w-4 h-4 text-orange-400" />
                ) : (
                  <Terminal className="w-4 h-4 text-emerald-400" />
                )}
                <span className="text-xs font-semibold text-slate-200">
                  {language === 'html' ? 'リアルタイム Web プレビュー' : '実行結果コンソール'}
                </span>
              </div>
              {result && (
                <span className="text-[11px] text-slate-400 font-mono">
                  {result.durationMs} ms
                </span>
              )}
            </div>

            {language === 'html' ? (
              <iframe
                title="kodoron-html-preview"
                srcDoc={result?.htmlPreview ?? code}
                sandbox="allow-scripts"
                className="flex-1 w-full bg-white border-0"
              />
            ) : (
              <div className="flex-1 p-4 overflow-auto font-mono text-xs sm:text-sm select-text">
                {!result ? (
                  <p className="text-slate-500">
                    右上の「{currentLang.runLabel}」ボタンを押すと、ここに実行結果が表示されます。
                  </p>
                ) : (
                  <div className="space-y-1">
                    {result.logs.map((line, i) => (
                      <div key={i} className="text-emerald-300 whitespace-pre-wrap">
                        <span className="text-slate-600 mr-2">&gt;</span>
                        {line}
                      </div>
                    ))}
                    {result.error && (
                      <div className="text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-md p-2 mt-2 whitespace-pre-wrap">
                        エラー: {result.error}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
