import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WalletBanner } from './WalletBanner.tsx';

const openPicker = vi.fn();
const disconnect = vi.fn();

let mockState: { status: string; providerName?: string; model?: string; message?: string; free?: { left: number } } = {
  status: 'noWallet',
};

vi.mock('@tensorpass/aiconnect-react', () => ({
  useAiConnect: () => ({
    state: mockState,
    client: { disconnect },
    openPicker,
  }),
}));

describe('WalletBanner', () => {
  beforeEach(() => {
    openPicker.mockReset();
    disconnect.mockReset();
  });

  it('prompts a visitor without AI Wallet to connect or sign in', () => {
    mockState = { status: 'noWallet' };
    render(<WalletBanner />);
    expect(screen.getByRole('heading', { name: /AI Wallet is not installed yet/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Connect AI Wallet or sign in/i })).toBeInTheDocument();
  });

  it('asks a visitor with the wallet installed to connect it', () => {
    mockState = { status: 'disconnected' };
    render(<WalletBanner />);
    expect(screen.getByRole('button', { name: /Connect AI Wallet/i })).toBeInTheDocument();
  });

  it('shows the connected account and a disconnect action', () => {
    mockState = { status: 'connected', providerName: 'OpenRouter' };
    render(<WalletBanner />);
    expect(screen.getByRole('heading', { name: /Answered by OpenRouter/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Disconnect/i })).toBeInTheDocument();
  });
});
