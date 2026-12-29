<?php
require "db.php";
$d = get_json();

$name = trim($d["name"] ?? "");
$email = trim($d["email"] ?? "");
$pass = $d["password"] ?? "";
$level = $d["level"] ?? "beginner";
$gender = $d["gender"] ?? "male";
$genderPref = $d["gender_pref"] ?? "anyone";

if (!$name || !$email || !$pass) {
    respond(["error" => "Name, email and password are required"], 400);
}

$hash = password_hash($pass, PASSWORD_DEFAULT);
try {
    $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash, level, gender, gender_pref) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$name, $email, $hash, $level, $gender, $genderPref]);
    respond([
        "success" => true,
        "user" => [
            "id" => (int)$pdo->lastInsertId(),
            "name" => $name,
            "email" => $email,
            "level" => $level,
            "gender" => $gender,
            "gender_pref" => $genderPref
        ]
    ]);
} catch (PDOException $e) {
    respond(["error" => "Email already exists"], 409);
}