export default function Refund() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900">Возврат и претензии</h1>

      <section className="mt-8 space-y-6 text-gray-600 leading-relaxed">
        <p>
          Мы уверены в качестве наших блюд, но если что-то пошло не так — мы обязательно решим проблему.
        </p>
      </section>

      <section className="mt-8 space-y-6">
        {[
          {
            title: 'Когда можно вернуть деньги',
            items: [
              'Блюдо не соответствует заказу (не то блюдо, отсутствуют ингредиенты)',
              'Обнаружены посторонние предметы в еде',
              'Заказ доставлен с нарушением сроков более чем на 60 минут',
              'Блюдо испорчено или имеет неприятный запах',
            ],
          },
          {
            title: 'Как оформить претензию',
            items: [
              'Свяжитесь с нами по телефону +7 (495) 123-45-67 в течение 2 часов после получения заказа',
              'Или напишите на info@foodexpress.ru, указав номер заказа и фото проблемы (если есть)',
              'Мы рассмотрим претензию в течение 24 часов и вернём деньги на карту или отправим новый заказ',
            ],
          },
          {
            title: 'Условия возврата',
            items: [
              'Возврат осуществляется на ту же карту, с которой производилась оплата, в течение 3–7 рабочих дней',
              'При оплате наличными — курьер привезёт деньги в течение 2 дней',
              'Если претензия обоснована — мы также компенсируем стоимость доставки',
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

      <div className="mt-8 rounded-xl bg-gray-50 p-6 text-center">
        <p className="text-sm text-gray-600">
          Остались вопросы? Звоните: <a href="tel:+74951234567" className="font-medium text-brand-600 hover:text-brand-700">+7 (495) 123-45-67</a>
        </p>
      </div>
    </div>
  );
}
