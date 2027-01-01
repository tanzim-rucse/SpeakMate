<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$host = getenv("DB_HOST") ?: "127.0.0.1";
$port = getenv("DB_PORT") ?: "3306";
$db_name = getenv("DB_NAME") ?: "speakmate";
$username = getenv("DB_USER") ?: "root";
$password = getenv("DB_PASS") !== false ? getenv("DB_PASS") : "root";

define("AGORA_APP_ID", getenv("AGORA_APP_ID") ?: "6f9b2d8ed60d46ba89afe81c37cc9150");
define("AGORA_APP_CERT", getenv("AGORA_APP_CERT") ?: "15b3f92bb777468cac78cf6dde7764d5");

try {
    $options = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION];
    if ($host !== "127.0.0.1" && $host !== "localhost") {
        $options[PDO::MYSQL_ATTR_SSL_CA] = "/etc/ssl/certs/ca-certificates.crt";
        $options[PDO::MYSQL_ATTR_SSL_VERIFY_SERVER_CERT] = false;
    }
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$db_name;charset=utf8mb4", $username, $password, $options);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "DB connection failed: " . $e->getMessage()]);
    exit;
}

function get_json() {
    return json_decode(file_get_contents("php://input"), true) ?? [];
}

function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function make_agora_token($roomId) {
    if (AGORA_APP_CERT === "YOUR_AGORA_APP_CERTIFICATE" || !file_exists(__DIR__ . "/agora/RtcTokenBuilder2.php")) {
        return "";
    }
    require_once __DIR__ . "/agora/RtcTokenBuilder2.php";
    return RtcTokenBuilder2::buildTokenWithUid(
        AGORA_APP_ID, AGORA_APP_CERT, $roomId, 0,
        RtcTokenBuilder2::ROLE_PUBLISHER, 3600, 3600
    );
}