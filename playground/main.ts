import { createApp } from 'vue'
import { UiNeobrutal } from 'ui-neobrutal'
import App from './App.vue'
import { router } from './router'
import './playground.css'

createApp(App).use(router).use(UiNeobrutal, { labels: {
    close: 'Закрыть',
    loading: 'Загрузка',
    confirm: 'Да',
    cancel: 'Отмена',
    clear: 'Очистить',
    selectPlaceholder: 'Выбери…',
    formErrors: 'Исправь ошибки',
    notifications: 'Уведомления',
  }, }).mount('#app')
