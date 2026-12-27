import type { ChatTurn } from '@tensorpass/aiconnect-react';
import { isToolError } from '@tensorpass/aiconnect';
import { formatNaira } from '../data/catalog.ts';
import { ADD_TO_CART, SEARCH_MENU } from '../lib/shopTools.ts';

interface MenuMatch {
  id?: string;
  name?: string;
  priceNaira?: number;
  description?: string;
}

function readMatches(result: string | null): MenuMatch[] {
  if (!result || isToolError(result)) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(result);
    if (!parsed || typeof parsed !== 'object') {
      return [];
    }
    if ('matches' in parsed && Array.isArray(parsed.matches)) {
      return parsed.matches as MenuMatch[];
    }
    if ('items' in parsed && Array.isArray(parsed.items)) {
      return parsed.items as MenuMatch[];
    }
    return [];
  } catch {
    return [];
  }
}

export function ToolResultCards({ turn }: { turn: ChatTurn }) {
  const cards = turn.tools.flatMap((activity) => {
    if (activity.call.name !== SEARCH_MENU && activity.call.name !== 'recommend_items') {
      return [];
    }
    return readMatches(activity.result);
  });

  if (cards.length === 0) {
    const added = turn.tools.find((activity) => activity.call.name === ADD_TO_CART && activity.result && !isToolError(activity.result));
    if (!added) {
      return null;
    }
    return <p className="tool-card-note">The cart on this page was updated.</p>;
  }

  return (
    <ul className="tool-cards">
      {cards.map((item, index) => (
        <li key={`${item.id ?? item.name ?? 'item'}-${index}`}>
          <strong>{item.name ?? 'Menu item'}</strong>
          {typeof item.priceNaira === 'number' ? <span>{formatNaira(item.priceNaira)}</span> : null}
          {item.description ? <p>{item.description}</p> : null}
        </li>
      ))}
    </ul>
  );
}
