document.addEventListener('DOMContentLoaded', function () {
    const rut2 = document.getElementById('rut2');
    rut2.addEventListener('input', function (e) {
        let valor = e.target.value.toUpperCase().replace(/[^0-9K]/g, '');
        let cuerpo = valor.slice(0, 8);
        let dv = valor.slice(8, 9);
        if (dv) {
            valor = cuerpo + '-' + dv;
        } else {
            valor = cuerpo;
        }
        e.target.value = valor;
    });

    const tarjeta2 = document.getElementById('tarjeta2');
    tarjeta2.addEventListener('input', function (e) {
        let valor = e.target.value.replace(/\D/g, '');
        valor = valor.substring(0, 16);
        valor = valor.replace(/(\d{4})(?=\d)/g, '$1 ');
        e.target.value = valor;
    });

});



async function validarRetiro(event, _btn) {
    event.preventDefault();
    _btn.classList.add('disabled');
    _btn.innerText = 'Validando...';

    const msg2 = document.getElementById('msgAlert2')
    const monto2 = document.getElementById('monto2');
    const rut2 = document.getElementById('rut2');
    const tarjeta2 = document.getElementById('tarjeta2');


    let errores = 0;

    const montoRetira = parseFloat(monto2.value);
    if (monto2.value === '' || isNaN(montoRetira) || montoRetira <= 0) {
        monto2.classList.add('is-invalid');
        errores++;
    } else {
        monto2.classList.remove('is-invalid');
        monto2.classList.add('is-valid');
    }
    const rutPattern = /^[0-9]{7,8}-[0-9]$/;
    if (!rutPattern.test(rut2.value)) {
        rut2.classList.add('is-invalid');
        errores++;
    } else {
        rut2.classList.remove('is-invalid');
        rut2.classList.add('is-valid');
    }

    if (tarjeta2.value == '' || tarjeta2.value.length != 19) {
        tarjeta2.classList.add('is-invalid');
        errores++;
    } else {
        console.log(tarjeta2.value);
        tarjeta2.classList.remove('is-invalid');
        tarjeta2.classList.add('is-valid');
    }

    if (errores > 0) {
        msg2.classList.remove('d-none');
        _btn.classList.remove('disabled');
        _btn.innerText = 'Avanzar';
        return;
    }

    const userData = JSON.parse(localStorage.getItem('userData'));
    const token = localStorage.getItem('accessToken');
    const saldoActual = parseFloat(localStorage.getItem('saldoActual'));

    if (montoRetira > saldoActual) {
        msg2.classList.remove('d-none');
        msg2.innerText = 'El monto a retirar excede su saldo actual.';
        _btn.classList.remove('disabled');
        _btn.innerText = 'Avanzar';
        return;
    }

    const usuario_id = userData.id;
    const nuevoSaldo = saldoActual - montoRetira;

    try {
        const response = await fetch('../api/v1/billetera/index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ usuario_id, montoRetirar: montoRetira, accion: 'retirar' })

        });

        const result = await response.json();

        if (response.ok) {
            localStorage.setItem('montoRetirado', montoRetira);
            localStorage.setItem('saldoActual', result.nuevoSaldo);
            window.location.href = "accion_retira.html";
        } else {
            msg2.classList.remove('d-none');
            msg2.innerText = result.error || 'Ocurrió un error al retirar dinero';
            _btn.classList.remove('disabled');
            _btn.innerText = 'Avanzar';
        }

    } catch (error) {
        console.error(error);
        msg2.classList.remove('d-none');
        msg2.innerText = 'Error de conexión con el servidor';
        _btn.classList.remove('disabled');
        _btn.innerText = 'Avanzar';
    }

}