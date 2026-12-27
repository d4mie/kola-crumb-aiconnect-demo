import { builtInMessages, type PickerMessages } from '@tensorpass/aiconnect-react';

export const shopPickerMessages: PickerMessages = {
  ...builtInMessages.en,
  installTitle: 'Use your ChatGPT or Gemini plan here',
  installText: (browser) =>
    `Add AI Wallet to ${browser ?? 'your browser'} and this site answers with the AI plan you already pay for: ChatGPT, Gemini, Grok, OpenRouter and more.`,
};
