<template>
  <footer class="site-footer">
    <div class="container footer-inner">
      <p class="footer-main">
        Учебный прототип кабинета покупателя. Все реквизиты, суммы и документы вымышлены и не предназначены для реальных платежей.
      </p>
      <p class="footer-meta">
        Данные: order.json · Счёт: invoice-demo.pdf · Без подключения к учётной системе
      </p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 36px;
  padding: 22px 0 38px;
  border-top: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.45);
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px 24px;
}

.footer-main {
  max-width: 660px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.footer-meta {
  font-size: 12px;
  line-height: 1.5;
  color: var(--muted);
}
</style>
