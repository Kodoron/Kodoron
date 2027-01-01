<p>
  <img src="docs/kodoron.svg" alt="KODORON (kodoron.com)" height="52" />
</p>

Scratchのブロックを置くと、Python / JavaScript / TypeScript / HTML・CSS / C・C++ のコードに自動変換される、マルチ言語プログラミング学習エディタです。

ブロックで作ったプログラムを本物のコードとして読んで、編集して、その場で実行できます。「ブロックからテキストコードへ」の橋渡しを目的にしています。

## 目次

- [使い方](#使い方)
- [対応表](#対応表)
- [構成](#構成)
- [開発](#開発)
- [ドキュメント](#ドキュメント)
- [ライセンスと商標について](#ライセンスと商標について)
- [リリース](#リリース)

<!-- TODO: 実際の画面のスクリーンショットを撮って、docs/screenshot.png に置き、ここに画像として貼ってください -->
> スクリーンショットは準備中です。

## 使い方

1. 左側のブロックパレットからブロックをワークスペースに置きます（まずは右側パネルの「サンプル」ボタンで、サンプルブロック列をワンクリックで読み込めます。もう一度押すと、条件分岐のサンプル2に切り替わります）。
2. 右側のコード変換パネルに、選んだ言語のコードがリアルタイムで表示されます。言語は Python / JavaScript / TypeScript / HTML・CSS / C・C++ から切り替えられます。
3. ▶（実行）ボタンでその場で実行できます。PythonはPyodide、JavaScript/TypeScriptはブラウザ内（Web Worker）で実行されるので、「ずっと」ループでも停止ボタンで止められます。HTMLはプレビュー表示、C・C++は簡易シミュレーター表示です（本物のコンパイルは「保存」で `main.cpp` をダウンロードして手元で行ってください）。
4. 生成コードはパネル内で直接編集できます。編集するとブロックからの自動同期は止まり、言語を切り替えると再同期します。
5. 「コピー」でコードをコピー、「保存」でファイル（`main.py` / `index.js` / `app.ts` / `index.html` / `main.cpp`）としてダウンロードできます。「対応ブロック」ボタンで変換できるブロックの一覧が見られます。

詳しい使い方は [docs/USAGE.md](docs/USAGE.md) を見てください。

### 変換の例

Scratchで「定義ブロック：あいさつ（名前）（大きい）」を作って呼び出すと、Pythonではこうなります。

```python
# 定義ブロック: あいさつ … …
async def my_block_1(arg_1, arg_2=False):
  global __answer, メッセージ
  Cat.say("やあ " + str(arg_1))
  if arg_2:
    Cat.say("大きい！")
  メッセージ = arg_1

await my_block_1(あいさつ先, (num(3) > num(2)))
```

定義ブロックは引数（文字列・数値／真偽値）つきで関数化されます（JavaScript/TypeScriptは `async function`、C・C++は `void` 関数）。C・C++では変数は数値と文字列の両方を保持できる `Value` 型で生成されるので、文字列を入れた変数もそのままコンパイルできます。

音声合成・翻訳ブロックも変換できます。例えば「声を tenor にする」「言語を en にする」「Hello! としゃべる」「（こんにちは を en に翻訳したもの）と言う」はPythonでこうなります。

```python
set_voice("tenor")
set_speech_language("en")
# 音声合成: テキストを声に出して読み上げます
speak("Hello!")
Cat.say(translate_text(str("こんにちは"), "en"))
```

JavaScript/TypeScriptでは `await speak("Hello!")` となり、ブラウザの読み上げ（Web Speech API）で実際にしゃべります。翻訳は簡易版で、生成コードでは元のテキストをそのまま返します（本物の翻訳はAPIなどにつないでください）。

スプライトが複数あるときは、全スプライトとステージのスクリプトが変換されます。同名の変数・リストはスプライト名で区別されます。座標・向き・大きさ・表示・音量・ペンの状態はスプライトごとの `Sprite` オブジェクト（`Cat`、`Dog` など）が持つので、互いに混ざりません。初期位置・向き・大きさ・表示は現在のスプライトの状態から引き継がれます。クローンは元のスプライトの状態をコピーした別オブジェクト（`clone_sprite`）として動きます。

```python
Cat = Sprite("Cat", x=0, y=0, direction=90, size=100, visible=True)
Dog = Sprite("Dog", x=-50, y=0, direction=90, size=80, visible=True)
Cat_score = 10
Dog_score = 99

# Cat: 緑の旗が押されたとき
async def script_1():
  Cat.move_steps(num(10))
  Cat.say(Cat.x)
```

イベントはスクリプトごとに関数になります。緑の旗のスクリプトは複数あっても並行して実行されます（Pythonは `asyncio.gather`、JavaScript/TypeScriptは `Promise.all`。C・C++版は順番に実行）。キーが押されたとき・メッセージを受け取ったとき・スプライトが押されたときのスクリプトはハンドラーとして登録されます（JavaScript/TypeScriptではブラウザのキー入力にも反応します）。「メッセージを送って待つ」は受け取った側の処理が終わるまで待ち、「メッセージを送る」は待たずに次へ進みます。

## 対応表

### 言語と実行

| 言語 | パネル内での実行 | 保存ファイル |
| --- | --- | --- |
| Python | Pyodide（Web Worker内）で実行 | `main.py` |
| JavaScript | ブラウザ内（Web Worker内）で実行 | `index.js` |
| TypeScript | ブラウザ内（Web Worker内）で実行 | `app.ts` |
| HTML・CSS | プレビュー表示 | `index.html` |
| C・C++ | 簡易シミュレーター表示（コンパイルは手元で） | `main.cpp` |

### ブロックカテゴリ

| カテゴリ | 対応 |
| --- | --- |
| イベント／動き／見た目／音 | 対応 |
| 制御（もし〜なら・でなければ・〜まで繰り返す等） | 対応（条件式も実ブロックから生成） |
| 調べる／演算／変数・リスト | 対応 |
| 定義ブロック | 対応（引数つきで関数化） |
| ペン／音楽／クローン | 対応 |
| 音声合成 | 対応（JavaScript/TypeScriptはWeb Speech APIで読み上げ） |
| 翻訳 | 簡易版（生成コードでは元のテキストをそのまま返す） |
| ビデオモーション／外部機器（micro:bit等） | 簡易版（表示のみ、値は0／false） |
| その他の未対応ブロック | 警告表示＋コード内にコメント出力（実行されない） |

## 構成

このリポジトリには2つの実装が入っています。

| ディレクトリ | 内容 |
| --- | --- |
| `scratch-gui/` | 本体。Scratch GUI (scratchfoundation/scratch-gui) をフォークし、右側にコード変換パネル (`src/components/kodoron-panel/`) を追加したもの |
| ルート (`src/`) | Blocklyベースの試作版（初期プロトタイプ）。React + TypeScript + Vite。本体の開発は `scratch-gui/` 側で行われており、ルート版は変換アイデアの検証用として残しています。新機能は本体側に追加されます |

### scratch-gui側の主な変更点

- コード変換パネル: Scratchブロック → Python / JavaScript / TypeScript / HTML・CSS / C・C++ へリアルタイム変換
  - イベント／動き／見た目／音／制御（もし〜なら・でなければ・〜まで繰り返す等）／調べる／演算／変数・リスト／定義ブロック（引数つき関数化）の主要ブロックに対応。条件式も実ブロックから生成
  - 拡張機能のペン（全部消す・スタンプ・下ろす／上げる・色・太さ）と音楽（ドラム・休符・音符・楽器・テンポ）にも対応。クローンは「クローンされたとき」を関数化し、作成で実行・削除でその処理が終わる形に変換
  - 音声合成（しゃべる・声／言語を決める。JavaScript/TypeScriptはWeb Speech APIで読み上げ）と翻訳（簡易版）にも対応
  - ビデオモーション（動き／向き・表示切替・透明度・動きが大きくなったとき）と外部機器（micro:bit／EV3／BOOST／WeDo 2.0／Go Direct／Makey Makey）にも簡易対応。生成コードはカメラや実機につながっていないため、表示だけして値は0／falseを返します（本物につなぐ場所が分かるようにヘルパー関数化）
  - 実行エラー時は、名前のスペル・インデント・かっこの閉じ忘れなど、よくある原因へのヒントを出力欄に表示
  - 複数スプライト対応: 全スプライトとステージを変換。同名の変数・リストはスプライト名で区別し、座標・向き・大きさ・表示・音量・ペンの状態はスプライトごとの `Sprite` オブジェクトで分離（クローンは状態をコピーした別オブジェクト）
  - イベントの並行実行: スクリプトごとに関数化し、緑の旗のスクリプトは並行実行（Python: `asyncio.gather`、JS/TS: `Promise.all`、C・C++は順番に実行）。キー／メッセージ／クリックはハンドラー登録方式で、「送って待つ」と「送る」の待ち方も区別
  - コードパネルに行番号表示。言語を切り替えてもスクロール位置を保持。手で編集すると「手編集中」バッジが付き、Tabキーでインデントできます
  - HTML / CSS出力は `<head>`＋`<style>` 付きの完全なHTML文書として生成され、「言う」は吹き出し、「考える」は点線の丸、イベントは黄色い見出し、制御ブロックはオレンジの枠、定義ブロックはピンクの枠で表示されます。大きさ・表示／隠す・コスチューム／背景も見た目に反映されます
  - 「説明ON/OFF」で生成コードへの学習用コメントの有無を切り替え可能。変換できないブロックがある場合はパネル上部に警告を表示
  - 「サンプル」ボタンでサンプルブロック列をワークスペースに追加
  - PythonはPyodide、JavaScript/TypeScriptはブラウザ内で実行（いずれもWeb Worker内なので「ずっと」ループでも停止ボタンで止められる）、HTMLはプレビュー表示
  - 生成コードはパネル内で直接編集可能（編集するとブロックからの自動同期は止まり、言語を切り替えると再同期）
  - 生成コードのコピー／ファイル保存（main.py / index.js / app.ts / index.html / main.cpp）、変換対応ブロック一覧の表示
- メニューバーにKODORONロゴと言語セレクタを追加
- ブロックパレット先頭に「KODORON」カテゴリ（サンプルブロック）を追加
- タイトルを「KODORON — Scratchベース マルチ言語プログラミング」に変更

## 開発

### scratch-gui（本体）

```sh
cd scratch-gui
npm install
npm start        # 開発サーバー
npm run build    # 本番ビルド (build/ に出力)
```

### ルートの試作版（初期プロトタイプ）

本体（`scratch-gui/`）とは別に、Blocklyで変換アイデアを検証した初期試作です。ビルドとlintは通りますが、変換対応ブロックは本体より少なく、新機能は追加されません。まず本体を試してください。

```sh
npm install
npm run dev      # 開発サーバー
npm run build    # 型チェック + 本番ビルド (dist/ に出力)
npm run lint
```

## ドキュメント

- [docs/USAGE.md](docs/USAGE.md) — 詳しい使い方
- [CHANGELOG.md](CHANGELOG.md) — 変更履歴
- [CONTRIBUTING.md](CONTRIBUTING.md) — 開発手順と、変換対応ブロックの追加方法
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — 行動規範
- [SECURITY.md](SECURITY.md) — 脆弱性の報告方法
- [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) — リリース前チェックリスト

## ライセンスと商標について

- `scratch-gui/` は [scratchfoundation/scratch-gui](https://github.com/scratchfoundation/scratch-gui) のフォークで、**AGPL-3.0-only** ライセンスです（`scratch-gui/LICENSE` 参照）。改変部分も同ライセンスに従います。
- ScratchはScratch Foundationの商標です。KODORONはScratch Foundationとは関係のない非公式プロジェクトです。
- ルートの試作版コードのライセンスは未定です。
- KODORONで生成したコード（変換パネルの出力）には、その旨と「生成したコードはあなたの作品として自由に使えます。KODORON本体はAGPL-3.0です」というクレジットが先頭に入ります。生成コード自体は自由に使えます。

## リリース

2027-01-01 00:00 (JST) にGitHubリポジトリとして公開予定。

リリース前の確認項目は [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) にまとめています。変更履歴は [CHANGELOG.md](CHANGELOG.md) を見てください。

## ドキュメント & Special Thanks
- [拡張機能テンプレート (EXTENSION_TEMPLATE.md)](docs/EXTENSION_TEMPLATE.md)
- [Special Thanks & Credits (SPECIAL_THANKS.md)](docs/SPECIAL_THANKS.md)
