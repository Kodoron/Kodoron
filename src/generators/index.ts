import * as Blockly from 'blockly';
import { pythonGenerator, Order as PyOrder } from 'blockly/python';
import { javascriptGenerator, Order as JsOrder } from 'blockly/javascript';
import type { LanguageId } from '../types/language';

let generatorsInitialized = false;

function initGenerators(): void {
  if (generatorsInitialized) return;
  generatorsInitialized = true;

  // Python handlers for custom web blocks
  pythonGenerator.forBlock['web_heading'] = (block, generator) => {
    const text = generator.valueToCode(block, 'TEXT', PyOrder.NONE) || '""';
    return `print("=== " + str(${text}) + " ===")\n`;
  };
  pythonGenerator.forBlock['web_paragraph'] = (block, generator) => {
    const text = generator.valueToCode(block, 'TEXT', PyOrder.NONE) || '""';
    return `print(${text})\n`;
  };
  pythonGenerator.forBlock['web_button'] = (block, generator) => {
    const text = generator.valueToCode(block, 'TEXT', PyOrder.NONE) || '""';
    return `print("[Button: " + str(${text}) + "]")\n`;
  };
  pythonGenerator.forBlock['web_box'] = (block, generator) => {
    return generator.statementToCode(block, 'CONTENT') || '';
  };

  // JavaScript handlers for custom web blocks
  javascriptGenerator.forBlock['web_heading'] = (block, generator) => {
    const text = generator.valueToCode(block, 'TEXT', JsOrder.NONE) || '""';
    return `console.log("=== " + ${text} + " ===");\n`;
  };
  javascriptGenerator.forBlock['web_paragraph'] = (block, generator) => {
    const text = generator.valueToCode(block, 'TEXT', JsOrder.NONE) || '""';
    return `console.log(${text});\n`;
  };
  javascriptGenerator.forBlock['web_button'] = (block, generator) => {
    const text = generator.valueToCode(block, 'TEXT', JsOrder.NONE) || '""';
    return `console.log("[Button: " + ${text} + "]");\n`;
  };
  javascriptGenerator.forBlock['web_box'] = (block, generator) => {
    return generator.statementToCode(block, 'CONTENT') || '';
  };
}

// TypeScript generator: wraps JS generator with explicit TypeScript annotations
function generateTypeScript(workspace: Blockly.Workspace): string {
  const jsCode = javascriptGenerator.workspaceToCode(workspace);
  if (!jsCode.trim()) return '// ブロックを配置するとTypeScriptコードが生成されます\n';

  // Replace `var x;` declarations with `let x: any;`
  return jsCode
    .replace(/^var\s+([a-zA-Z0-9_,\s]+);/gm, (_match, vars: string) => {
      const typed = vars
        .split(',')
        .map((v) => `${v.trim()}: any`)
        .join(', ');
      return `let ${typed.replace(/,\s*/g, '; let ')};`;
    });
}

// C++ generator
const cppGenerator = new Blockly.CodeGenerator('CPP');
const CPP_PRECEDENCE = {
  ATOMIC: 0,
  MULTIPLICATIVE: 5,
  ADDITIVE: 6,
  RELATIONAL: 8,
  EQUALITY: 9,
  LOGICAL_AND: 13,
  LOGICAL_OR: 14,
  NONE: 99,
};

cppGenerator.scrub_ = function (block, code, thisOnly) {
  const nextBlock = block.nextConnection && block.nextConnection.targetBlock();
  if (nextBlock && !thisOnly) {
    return code + cppGenerator.blockToCode(nextBlock);
  }
  return code;
};

cppGenerator.forBlock['text_print'] = (block, generator) => {
  const text = generator.valueToCode(block, 'TEXT', CPP_PRECEDENCE.NONE) || '""';
  return `  std::cout << ${text} << std::endl;\n`;
};

