<?php
require "db.php";

$userId = 0;
$dir = __DIR__ . "/uploads";
if (!is_dir($dir)) {
    @mkdir($dir, 0777, true);
}

$d = get_json();
if (!empty($d["user_id"]) && !empty($d["image_base64"])) {
    $userId = (int)$d["user_id"];
    $raw = preg_replace('#^data:image/\w+;base64,#i', '', $d["image_base64"]);
    $bytes = base64_decode($raw);
    if ($bytes === false || strlen($bytes) === 0) {
        respond(["error" => "Invalid image data"], 400);
    }
    $filename = "avatar_" . $userId . "_" . time() . ".jpg";
    $dest = $dir . "/" . $filename;
    if (file_put_contents($dest, $bytes) === false) {
        respond(["error" => "Could not save file in uploads/"], 500);
    }
} elseif (!empty($_POST["user_id"]) && !empty($_FILES["avatar"])) {
    $userId = (int)$_POST["user_id"];
    $file = $_FILES["avatar"];
    if ($file["error"] !== UPLOAD_ERR_OK) {
        respond(["error" => "Upload error code: " . $file["error"]], 400);
    }
    $filename = "avatar_" . $userId . "_" . time() . ".jpg";
    $dest = $dir . "/" . $filename;
    if (!move_uploaded_file($file["tmp_name"], $dest)) {
        respond(["error" => "Could not move uploaded file"], 500);
    }
} else {
    respond(["error" => "user_id and image are required"], 400);
}

$avatarUrl = "/uploads/" . $filename;
$pdo->prepare("UPDATE users SET avatar_url = ? WHERE id = ?")->execute([$avatarUrl, $userId]);

respond(["success" => true, "avatar_url" => $avatarUrl]);
