export type LanguageId = 'python' | 'javascript' | 'typescript' | 'html' | 'cpp';

export interface LanguageConfig {
  id: LanguageId;
  name: string;
  shortName: string;
  extension: string;
  color: string;
  badgeBg: string;
  description: string;
  runLabel: string;
}

export const LANGUAGES: Record<LanguageId, LanguageConfig> = {
  python: {
    id: 'python',
    name: 'Python',
    shortName: 'PY',
    extension: 'py',
    color: '#3776AB',
    badgeBg: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    description: 'AI・データ分析・初心者にも人気の言語（Pyodideでブラウザ実行）',
    runLabel: 'Pythonを実行',
  },
  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    shortName: 'JS',
    extension: 'js',
    color: '#F7DF1E',
    badgeBg: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30',
    description: 'Webサイトやアプリを動かす定番言語（ブラウザ即時実行）',
    runLabel: 'JSを実行',
  },
  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    shortName: 'TS',
    extension: 'ts',
    color: '#3178C6',
    badgeBg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    description: '型安全なモダンWeb開発言語（ブラウザ即時実行）',
    runLabel: 'TSを実行',
  },
  html: {
    id: 'html',
    name: 'HTML / CSS',
    shortName: 'HTML',
    extension: 'html',
    color: '#E34F26',
    badgeBg: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    description: 'Webページの見た目を作る言語（リアルタイムプレビュー）',
    runLabel: 'プレビュー更新',
  },
  cpp: {
    id: 'cpp',
    name: 'C / C++',
    shortName: 'C++',
    extension: 'cpp',
    color: '#00599C',
    badgeBg: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    description: '高速なシステム・ゲーム開発言語（シミュレーター実行）',
    runLabel: 'C++を実行',
  },
};

export const LANGUAGE_LIST: LanguageConfig[] = Object.values(LANGUAGES);
