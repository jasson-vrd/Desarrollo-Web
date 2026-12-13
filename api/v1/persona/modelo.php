<?php

class Persona
{
    public function __construct() {
        include_once '../documento_identidad/modelo.php';
    }
    
    public function getAll()
    {
        $lista = [];
        $personas = []; 
        
        try {
            $con = new Conexion();
            $db = $con->getConnection();
            
            $queryPersonas = "SELECT id, activo FROM persona;";
            $rsPersonas = mysqli_query($db, $queryPersonas);

            if (!$rsPersonas || mysqli_num_rows($rsPersonas) == 0) {
                $con->closeConnection();
                return []; 
            }

            $listaIdsPersonas = []; 
            while ($reg = mysqli_fetch_assoc($rsPersonas)) {
                $reg['activo'] = $reg['activo'] == 1 ? true : false;
                $personas[$reg['id']] = $reg; 
                $listaIdsPersonas[] = $reg['id']; 
            }
            mysqli_free_result($rsPersonas);
            
            $documentosMap = []; 
            if (!empty($listaIdsPersonas)) {
                $documentoModel = new DocumentoIdentidad();
                $documentosMap = $documentoModel->getByPersonaIds($listaIdsPersonas); 
            }
            
            $con->closeConnection();

            foreach ($personas as $id => $persona) {
                $lista[] = [
                    'id' => intval($id),
                    'documento_identidad' => $documentosMap[$id] ?? [], 
                    'activo' => $persona['activo']
                ];
            }

        } catch (\Throwable $th) {
            error_log("Error en Persona->getAll: " . $th->getMessage());
            if (isset($con) && $con->getConnection()) $con->closeConnection();
            return []; 
        }
        return $lista;
    }

    public function getById($_id)
    {
        $registro = null;
        try {
            $con = new Conexion();
            $db = $con->getConnection();
            
            $queryP = "SELECT id, activo FROM persona WHERE id = ?;";
            $stmtP = mysqli_prepare($db, $queryP);
            mysqli_stmt_bind_param($stmtP, "i", $_id);
            mysqli_stmt_execute($stmtP);
            $rsP = mysqli_stmt_get_result($stmtP);
            $persona = mysqli_fetch_assoc($rsP);
            mysqli_stmt_close($stmtP); 
            
            if ($persona) {
                $documentoModel = new DocumentoIdentidad();
                $listaDocumentoIdentidad = $documentoModel->getByPersonaId($persona['id']); 

                $registro = [
                    'id' => intval($persona['id']),
                    'documento_identidad' => $listaDocumentoIdentidad, 
                    'activo' => $persona['activo'] == 1 ? true : false
                ];
            }
            
            $con->closeConnection(); 
            
        } catch (\Throwable $th) {
            error_log("Error en Persona->getById: " . $th->getMessage());
             if (isset($con) && $con->getConnection()) $con->closeConnection();
            return null;
        }
        return $registro; 
    }
}
?>