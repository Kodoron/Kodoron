import * as Blockly from 'blockly';
import kodoronLogo from '../assets/kodoron-logo.png';

export const myExtension = {
  name: 'My Extension',
  extensionId: 'myext',
  iconURL: kodoronLogo,
  description: 'Hello from MyExtと表示するだけの拡張機能です。ブロックを置くだけで使えます。',
  collaborator: 'Kodoron',
  featured: true,
};

let customBlocksRegistered = false;

export function registerCustomBlocks(): void {
  if (customBlocksRegistered) return;
  customBlocksRegistered = true;

  Blockly.defineBlocksWithJsonArray([
    {
      type: 'web_heading',
      message0: '見出し (h1) %1',
      args0: [
        {
          type: 'input_value',
          name: 'TEXT',
          check: 'String',
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#E34F26',
      tooltip: 'Webページに大きな見出しを表示します',
    },
    {
      type: 'web_paragraph',
      message0: '段落 (p) %1',
      args0: [
        {
          type: 'input_value',
          name: 'TEXT',
          check: 'String',
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#E34F26',
      tooltip: 'Webページに文章を表示します',
    },
    {
      type: 'web_button',
      message0: 'ボタン %1 色 %2',
      args0: [
        {
          type: 'input_value',
          name: 'TEXT',
          check: 'String',
        },
        {
          type: 'field_colour',
          name: 'COLOR',
          colour: '#4C97FF',
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#E34F26',
      tooltip: 'クリックできるボタンを表示します',
    },
    {
      type: 'web_box',
      message0: 'カード枠 背景色 %1 %2 %3',
      args0: [
        {
          type: 'field_colour',
          name: 'BG',
          colour: '#f1f5f9',
        },
        {
          type: 'input_dummy',
        },
        {
          type: 'input_statement',
          name: 'CONTENT',
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#E34F26',
      tooltip: 'ブロックをまとめるカード枠を作ります',
    },
  ]);
}

export const TOOLBOX_CONFIG: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: '出力・表示',
      colour: '#4C97FF',
      contents: [
        {
          kind: 'block',
          type: 'text_print',
          inputs: {
            TEXT: {
              shadow: {
                type: 'text',
                fields: { TEXT: 'こんにちは、kodoron!' },
              },
            },
          },
        },
        {
          kind: 'block',
          type: 'text',
          fields: { TEXT: 'Hello World' },
        },
      ],
    },
    {
      kind: 'category',
      name: '制御',
      colour: '#FFAB19',
      contents: [
        {
          kind: 'block',
          type: 'controls_if',
        },
        {
          kind: 'block',
          type: 'controls_repeat_ext',
          inputs: {
            TIMES: {
              shadow: {
                type: 'math_number',
                fields: { NUM: 5 },
              },
            },
          },
        },
        {
          kind: 'block',
          type: 'controls_whileUntil',
        },
        {
          kind: 'block',
          type: 'controls_for',
          inputs: {
            FROM: {
              shadow: {
                type: 'math_number',
                fields: { NUM: 1 },
              },
            },
            TO: {
              shadow: {
                type: 'math_number',
                fields: { NUM: 10 },
              },
            },
            BY: {
              shadow: {
                type: 'math_number',
                fields: { NUM: 1 },
              },
            },
          },
        },
      ],
    },
    {
      kind: 'category',
      name: '演算・論理',
      colour: '#59C059',
      contents: [
        {
          kind: 'block',
          type: 'math_number',
          fields: { NUM: 10 },
        },
        {
          kind: 'block',
          type: 'math_arithmetic',
          inputs: {
            A: {
              shadow: {
                type: 'math_number',
                fields: { NUM: 1 },
              },
            },
            B: {
              shadow: {
                type: 'math_number',
                fields: { NUM: 2 },
              },
            },
          },
        },
        {
          kind: 'block',
          type: 'logic_compare',
        },
        {
          kind: 'block',
          type: 'logic_operation',
        },
        {
          kind: 'block',
          type: 'logic_boolean',
        },
        {
          kind: 'block',
          type: 'math_random_int',
          inputs: {
            FROM: {
              shadow: {
                type: 'math_number',
                fields: { NUM: 1 },
              },
            },
            TO: {
              shadow: {
                type: 'math_number',
                fields: { NUM: 100 },
              },
            },
          },
        },
      ],
    },
    {
      kind: 'category',
      name: '文字列',
      colour: '#9966FF',
      contents: [
        {
          kind: 'block',
          type: 'text',
          fields: { TEXT: 'テキスト' },
        },
        {
          kind: 'block',
          type: 'text_join',
        },
        {
          kind: 'block',
          type: 'text_length',
        },
      ],
    },
    {
      kind: 'category',
      name: '変数',
      colour: '#FF8C1A',
      custom: 'VARIABLE',
    },
    {
      kind: 'category',
      name: 'リスト',
      colour: '#FF661A',
      contents: [
        {
          kind: 'block',
          type: 'lists_create_with',
        },
        {
          kind: 'block',
          type: 'lists_length',
        },
      ],
    },
    {
      kind: 'category',
      name: 'Web / HTML',
      colour: '#E34F26',
      contents: [
        {
          kind: 'block',
          type: 'web_heading',
          inputs: {
            TEXT: {
              shadow: {
                type: 'text',
                fields: { TEXT: 'kodoron.com へようこそ！' },
              },
            },
          },
        },
        {
          kind: 'block',
          type: 'web_paragraph',
          inputs: {
            TEXT: {
              shadow: {
                type: 'text',
                fields: { TEXT: 'ブロックを組み合わせるだけでWebページが作れます。' },
              },
            },
          },
        },
        {
          kind: 'block',
          type: 'web_button',
          inputs: {
            TEXT: {
              shadow: {
                type: 'text',
                fields: { TEXT: 'クリックしてみる' },
              },
            },
          },
        },
        {
          kind: 'block',
          type: 'web_box',
        },
      ],
    },
  ],
};
