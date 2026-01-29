document.getElementById('registerForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const nome = document.getElementById('nome').value;
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const confirmSenha = document.getElementById('confirmSenha').value; // Novo campo
    
    const errorAlert = document.getElementById('error-alert');
    const successAlert = document.getElementById('success-alert');
    const btnSubmit = this.querySelector('button[type="submit"]');

    errorAlert.classList.add('d-none');
    successAlert.classList.add('d-none');

    // 1. Validação no Frontend: Senhas Iguais?
    if (senha !== confirmSenha) {
        errorAlert.innerText = "As senhas não coincidem.";
        errorAlert.classList.remove('d-none');
        return; // Para tudo aqui
    }
    
    btnSubmit.innerText = "A processar...";
    btnSubmit.disabled = true;

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, email, senha }) // Não enviamos confirmSenha para o backend
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Erro ao criar conta.');
        }

        successAlert.innerText = 'Conta criada com sucesso! A redirecionar...';
        successAlert.classList.remove('d-none');

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);

    } catch (error) {
        errorAlert.innerText = error.message;
        errorAlert.classList.remove('d-none');
        btnSubmit.innerText = "Confirmar Registo"; // Volta ao texto original
        btnSubmit.disabled = false;
    }
});

function checkPasswordStrength() {
    const password = document.getElementById('senha').value;
    const bar = document.getElementById('strengthBar');
    const label = document.getElementById('strengthText');

    let score = 0;

    // 1. Critérios
    if (password.length >= 8) score++;           // Tem tamanho?
    if (/[A-Z]/.test(password)) score++;         // Tem Maiúscula?
    if (/[a-z]/.test(password)) score++;         // Tem Minúscula?
    if (/[0-9]/.test(password)) score++;         // Tem Número?
    if (/[^A-Za-z0-9]/.test(password)) score++;  // Tem Símbolo?

    // 2. Calcular Percentagem (0 a 100%)
    // Temos 5 critérios, então cada um vale 20%
    const width = (score / 5) * 100;
    
    // 3. Definir Cor e Texto
    bar.style.width = `${width}%`;

    // Remove cores antigas
    bar.className = 'strength-meter-fill'; 

    if (score <= 2) {
        bar.classList.add('strength-weak');
        label.innerText = "Fraca (Adicione números e símbolos)";
        label.style.color = "#ef4444";
    } else if (score <= 4) {
        bar.classList.add('strength-medium');
        label.innerText = "Média (Quase lá...)";
        label.style.color = "#f59e0b";
    } else {
        bar.classList.add('strength-strong');
        label.innerText = "Forte e Segura!";
        label.style.color = "#10b981";
    }

    if (password.length === 0) {
        bar.style.width = '0%';
        label.innerText = "";
    }
}

function checkPasswordMatch() {
    const password = document.getElementById('senha').value;
    const confirm = document.getElementById('confirmSenha').value;
    const bar = document.getElementById('matchBar');
    const label = document.getElementById('matchText');

    // Se estiver vazio, limpa tudo
    if (confirm.length === 0) {
        bar.style.width = '0%';
        label.innerText = "";
        return;
    }

    // Remove classes antigas
    bar.className = 'strength-meter-fill';

    if (password === confirm) {
        // 1. SUCESSO: São iguais
        bar.style.width = '100%';
        bar.classList.add('strength-strong'); // Verde
        label.innerText = "As senhas coincidem!";
        label.style.color = "#10b981";
    
    } else if (password.startsWith(confirm)) {
        // 2. A DIGITAR: O que ele escreveu até agora está certo, mas falta completar
        bar.style.width = '50%'; // Fica a meio caminho
        bar.classList.add('strength-medium'); // Laranja
        label.innerText = "A verificar...";
        label.style.color = "#f59e0b";
    
    } else {
        // 3. ERRO: Escreveu algo que não bate
        bar.style.width = '100%';
        bar.classList.add('strength-weak'); // Vermelho
        label.innerText = "As senhas não coincidem";
        label.style.color = "#ef4444";
    }
}