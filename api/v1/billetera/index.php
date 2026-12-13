<?php

include_once '../version1.php';

switch ($_method) {
    case 'GET':
        if ($_authorization === $_token_get) {
            $lista = [];
           
            include_once '../conexion.php';
            include_once 'modelo.php';
            
            $modelo = new Billetera();

            if ($_parametroID) {
                $unico = $modelo->getById($_parametroID);
                if($unico){
                    http_response_code(200);
                    echo json_encode($unico);
                }else{
                    http_response_code(404);
                    echo json_encode(['error' => 'No Encontrado']);
                }
            } else { 
                $lista = $modelo->getAll();
                http_response_code(200);
                echo json_encode($lista);
            }
        } else {
            http_response_code(403);
            echo json_encode(['error' => 'Prohibido']);
        }
        break;
    default:
        http_response_code(501);
        echo json_encode(['error' => 'No implementado']);
        break;

    case 'POST':
    if ($_authorization === $_token_get) {
        $input = json_decode(file_get_contents('php://input'), true);
        include_once '../conexion.php';
        include_once 'modelo.php';
        $modelo = new Billetera();

        if(isset($input['usuario_id'])){
            
            if(isset($input['accion']) && $input['accion'] === 'sumar' && isset($input['montoAgregar'])){
                $nuevoSaldo = $modelo->sumarSaldo($input['usuario_id'], $input['montoAgregar']);
                if($nuevoSaldo !== false){
                    http_response_code(200);
                    echo json_encode(['success' => true, 'nuevoSaldo' => $nuevoSaldo]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'No se pudo sumar al saldo']);
                }
                return; 
            } 

        if($input['accion'] === 'retirar' && isset($input['montoRetirar'])){
            $nuevoSaldo = $modelo->retirarSaldo($input['usuario_id'], $input['montoRetirar']);
            if($nuevoSaldo !== false){
            http_response_code(200);
            echo json_encode(['success' => true, 'nuevoSaldo' => $nuevoSaldo]);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Saldo insuficiente o error al retirar']);
            }
            return;
        }
            
            
            if(isset($input['saldo'])){
                $actualizado = $modelo->updateSaldo($input['usuario_id'], $input['saldo']);
                if($actualizado){
                    http_response_code(200);
                    echo json_encode(['success' => true, 'saldo' => $input['saldo']]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'No se pudo actualizar']);
                }
                return; 
            }

            
            http_response_code(400);
            echo json_encode(['error' => 'Acción inválida o datos incompletos']);
            return;
        } else {
            http_response_code(400);
            echo json_encode(['error' => 'Usuario no especificado']);
            return;
        }
    } else {
        http_response_code(403);
        echo json_encode(['error' => 'Prohibido']);
    }
break;

}


