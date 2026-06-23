export default function Delivery() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900">Условия доставки</h1>

      <section className="mt-8 space-y-6">
        {[
          {
            title: 'Зона доставки',
            items: [
              'Доставляем в пределах МКАД и ближайшего Подмосковья (до 15 км от МКАД)',
              'Проверьте возможность доставки по вашему адресу при оформлении заказа',
            ],
          },
          {
            title: 'Время доставки',
            items: [
              'Стандартное время — 30–60 минут с момента подтверждения заказа',
              'В часы пик (12:00–14:00 и 18:00–21:00) время может быть увеличено до 90 минут',
              'Мы оповестим вас о статусе заказа через SMS и в личном кабинете',
            ],
          },
          {
            title: 'Стоимость доставки',
            items: [
              'Бесплатно при заказе от 1 000 ₽',
              'При заказе до 1 000 ₽ — стоимость доставки 99 ₽',
              'Срочная доставка за 30 минут — 199 ₽ (при сумме заказа от 1 500 ₽)',
            ],
          },
          {
            title: 'Часы работы',
            items: [
              'Ежедневно с 8:00 до 23:00',
              'Заказы, оформленные после 22:30, доставляются на следующий день',
            ],
          },
        ].map((section) => (
          <div key={section.title} className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900">{section.title}</h2>
            <ul className="mt-3 space-y-2">
              {section.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-gray-600">
                  <span aria-hidden="true" className="mt-0.5 text-brand-500">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
