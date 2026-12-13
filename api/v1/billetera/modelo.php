<?php

class Billetera
{
    public function __construct() {}

    public function getAll()
    {
        $lista = [];
        try {
            $con = new Conexion();
            $query = "SELECT id, usuario_id, saldo, activo FROM billetera;";

            $rs = mysqli_query($con->getConnection(), $query);
            if ($rs) {
                while ($registro = mysqli_fetch_assoc($rs)) {
                    $registro['activo'] = $registro['activo'] == 1 ? true : false;

                    
                    array_push($lista, array(
                        'id' => intval($registro['id']),
                        'usuario' => [
                            'id' => intval($registro['usuario_id'])
                        ],
                        'saldo' => intval($registro['saldo']),
                        'activo' => $registro['activo']
                    ));
                }
                mysqli_free_result($rs);
            }
            $con->closeConnection();
        } catch (\Throwable $th) {
            return $lista;
        }
        return $lista;
    }

   
    public function getById($_id)
    {
        $registro = null;
        try {
            $con = new Conexion();
            $db = $con->getConnection(); 
            
            
            $query = "SELECT id, usuario_id, saldo, activo FROM billetera WHERE usuario_id = ?;";
            $stmt = mysqli_prepare($db, $query);
            mysqli_stmt_bind_param($stmt, "i", $_id); 
            
            mysqli_stmt_execute($stmt);
            $rs = mysqli_stmt_get_result($stmt);

            if ($rs) {
                $fila = mysqli_fetch_assoc($rs);
                if ($fila) {
                    
                    $registro = array(
                        'id' => intval($fila['id']),
                        'usuario' => [
                            'id' => intval($fila['usuario_id'])
                        ],
                        'saldo' => intval($fila['saldo']),
                        'activo' => $fila['activo'] == 1 ? true : false
                    );
                }
                mysqli_free_result($rs);
            }
            mysqli_stmt_close($stmt);
            $con->closeConnection();
        } catch (\Throwable $th) {
            error_log($th->getMessage());
            return null;
        }
        return $registro; 
    }

    public function updateSaldo($usuario_id, $saldo){
    try {
        $con = new Conexion();
        $db = $con->getConnection();
        $query = "UPDATE billetera SET saldo = ? WHERE usuario_id = ?"; 
        $stmt = mysqli_prepare($db, $query);
        mysqli_stmt_bind_param($stmt, "ii", $saldo, $usuario_id);
        $res = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);
        $con->closeConnection();
        return $res;
    } catch (\Throwable $th) {
        error_log($th->getMessage());
        return false;
        }
    }

    public function sumarSaldo($usuario_id, $montoAgregar){
    try {
        $con = new Conexion();
        $db = $con->getConnection();

        
        $query = "UPDATE billetera SET saldo = saldo + ? WHERE usuario_id = ?";
        $stmt = mysqli_prepare($db, $query);
        mysqli_stmt_bind_param($stmt, "di", $montoAgregar, $usuario_id); 
        $res = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);
        $con->closeConnection();

        
        if($res){
            $nuevoSaldo = $this->getById($usuario_id)['saldo'];
            return $nuevoSaldo;
        } else {
            return false;
        }
    } catch (\Throwable $th) {
        error_log($th->getMessage());
        return false;
    }
    }

    public function retirarSaldo($usuario_id, $montoRetirar){
    try {
        $con = new Conexion();
        $db = $con->getConnection();

        $registro = $this->getById($usuario_id);
        if(!$registro || $registro['saldo'] < $montoRetirar){
            return false; 
        }

        $query = "UPDATE billetera SET saldo = saldo - ? WHERE usuario_id = ?";
        $stmt = mysqli_prepare($db, $query);
        mysqli_stmt_bind_param($stmt, "di", $montoRetirar, $usuario_id);
        $res = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);
        $con->closeConnection();

        if($res){
            $nuevoSaldo = $this->getById($usuario_id)['saldo'];
            return $nuevoSaldo;
        } else {
            return false;
        }
    } catch (\Throwable $th) {
        error_log($th->getMessage());
        return false;
    }
}
}


?>