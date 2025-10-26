

export function showToast(message, type = 'error') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.style.top = '20px', 50);

    setTimeout(() => {
        toast.style.top = '-50px';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}
