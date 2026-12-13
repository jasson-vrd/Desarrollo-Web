async function validarLogin(_btn) {
    _btn.classList.add('disabled');
    _btn.innerText = 'Validando...';

    const msg = document.getElementById('msgAlerta');
    const username = document.getElementById('login_nombre_usuario');
    const password = document.getElementById('password');

    let errores = 0;
    if (username.value === '') {
        username.classList.add('is-invalid');
        errores++;
    } else {
        username.classList.remove('is-invalid');
        username.classList.add('is-valid');
    }

    if (password.value === '') {
        password.classList.add('is-invalid');
        errores++;
    } else {
        password.classList.remove('is-invalid');
        password.classList.add('is-valid');
    }

    if (errores > 0) {
        msg.textContent = 'Complete todos los campos correctamente.';
        msg.classList.remove('d-none');
        _btn.classList.remove('disabled');
        _btn.innerText = 'Ingresar';
        return;
    }

    const datosLogin = {
    username: username.value,
    password: password.value
    };

    const endpointLogin = 'https://udp.coningenio.cl/2025-2/hereWeGo/api/v1/auth/login/index.php';
    try {
        const response = await fetch(endpointLogin, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosLogin)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.user) {
            localStorage.setItem('userData', JSON.stringify(data.user));
            localStorage.setItem('accessToken', data.access_token);
            window.location.href = '/2025-2/hereWeGo/Codigo/perfil_usuario.html';
        } else {
            msg.textContent = 'Usuario o contraseña incorrectos.';
            msg.classList.remove('d-none');
        }
    } catch (error) {
        console.error('Error en la conexión o respuesta del servidor:', error);
        msg.textContent = 'Error de conexión con el servidor.';
        msg.classList.remove('d-none');
    } finally {
        _btn.classList.remove('disabled');
        _btn.innerText = 'Ingresar';
    }
}
