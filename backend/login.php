<?php
require "db.php";
$d = get_json();

$email = trim($d["email"] ?? "");
$pass = $d["password"] ?? "";

$stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($pass, $user["password_hash"])) {
    respond(["error" => "Invalid email or password"], 401);
}
if ($user["status"] === "suspended") {
    respond(["error" => "Account temporarily suspended due to reports"], 403);
}

unset($user["password_hash"]);
respond(["success" => true, "user" => $user]);