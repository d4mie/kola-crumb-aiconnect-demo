import { shopPickerMessages } from './messages.ts';

describe('shopPickerMessages', () => {
  it('keeps the connect window copy free of provider names the shop does not list', () => {
    const text = `${shopPickerMessages.installTitle} ${shopPickerMessages.installText('Chrome')}`;
    expect(text).toMatch(/ChatGPT/);
    expect(text).toMatch(/OpenRouter/);
    expect(text).not.toMatch(/Claude/);
  });
});
