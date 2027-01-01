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

## 3. アイコン・商標ルール
- 公式ロゴを使用する場合は、**改変・色変更を行わず**、各団体のブランドガイドラインに従ってください。
- オリジナルのアイコンを作成する場合は、SVG 形式（`viewBox="0 0 120 80"` 推奨）で作成してください。
