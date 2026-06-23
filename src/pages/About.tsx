export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900">О нас</h1>

      <section className="mt-8 space-y-6 text-gray-600 leading-relaxed">
        <p>
          <strong className="text-gray-900">FoodExpress</strong> — это сервис доставки готовой еды,
          который работает для вас каждый день с 8:00 до 23:00. Мы готовим из свежих фермерских
          продуктов и доставляем заказы в течение 30–60 минут.
        </p>

        <p>
          Наша команда — это профессиональные повара, курьеры и операторы, которые делают всё,
          чтобы вы получили вкусную и горячую еду вовремя.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900">Наши ценности</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {[
            {
              title: 'Качество',
              desc: 'Используем только свежие продукты от проверенных поставщиков. Каждое блюдо готовится после поступления заказа.',
            },
            {
              title: 'Скорость',
              desc: 'Среднее время доставки — 45 минут. Мы знаем, как ценится ваше время.',
            },
            {
              title: 'Забота',
              desc: 'Эко-упаковка, бесплатная доставка от 1000 ₽ и программа лояльности для постоянных клиентов.',
            },
            {
              title: 'Доступность',
              desc: 'Работаем во всех районах города. Минимальная сумма заказа — всего 500 ₽.',
            },
          ].map((v) => (
            <div key={v.title} className="card p-5">
              <h3 className="font-semibold text-gray-900">{v.title}</h3>
              <p className="mt-2 text-sm text-gray-500">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-xl bg-brand-50 p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900">Контакты</h2>
        <div className="mt-4 space-y-2 text-sm text-gray-600">
          <p>г. Москва, ул. Тверская, д. 5</p>
          <p><a href="tel:+74951234567" className="text-brand-600 hover:text-brand-700">+7 (495) 123-45-67</a></p>
          <p><a href="mailto:info@foodexpress.ru" className="text-brand-600 hover:text-brand-700">info@foodexpress.ru</a></p>
        </div>
      </section>
    </div>
  );
}
