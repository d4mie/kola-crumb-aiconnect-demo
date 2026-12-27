export type PromptStatus =
  | 'checking'
  | 'noWallet'
  | 'disconnected'
  | 'connecting'
  | 'signingIn'
  | 'connected'
  | 'error';

export interface PromptState {
  status: PromptStatus;
  providerName?: string;
  model?: string;
  message?: string;
  freeLeft?: number | null;
}

export interface WalletPrompt {
  kind: PromptStatus;
  title: string;
  body: string;
  actionLabel: string | null;
  showConnect: boolean;
}

export function walletPrompt(state: PromptState): WalletPrompt {
  if (state.status === 'checking') {
    return {
      kind: 'checking',
      title: 'Looking for your AI',
      body: 'The counter is checking whether AI Wallet or a signed-in account is already available.',
      actionLabel: null,
      showConnect: false,
    };
  }

  if (state.status === 'connected') {
    const model = state.model ? ` · ${state.model}` : '';
    return {
      kind: 'connected',
      title: `Answered by ${state.providerName ?? 'your AI'}${model}`,
      body: 'Questions about the menu, hours, and delivery run on your own account. The shop does not hold a provider key.',
      actionLabel: 'Disconnect',
      showConnect: false,
    };
  }

  if (state.status === 'connecting' || state.status === 'signingIn') {
    return {
      kind: state.status,
      title: 'Waiting for approval',
      body: 'Finish the approval in AI Wallet or the sign-in window. The counter will continue once that is done.',
      actionLabel: null,
      showConnect: false,
    };
  }

  if (state.status === 'error') {
    return {
      kind: 'error',
      title: 'The AI counter could not connect',
      body: state.message?.trim()
        ? state.message
        : 'The last connection attempt did not finish. You can try again, or keep browsing the menu without AI.',
      actionLabel: 'Try again',
      showConnect: true,
    };
  }

  if (state.status === 'disconnected') {
    return {
      kind: 'disconnected',
      title: 'Connect your AI to ask the counter',
      body: 'AI Wallet is installed. Approve Kola & Crumb so the chat and the search bar can answer from the menu, hours, and delivery zones.',
      actionLabel: 'Connect AI Wallet',
      showConnect: true,
    };
  }

  const freeLeft = state.freeLeft ?? 0;
  if (freeLeft > 0) {
    return {
      kind: 'noWallet',
      title: 'Ask the counter now, or connect your AI',
      body: `AI Wallet is not installed in this browser. You can try ${freeLeft} free ${freeLeft === 1 ? 'answer' : 'answers'}, install AI Wallet, or sign in with OpenRouter.`,
      actionLabel: 'Connect or try a free answer',
      showConnect: true,
    };
  }

  return {
    kind: 'noWallet',
    title: 'AI Wallet is not installed yet',
    body: 'The counter chat runs on your own AI account. Install AI Wallet, or open Connect and sign in with OpenRouter. You can still browse the menu and fill a cart without connecting.',
    actionLabel: 'Connect AI Wallet or sign in',
    showConnect: true,
  };
}
