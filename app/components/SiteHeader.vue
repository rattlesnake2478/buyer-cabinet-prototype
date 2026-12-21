<template>
  <header class="site-header">
    <div class="container header-inner">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="40" height="40" fill="none">
            <rect width="40" height="40" rx="11" fill="#173b37" />
            <path d="M10 12.5h20v5.5H10zM10 21h8.5v6H10zM21.5 21h8.5v6h-8.5z" fill="#f4f8f7" />
            <circle cx="29" cy="13" r="2.6" fill="#5fc2b5" />
          </svg>
        </span>
        <span class="brand-copy">
          <span class="brand-title">Кабинет покупателя</span>
          <span class="brand-subtitle">торговая компания · прототип</span>
        </span>
      </div>
      <span class="header-badge">
        <span class="badge-full">Учебные данные</span>
        <span class="badge-short">Демо</span>
      </span>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  background: #10211f;
  color: #ffffff;
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 72px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand-mark {
  display: inline-flex;
  flex: none;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand-title {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
}

.brand-subtitle {
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.3;
  color: #a8bfbb;
}

.header-badge {
  flex: none;
  padding: 5px 11px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #d6e5e2;
}

.badge-short {
  display: none;
}

@media (max-width: 480px) {
  .header-inner {
    min-height: 64px;
  }

  .brand-subtitle {
    display: none;
  }

  .brand-title {
    font-size: 15.5px;
  }

  .header-badge {
    padding: 4px 10px;
    font-size: 11px;
  }

  .badge-full {
    display: none;
  }

  .badge-short {
    display: inline;
  }
}
</style>
