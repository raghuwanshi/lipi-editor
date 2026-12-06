import { AppPlugin, PluginContext } from '../../app/core';

interface PluginSnippetDefinition {
  trigger: string;
  replacement: string;
  description: string;
}

const TEXT_TRANSFORMER_SNIPPETS: readonly PluginSnippetDefinition[] = [
  {
    trigger: ':sig:',
    replacement: 'Best regards,\nLipi Editor',
    description: 'Signature block (Text Transformer)',
  },
  {
    trigger: ':arrow:',
    replacement: '→',
    description: 'Right arrow symbol (Text Transformer)',
  },
  {
    trigger: ':check:',
    replacement: '✔',
    description: 'Checkmark symbol (Text Transformer)',
  },
  {
    trigger: ':divider:',
    replacement: '----------------------------------------',
    description: 'Horizontal section divider (Text Transformer)',
  },
  {
    trigger: ':lipi:',
    replacement: '𑀮𑀺पि',
    description: 'Lipi script mark (Text Transformer)',
  },
];

export const TEXT_TRANSFORMER_PLUGIN: AppPlugin = {
  id: 'text-transformer',
  onInit(ctx: PluginContext): void {
    const existingTriggers = new Set(ctx.snippets.snippetRules().map((r) => r.trigger));
    for (const rule of TEXT_TRANSFORMER_SNIPPETS) {
      if (!existingTriggers.has(rule.trigger)) {
        ctx.snippets.addNewRule(rule.trigger, rule.replacement, rule.description);
      }
    }
  },
};
