export type ToastInput = {
  title?: string
  description?: string
  tone?: 'success' | 'danger' | 'warning' | 'info' | 'ai' | 'neutral'
  duration?: number
  icon?: string
}

export function useToast() {
  function show(t: ToastInput) {
    window.dispatchEvent(new CustomEvent('core:toast', { detail: t }))
  }
  return {
    show,
    success: (title: string, description?: string) => show({ title, description, tone: 'success' }),
    error: (title: string, description?: string) => show({ title, description, tone: 'danger' }),
    warning: (title: string, description?: string) => show({ title, description, tone: 'warning' }),
    info: (title: string, description?: string) => show({ title, description, tone: 'info' }),
    ai: (title: string, description?: string) => show({ title, description, tone: 'ai' }),
  }
}
