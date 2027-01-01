# KODORON 拡張機能テンプレート (Extension Template)

`kodoron.com` に新しい拡張機能（ライブラリ・機能パック）を追加するためのテンプレートです。

## 1. 拡張機能メタデータ (`scratch-gui/src/lib/libraries/extensions/index.jsx`)

```jsx
import React from 'react';
import {FormattedMessage} from 'react-intl';

const myExtensionIcon = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80">' +
    '<rect width="120" height="80" rx="12" fill="#4C97FF"/>' +
    '<text x="60" y="46" font-family="Arial,sans-serif" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">MyExt</text>' +
    '</svg>'
);

export default [
    {
        name: (
            <FormattedMessage
                defaultMessage="My Extension"
                description="Name for the extension"
                id="gui.extension.myext.name"
            />
        ),
        extensionId: 'myext',
        iconURL: myExtensionIcon,
        description: (
            <FormattedMessage
                defaultMessage="拡張機能の説明をここに記載します。"
                description="Description for the extension"
                id="gui.extension.myext.description"
            />
        ),
        featured: true
    }
];
```

## 2. コード変換の追加 (`scratch-gui/src/components/kodoron-panel/kodoron-panel.jsx`)

`compileScratchBlocks` 内のブロック変換処理に、拡張機能ブロックの `opcode` を追加します。

```js
if (b.opcode === 'myext_hello') {
    if (langId === 'python') lines.push(`${pad}print("Hello from MyExt")`);
    else if (langId === 'html') lines.push(`${pad}<p>Hello from MyExt</p>`);
    else lines.push(`${pad}console.log("Hello from MyExt");`);
}
```

## 3. 拡張機能の説明（Description）の書き方
- **1〜2文（30〜60文字程度）** で「この拡張機能で何ができるか」を簡潔に記載します。
- 例：`Discord Bot を Scratch ブロックで作成できます。`

## 4. サムネイル・アイコン仕様
- **推奨形式**: SVG（または PNG）
- **推奨比率 / サイズ**: `120×80`（または `600×372`、比率 `3:2` 付近）
- **ルール**:
  - 公式ロゴを使用する場合は、**改変・色変更を行わず**、各団体のブランドガイドラインに従ってください。
  - オリジナルのアイコンを作成する場合は、SVG 形式で角丸（`rx="12"`）や視認性の高い配色にしてください。

## 5. 制作者情報（Author / Collaborator）
拡張機能一覧やドキュメントに制作者を表示する場合は、以下のように `collaborator` や `author` 情報を記載します。

```jsx
{
    name: 'My Extension',
    extensionId: 'myext',
    iconURL: myExtensionIcon,
    collaborator: 'Your Name / Organization',
    description: '拡張機能の説明',
    featured: true
}
```

- **制作者名**: 個人名・ハンドルネーム・組織名（例：`Kodoron`）
- **連絡先 / リンク**: GitHub プロフィールや公式サイト URL（任意）

## 6. 署名・整合性チェック（Signature / SHA-256）
外部拡張機能を安全に配布・検証するため、必要に応じて以下の署名・ハッシュ情報を付与します。

- **SHA-256 ハッシュ**: 拡張機能ファイルの改ざん検知用
  ```powershell
  Get-FileHash my-extension.js -Algorithm SHA256
  ```
- **レビュー・承認**: 公式リポジトリへの Pull Request 経由でマージされたもののみを公式拡張機能として配布する運用を推奨します。
