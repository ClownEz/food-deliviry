export default function Payment() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900">Оплата</h1>

      <section className="mt-8 space-y-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900">Способы оплаты</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: 'Банковской картой онлайн',
                desc: 'Visa, Mastercard, МИР через защищённый шлюз. Данные передаются в зашифрованном виде.',
                icon: '💳',
              },
              {
                title: 'Наличными курьеру',
                desc: 'Подготовьте сумму без сдачи, пожалуйста. Курьер выдаст чек.',
                icon: '💵',
              },
              {
                title: 'Картой курьеру',
                desc: 'Оплата банковской картой при получении через мобильный терминал.',
                icon: '📱',
              },
              {
                title: 'Безналичный расчёт',
                desc: 'Для юридических лиц. Выставляем счета и закрывающие документы.',
                icon: '🏢',
              },
            ].map((m) => (
              <div key={m.title} className="rounded-lg border border-gray-200 p-4">
                <span aria-hidden="true" className="text-2xl">{m.icon}</span>
                <h3 className="mt-2 text-sm font-semibold text-gray-900">{m.title}</h3>
                <p className="mt-1 text-xs text-gray-500">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900">Безопасность платежей</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-3">
              <span aria-hidden="true" className="mt-0.5 text-green-500">✓</span>
              Все платежи проходят через защищённый протокол TLS 1.3
            </li>
            <li className="flex items-start gap-3">
              <span aria-hidden="true" className="mt-0.5 text-green-500">✓</span>
              Мы не храним данные вашей карты — они обрабатываются платёжным шлюзом
            </li>
            <li className="flex items-start gap-3">
              <span aria-hidden="true" className="mt-0.5 text-green-500">✓</span>
              При оплате онлайн деньги списываются только после подтверждения заказа
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