cppGenerator.forBlock['text'] = (block) => {
  const val = (block.getFieldValue('TEXT') || '').replace(/"/g, '\\"');
  return [`"${val}"`, CPP_PRECEDENCE.ATOMIC];
};

cppGenerator.forBlock['text_join'] = (block, generator) => {
  const items: string[] = [];
  const itemCount = (block as unknown as { itemCount_: number }).itemCount_ || 2;
  for (let i = 0; i < itemCount; i++) {
    const code = generator.valueToCode(block, `ADD${i}`, CPP_PRECEDENCE.NONE) || '""';
    items.push(`std::string(${code})`);
  }
  return [items.join(' + '), CPP_PRECEDENCE.ADDITIVE];
};

cppGenerator.forBlock['math_number'] = (block) => {
  const num = Number(block.getFieldValue('NUM') || 0);
  return [String(num), CPP_PRECEDENCE.ATOMIC];
};

cppGenerator.forBlock['math_arithmetic'] = (block, generator) => {
  const ops: Record<string, [string, number]> = {
    ADD: ['+', CPP_PRECEDENCE.ADDITIVE],
    MINUS: ['-', CPP_PRECEDENCE.ADDITIVE],
    MULTIPLY: ['*', CPP_PRECEDENCE.MULTIPLICATIVE],
    DIVIDE: ['/', CPP_PRECEDENCE.MULTIPLICATIVE],
    POWER: ['*', CPP_PRECEDENCE.MULTIPLICATIVE],
  };
  const op = block.getFieldValue('OP') || 'ADD';
  const [symbol, prec] = ops[op] || ['+', CPP_PRECEDENCE.ADDITIVE];
  const a = generator.valueToCode(block, 'A', prec) || '0';
  const b = generator.valueToCode(block, 'B', prec) || '0';
  return [`(${a} ${symbol} ${b})`, prec];
};

cppGenerator.forBlock['logic_boolean'] = (block) => {
  return [block.getFieldValue('BOOL') === 'TRUE' ? 'true' : 'false', CPP_PRECEDENCE.ATOMIC];
};

cppGenerator.forBlock['logic_compare'] = (block, generator) => {
  const ops: Record<string, string> = {
    EQ: '==',
    NEQ: '!=',
    LT: '<',
    LTE: '<=',
    GT: '>',
    GTE: '>=',
  };
  const op = ops[block.getFieldValue('OP')] || '==';
  const a = generator.valueToCode(block, 'A', CPP_PRECEDENCE.RELATIONAL) || '0';
  const b = generator.valueToCode(block, 'B', CPP_PRECEDENCE.RELATIONAL) || '0';
  return [`(${a} ${op} ${b})`, CPP_PRECEDENCE.RELATIONAL];
};

cppGenerator.forBlock['controls_if'] = (block, generator) => {
  let code = '';
  let n = 0;
  do {
    const cond = generator.valueToCode(block, `IF${n}`, CPP_PRECEDENCE.NONE) || 'false';
    const branch = generator.statementToCode(block, `DO${n}`);
    code += `${n === 0 ? '  if' : ' else if'} (${cond}) {\n${branch}  }`;
    n++;
  } while (block.getInput(`IF${n}`));
  if (block.getInput('ELSE')) {
    const elseBranch = generator.statementToCode(block, 'ELSE');
    code += ` else {\n${elseBranch}  }`;
  }
  return code + '\n';
};

cppGenerator.forBlock['controls_repeat_ext'] = (block, generator) => {
  const times = generator.valueToCode(block, 'TIMES', CPP_PRECEDENCE.NONE) || '0';
  const branch = generator.statementToCode(block, 'DO');
  return `  for (int i = 0; i < ${times}; i++) {\n${branch}  }\n`;
};

cppGenerator.forBlock['controls_whileUntil'] = (block, generator) => {
  const until = block.getFieldValue('MODE') === 'UNTIL';
  const cond = generator.valueToCode(block, 'BOOL', CPP_PRECEDENCE.NONE) || 'false';
  const branch = generator.statementToCode(block, 'DO');
  return `  while (${until ? `!(${cond})` : cond}) {\n${branch}  }\n`;
};

cppGenerator.forBlock['variables_get'] = (block) => {
  const name = block.getField('VAR')?.getText() || 'x';
  return [name.replace(/[^a-zA-Z0-9_]/g, '_'), CPP_PRECEDENCE.ATOMIC];
};

cppGenerator.forBlock['variables_set'] = (block, generator) => {
  const name = (block.getField('VAR')?.getText() || 'x').replace(/[^a-zA-Z0-9_]/g, '_');
  const val = generator.valueToCode(block, 'VALUE', CPP_PRECEDENCE.NONE) || '0';
  return `  auto ${name} = ${val};\n`;
};

cppGenerator.forBlock['web_heading'] = (block, generator) => {
  const text = generator.valueToCode(block, 'TEXT', CPP_PRECEDENCE.NONE) || '""';
  return `  std::cout << "=== " << ${text} << " ===" << std::endl;\n`;
};

cppGenerator.forBlock['web_paragraph'] = (block, generator) => {
  const text = generator.valueToCode(block, 'TEXT', CPP_PRECEDENCE.NONE) || '""';
  return `  std::cout << ${text} << std::endl;\n`;
};

cppGenerator.forBlock['web_button'] = (block, generator) => {
  const text = generator.valueToCode(block, 'TEXT', CPP_PRECEDENCE.NONE) || '""';
  return `  std::cout << "[Button: " << ${text} << "]" << std::endl;\n`;
};

cppGenerator.forBlock['web_box'] = (block, generator) => {
  return generator.statementToCode(block, 'CONTENT') || '';
};

function generateCpp(workspace: Blockly.Workspace): string {
  const body = cppGenerator.workspaceToCode(workspace);
  if (!body.trim()) {
    return `// ブロックを配置するとC++コードが生成されます\n#include <iostream>\n\nint main() {\n  return 0;\n}\n`;
  }
  return `#include <iostream>\n#include <string>\n\nint main() {\n${body}  return 0;\n}\n`;
}

// HTML / CSS generator
const htmlGenerator = new Blockly.CodeGenerator('HTML');
htmlGenerator.scrub_ = function (block, code, thisOnly) {
  const nextBlock = block.nextConnection && block.nextConnection.targetBlock();
  if (nextBlock && !thisOnly) {
    return code + htmlGenerator.blockToCode(nextBlock);
  }
  return code;
};

htmlGenerator.forBlock['text'] = (block) => {
  return [block.getFieldValue('TEXT') || '', 0];
};

htmlGenerator.forBlock['math_number'] = (block) => {
  return [String(block.getFieldValue('NUM') || 0), 0];
};

htmlGenerator.forBlock['text_print'] = (block, generator) => {
  const text = generator.valueToCode(block, 'TEXT', 0) || '';
  return `    <p class="output-line">${text}</p>\n`;
};

htmlGenerator.forBlock['web_heading'] = (block, generator) => {
  const text = generator.valueToCode(block, 'TEXT', 0) || '見出し';
  return `    <h1>${text}</h1>\n`;
};

htmlGenerator.forBlock['web_paragraph'] = (block, generator) => {
  const text = generator.valueToCode(block, 'TEXT', 0) || '';
  return `    <p>${text}</p>\n`;
};

htmlGenerator.forBlock['web_button'] = (block, generator) => {
  const text = generator.valueToCode(block, 'TEXT', 0) || 'ボタン';
  const color = block.getFieldValue('COLOR') || '#4C97FF';
  return `    <button style="background:${color};color:#fff;border:none;padding:10px 20px;border-radius:8px;font-weight:bold;cursor:pointer;">${text}</button>\n`;
};

htmlGenerator.forBlock['web_box'] = (block, generator) => {
  const bg = block.getFieldValue('BG') || '#f1f5f9';
  const content = generator.statementToCode(block, 'CONTENT') || '';
  return `    <div class="card" style="background:${bg};padding:20px;border-radius:12px;margin:12px 0;">\n${content}    </div>\n`;
};

htmlGenerator.forBlock['controls_repeat_ext'] = (block, generator) => {
  const times = Number(generator.valueToCode(block, 'TIMES', 0) || 1);
  const branch = generator.statementToCode(block, 'DO');
  let out = '';
  for (let i = 0; i < Math.min(times, 20); i++) {
    out += branch;
  }
  return out;
};

function generateHtml(workspace: Blockly.Workspace): string {
  const body = htmlGenerator.workspaceToCode(workspace);
  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: system-ui, sans-serif; padding: 24px; color: #0f172a; background: #ffffff; line-height: 1.6; }
    h1 { font-size: 1.75rem; margin: 0 0 12px; color: #1e293b; }
    p { margin: 0 0 10px; }
    .output-line { background: #f8fafc; border-left: 3px solid #3b82f6; padding: 8px 12px; border-radius: 4px; }
  </style>
</head>
<body>
${body || '    <p style="color:#64748b;">ブロックを配置するとここにWebページが表示されます。</p>\n'}</body>
</html>`;
}

export function generateCode(workspace: Blockly.Workspace, language: LanguageId): string {
  initGenerators();
  switch (language) {
    case 'python':
      return pythonGenerator.workspaceToCode(workspace) || '# ブロックを配置するとPythonコードが生成されます\n';
    case 'javascript':
      return javascriptGenerator.workspaceToCode(workspace) || '// ブロックを配置するとJavaScriptコードが生成されます\n';
    case 'typescript':
      return generateTypeScript(workspace);
    case 'html':
      return generateHtml(workspace);
    case 'cpp':
      return generateCpp(workspace);
  }
}
