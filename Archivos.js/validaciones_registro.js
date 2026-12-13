document.addEventListener('DOMContentLoaded', function() {
    const rut = document.getElementById('rut');

    rut.addEventListener('input', function (e) {
        let valor = e.target.value.replace(/[^0-9]/g, '');
        let cuerpo = valor.slice(0, 8);
        let dv = valor.slice(8, 9);

        if(dv) {
            valor = cuerpo + '-' + dv.toUpperCase();
        } else {
            valor = cuerpo;
        }

        e.target.value = valor;
    });
});





function validarRegistro(_btn) {
    _btn.classList.add('disabled');
    _btn.innerText = 'Validando...';

    const msg = document.getElementById('msgAlertar');
    

    const mail = document.getElementById('mail');
    const nombre_usuario = document.getElementById('nombre_usuario');
    const nombre = document.getElementById('nombre');
    const rut = document.getElementById('rut');
    const apellido = document.getElementById('apellido');
    const contrasena = document.getElementById('contrasena');
    const contrasena_2 = document.getElementById('contrasena_2');
    const fechaNacimiento = document.getElementById('fechaNacimiento');

    let errores = 0;
    

    msg.classList.add('d-none'); 

    if (fechaNacimiento.value == '') {
        fechaNacimiento.classList.add('is-invalid');
        errores++;
    } else {
        fechaNacimiento.classList.remove('is-invalid');
        fechaNacimiento.classList.add('is-valid');
    }
    if (apellido.value == '') { 
        apellido.classList.add('is-invalid');
        errores++;
    } else {
        apellido.classList.remove('is-invalid');
        apellido.classList.add('is-valid');
    }

    if (rut.value == ''|| rut.value.length != 10 || !rut.value.includes('-')) {
        rut.classList.add('is-invalid');
        errores++;
    } else {
        rut.classList.remove('is-invalid');
        rut.classList.add('is-valid');
    }


    if (nombre.value == '') {
        nombre.classList.add('is-invalid');
        errores++;
    } else {
        nombre.classList.remove('is-invalid');
        nombre.classList.add('is-valid');
    }


    if (nombre_usuario.value == '') {
        nombre_usuario.classList.add('is-invalid');
        errores++;
    } else {
        nombre_usuario.classList.remove('is-invalid');
        nombre_usuario.classList.add('is-valid');
    }

    if (mail.value == '' || !mail.value.includes('@')) {
        mail.classList.add('is-invalid');
        errores++;
    } else {
        mail.classList.remove('is-invalid');
        mail.classList.add('is-valid');
    }
    
    if (contrasena.value == '') {
        contrasena.classList.add('is-invalid');
        errores++;
    } else {
        contrasena.classList.remove('is-invalid');
        contrasena.classList.add('is-valid');
    }

    if (contrasena_2.value == '') {
        contrasena_2.classList.add('is-invalid');
        errores++;
    } else {
        contrasena_2.classList.remove('is-invalid');
        contrasena_2.classList.add('is-valid');
    }
    
    if (contrasena.value !== contrasena_2.value && errores === 0) { 
        contrasena.classList.add('is-invalid');
        contrasena_2.classList.add('is-invalid');
        
        msg.innerHTML = '<strong>Error</strong> Las contraseñas no coinciden.'; 
        msg.classList.remove('d-none');
        errores++;
    } else if (contrasena.value === contrasena_2.value && contrasena.value !== '') {
      
        contrasena.classList.remove('is-invalid');
        contrasena_2.classList.remove('is-invalid');
        contrasena.classList.add('is-valid');
        contrasena_2.classList.add('is-valid');
    }


    if (errores > 0) {
        msg.classList.remove('d-none');
        _btn.classList.remove('disabled');
        _btn.innerText = 'Registrar'; 
        return;
    }


    if (errores === 0) {
        const datosRegistro = {
         
            username: nombre_usuario.value,
            password: contrasena.value, 

            mail: mail.value,
            nombre: nombre.value,
            rut: rut.value,
            apellido: apellido.value,
            fechaNacimiento: fechaNacimiento.value
        };

        const endpointRegistro = '/2025-2/hereWeGo/api/v1/auth/register/index.php'; 
        
        fetch(endpointRegistro, { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify(datosRegistro) 
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { 
                    if (text.startsWith('<!DOCTYPE html>')) {
                        throw new Error("Ruta API no encontrada o error de servidor (404/500).");
                    }
                    try {
                         const err = JSON.parse(text);
                         throw new Error(err.message || 'Error en el servidor.');
                    } catch (e) {
                         throw new Error('Respuesta inesperada del servidor: ' + text.substring(0, 50) + '...');
                    }
                });
            }
            return response.json();
        })
        .then(data => {
            if (data.success) { 
                alert('Registro exitoso! Inicie sesión ahora.');
                window.location.href = "https://udp.coningenio.cl/2025-2/hereWeGo/index.html";
            } else {
                msg.innerText = data.message || 'Error desconocido al registrar.';
                msg.classList.remove('d-none');
            }
        })
        .catch(error => {
            console.error('Error de registro:', error);
            msg.innerText = 'Error de conexión: ' + error.message;
            msg.classList.remove('d-none');
        })
        .finally(() => {
            _btn.classList.remove('disabled');
            _btn.innerText = 'Registrar';
        });
    }
}