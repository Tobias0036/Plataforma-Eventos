// public/js/login.js

document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault(); // Impede a página de recarregar

    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const errorAlert = document.getElementById('error-alert');

    // Limpar erros anteriores
    errorAlert.classList.add('d-none');
    errorAlert.innerText = '';

    try {
        // 1. Enviar pedido para a API
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, senha })
        });

        const data = await response.json();

        if (!response.ok) {
            // Se houver erro (senha errada, etc), mostrar no alerta
            throw new Error(data.message || 'Erro ao fazer login');
        }

        // 2. SUCESSO! Guardar o Token no navegador
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user)); // Guardamos dados básicos para usar fácil

        // 3. Redirecionamento Inteligente (Baseado no Perfil)
        // IDs: 1=Visitante, 2=Cliente, 3=Marketing, 4=Admin
        switch (data.user.perfil_id) {
            case 4: // Admin
                window.location.href = '/admin/dashboard.html';
                break;
            case 3: // Marketing
                window.location.href = '/backoffice/marketing.html';
                break;
            case 2: // Cliente
                // Se for cliente, vai para a Homepage ou Área de Cliente
                window.location.href = '/index.html'; 
                break;
            default:
                window.location.href = '/index.html';
        }

    } catch (error) {
        errorAlert.innerText = error.message;
        errorAlert.classList.remove('d-none');
    }
});