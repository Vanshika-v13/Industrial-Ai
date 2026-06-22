let container = null;

const ensureContainer = () => {
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none';
    document.body.appendChild(container);
  }
  return container;
};

export const showToast = (message, type = 'error') => {
  const styles = {
    error: 'bg-[#EF4444]',
    success: 'bg-[#22C55E]',
    info: 'bg-[#3B82F6]',
  };

  const el = document.createElement('div');
  el.className = `${styles[type] || styles.error} text-white px-4 py-3 rounded-lg text-[14px] shadow-lg pointer-events-auto max-w-sm animate-in fade-in`;
  el.textContent = message;
  ensureContainer().appendChild(el);

  setTimeout(() => {
    el.remove();
    if (container && !container.childElementCount) {
      container.remove();
      container = null;
    }
  }, 4000);
};

export default showToast;
