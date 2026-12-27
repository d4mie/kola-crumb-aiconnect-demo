import { walletPrompt } from './walletPrompt.ts';

describe('walletPrompt', () => {
  it('asks the visitor to install AI Wallet or sign in when no wallet is present', () => {
    const prompt = walletPrompt({ status: 'noWallet' });
    expect(prompt.showConnect).toBe(true);
    expect(prompt.title).toMatch(/AI Wallet is not installed/);
    expect(prompt.body).toMatch(/OpenRouter/);
  });

  it('offers free answers when the site still has some left', () => {
    const prompt = walletPrompt({ status: 'noWallet', freeLeft: 2 });
    expect(prompt.body).toMatch(/2 free answers/);
    expect(prompt.actionLabel).toMatch(/free answer/);
  });

  it('asks a visitor with the wallet installed to connect it', () => {
    const prompt = walletPrompt({ status: 'disconnected' });
    expect(prompt.actionLabel).toBe('Connect AI Wallet');
    expect(prompt.showConnect).toBe(true);
  });

  it('names the connected account and hides the connect button', () => {
    const prompt = walletPrompt({ status: 'connected', providerName: 'OpenRouter', model: 'demo' });
    expect(prompt.title).toMatch(/OpenRouter/);
    expect(prompt.showConnect).toBe(false);
  });

  it('shows the connection error and a retry action', () => {
    const prompt = walletPrompt({ status: 'error', message: 'The wallet closed the request.' });
    expect(prompt.body).toBe('The wallet closed the request.');
    expect(prompt.actionLabel).toBe('Try again');
  });
});
