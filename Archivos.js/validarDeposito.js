

document.addEventListener('DOMContentLoaded', function () {
        const tarjeta = document.getElementById('tarjeta');

        tarjeta.addEventListener('input', function (e) {
            let valor = e.target.value.replace(/\D/g, '');
            valor = valor.substring(0, 16);
            valor = valor.replace(/(\d{4})(?=\d)/g, '$1 ');
            e.target.value = valor; 
        });

        const fechaVenc = document.getElementById('fechaVenc');
        fechaVenc.addEventListener('input', function (e) {
        let valor = e.target.value.replace(/\D/g, ''); 
        valor = valor.substring(0, 4); 
        if (valor.length > 2) {
            valor = valor.substring(0, 2) + '/' + valor.substring(2);
        }
        e.target.value = valor;
        });

        const cvv= document.getElementById('CVV');
        cvv.addEventListener('input', function (e) {
        let valor = e.target.value.replace(/\D/g, ''); 
        valor = valor.substring(0, 3); 
        e.target.value = valor;
        });
    });



async function validarDeposito(event, btn) {
    event.preventDefault();

    const userData = JSON.parse(localStorage.getItem('userData'));
    const usuario_id = userData.id;
    const token ='Bearer udp.2025'; 
    const montoAgregar = parseFloat(document.getElementById('monto').value);

    if (!montoAgregar || montoAgregar <= 0) {
        alert("Ingrese un monto válido");
        return;
    }

    try {
        const resPost = await fetch('../api/v1/billetera/index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token
            },
            body: JSON.stringify({ usuario_id, montoAgregar, accion: 'sumar' }) 
        });

        const resp = await resPost.json();

        if(resp.success){
            localStorage.setItem('saldoActual', resp.nuevoSaldo); 
            window.location.href = 'accion_agregar.html';
        } else {
            alert("Error al agregar dinero: " + resp.error);
        }

    } catch(err) {
        console.error(err);
        alert("Error de conexión con el servidor");
    }
}
