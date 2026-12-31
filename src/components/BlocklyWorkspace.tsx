import { useEffect, useRef } from 'react';
import * as Blockly from 'blockly';
import { registerCustomBlocks, TOOLBOX_CONFIG } from '../blocks/toolbox';

interface BlocklyWorkspaceProps {
  onWorkspaceReady: (workspace: Blockly.WorkspaceSvg) => void;
  onChange: (workspace: Blockly.WorkspaceSvg) => void;
}

const STARTER_STATE = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'controls_repeat_ext',
        x: 40,
        y: 40,
        inputs: {
          TIMES: {
            shadow: {
              type: 'math_number',
              fields: { NUM: 3 },
            },
          },
          DO: {
            block: {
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
          },
        },
      },
    ],
  },
};

export function BlocklyWorkspace({ onWorkspaceReady, onChange }: BlocklyWorkspaceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    registerCustomBlocks();

    const workspace = Blockly.inject(containerRef.current, {
      toolbox: TOOLBOX_CONFIG,
      renderer: 'zelos',
      sounds: false,
      grid: {
        spacing: 24,
        length: 2,
        colour: '#cbd5e1',
        snap: true,
      },
      zoom: {
        controls: true,
        wheel: true,
        startScale: 0.95,
        maxScale: 2,
        minScale: 0.4,
        scaleSpeed: 1.1,
      },
      trashcan: true,
      move: {
        scrollbars: true,
        drag: true,
        wheel: true,
      },
    });

    workspaceRef.current = workspace;
    Blockly.serialization.workspaces.load(STARTER_STATE, workspace);

    onWorkspaceReady(workspace);
    onChange(workspace);

    const listener = (event: Blockly.Events.Abstract) => {
      if (event.isUiEvent) return;
      onChange(workspace);
    };

    workspace.addChangeListener(listener);

    const handleResize = () => {
      Blockly.svgResize(workspace);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      workspace.removeChangeListener(listener);
      workspace.dispose();
      workspaceRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
