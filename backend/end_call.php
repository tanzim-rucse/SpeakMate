<?php
require "db.php";
$d = get_json();
$userId = (int)($d["user_id"] ?? 0);
$callId = (int)($d["call_id"] ?? 0);
$duration = (int)($d["duration_sec"] ?? 0);

if ($userId) {
    $pdo->prepare("DELETE FROM match_queue WHERE user_id = ?")->execute([$userId]);
}
if ($callId) {
    $pdo->prepare("UPDATE calls SET status = 'ended', duration_sec = ? WHERE id = ?")->execute([$duration, $callId]);
}
respond(["success" => true]);