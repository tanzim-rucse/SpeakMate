<?php
require "db.php";
$userId = (int)($_GET["user_id"] ?? 0);
if (!$userId) respond(["error" => "user_id required"], 400);

$stmt = $pdo->prepare("SELECT * FROM match_queue WHERE user_id = ?");
$stmt->execute([$userId]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$row) {
    respond(["status" => "idle"]);
}
if ($row["status"] === "matched") {
    $roomId = $row["room_id"];
    $cStmt = $pdo->prepare("SELECT id, user_a_id, user_b_id FROM calls WHERE room_id = ? ORDER BY id DESC LIMIT 1");
    $cStmt->execute([$roomId]);
    $call = $cStmt->fetch(PDO::FETCH_ASSOC);

    $partnerId = ($call["user_a_id"] == $userId) ? $call["user_b_id"] : $call["user_a_id"];
    $uStmt = $pdo->prepare("SELECT name, avatar_url FROM users WHERE id = ?");
    $uStmt->execute([$partnerId]);
    $pUser = $uStmt->fetch(PDO::FETCH_ASSOC);

    respond([
        "status" => "matched",
        "room_id" => $roomId,
        "call_id" => (int)$call["id"],
        "partner_id" => (int)$partnerId,
        "partner_name" => $pUser["name"] ?? "Partner",
        "partner_avatar" => $pUser["avatar_url"] ?? "",
        "agora_token" => make_agora_token($roomId)
    ]);
}

respond(["status" => "waiting"]);