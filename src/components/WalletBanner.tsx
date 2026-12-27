import { useAiConnect } from '@tensorpass/aiconnect-react';
import { walletPrompt, type PromptState } from '../lib/walletPrompt.ts';

function promptStateFromConnection(state: ReturnType<typeof useAiConnect>['state']): PromptState {
  if (state.status === 'connected') {
    return { status: 'connected', providerName: state.providerName, model: state.model };
  }
  if (state.status === 'error') {
    return { status: 'error', message: state.message };
  }
  if (state.status === 'noWallet') {
    return { status: 'noWallet', freeLeft: state.free?.left ?? null };
  }
  return { status: state.status };
}

export function WalletBanner() {
  const { state, client, openPicker } = useAiConnect();
  const prompt = walletPrompt(promptStateFromConnection(state));

  return (
    <aside className={`wallet-banner wallet-banner-${prompt.kind}`} aria-live="polite">
      <div>
        <p className="eyebrow">AI counter</p>
        <h2>{prompt.title}</h2>
        <p>{prompt.body}</p>
      </div>
      <div className="wallet-banner-actions">
        {prompt.showConnect && prompt.actionLabel ? (
          <button type="button" className="button button-primary" onClick={openPicker}>
            {prompt.actionLabel}
          </button>
        ) : null}
        {state.status === 'connected' ? (
          <button type="button" className="button button-ghost" onClick={() => void client.disconnect()}>
            Disconnect
          </button>
        ) : null}
      </div>
    </aside>
  );
}
