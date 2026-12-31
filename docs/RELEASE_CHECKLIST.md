# リリース前チェックリスト（0:00前に確認）

最終点検: 2026-12-31 19:20 JST。秘密情報スキャン（APIキー・パスワード・トークン・秘密鍵パターン、`node_modules/`・`dist/` 除外）で混入なし、`.env*`・`*.pem`・`*.key`・`*.log` ファイルなし。`.gitignore` は一時リポジトリで実測し、`node_modules/`・`dist/`・`scratch-gui/build/`・`scratch-gui/dist/`・`.env`・`.env.local`・`*.pem`・`*.log` が除外され、`.env.example` は含まれることを確認済み。

含めるもの: ルートの `src/`・`public/`・`index.html`・設定ファイル（`package.json`・`package-lock.json`・`vite.config.ts`・`tsconfig*.json`・`.oxlintrc.json`）・`README.md`・`CHANGELOG.md`・`CONTRIBUTING.md`・`CODE_OF_CONDUCT.md`・`SECURITY.md`・`docs/`・`.github/`・`.gitignore`、`scratch-gui/` のソース一式（`LICENSE`・`TRADEMARK` 含む）。
含めないもの（`.gitignore` 設定済み）: `node_modules/`（ルート・scratch-gui両方）、`dist/`、`scratch-gui/build/`、`scratch-gui/dist/`、`coverage/`、`.env*`（`.env.example` を除く）、鍵ファイル、ログ。

- [ ] `scratch-gui/src/lib/make-toolbox-xml.js`（2026-12-31 19:20 JST確認時点では未修正）の `everything` 配列に `motionXML, gap,` / `soundXML, gap,` / `sensingXML, gap,` の3行が入っている（「動き」「音」「調べる」カテゴリがパレットに表示される）
- [ ] `cd scratch-gui && npm run build` が最新コードで成功する
- [ ] 入れ子gitの確認: `scratch-gui/.git` が残っていると初期コミットでサブモジュール扱いになり、KODORONの変更が入らない。公開用リポジトリに含める場合は削除してから `git add` する
- [ ] `git status` で上記「含めないもの」が含まれていない
- [x] 秘密情報（APIキー・パスワード・トークン）がコードに混入していない（2026-12-31 19:20 JSTスキャン済み）
- [ ] `scratch-gui/LICENSE`（AGPL-3.0）と `scratch-gui/TRADEMARK` が含まれている。ルート試作版のライセンスを決める（決めたらルートに `LICENSE` を追加し、このREADMEの「未定」を書き換える）
- [ ] リポジトリ名と公開／非公開を決める（scratch-gui部分はAGPL-3.0のため、公開する場合はソース公開義務と整合する）
- [ ] 実ブラウザで起動確認: ブロック配置→変換表示→実行（Python/JavaScript）→停止ボタン、複数スプライトでの座標分離、メッセージ送受信
- [ ] ステージ（スプライト表示）・スプライト一覧が無い現在の画面構成が意図通りか最終確認

- [ ] `CODE_OF_CONDUCT.md` と `SECURITY.md` の連絡先プレースホルダー（TODOコメント）を埋める
- [ ] READMEのスクリーンショット欄に実際の画面画像を入れる
