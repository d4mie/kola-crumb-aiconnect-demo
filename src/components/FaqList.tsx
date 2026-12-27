import { FAQ } from '../data/store.ts';

export function FaqList() {
  return (
    <section className="faq" id="faq">
      <div className="section-heading">
        <p className="eyebrow">Before you visit</p>
        <h2>Shop FAQ</h2>
      </div>
      <div className="faq-list">
        {FAQ.map((item) => (
          <details key={item.id}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
