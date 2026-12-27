import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App.tsx';

vi.mock('@tensorpass/aiconnect-react', () => ({
  useAiConnect: () => ({
    state: { status: 'noWallet' },
    client: { disconnect: vi.fn() },
    openPicker: vi.fn(),
  }),
  AiSearch: () => <div>Search module</div>,
  AiChatPanel: () => null,
}));

describe('App menu', () => {
  it('shows an empty state when the board search matches nothing', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByPlaceholderText('Oat, zobo, plantain…'), 'unicorn croissant from mars');
    expect(screen.getByRole('status')).toHaveTextContent(/Nothing on the board matches/);
  });

  it('filters the board to vegan items', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'vegan' }));
    expect(screen.getByRole('heading', { name: 'Oat Flat White' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Ikoyi Meat Pie' })).not.toBeInTheDocument();
  });

  it('clears a dietary filter when the same chip is clicked again', async () => {
    const user = userEvent.setup();
    render(<App />);
    const vegan = screen.getByRole('button', { name: 'vegan' });
    await user.click(vegan);
    expect(screen.queryByRole('heading', { name: 'Ikoyi Meat Pie' })).not.toBeInTheDocument();
    await user.click(vegan);
    expect(screen.getByRole('heading', { name: 'Ikoyi Meat Pie' })).toBeInTheDocument();
  });
});
