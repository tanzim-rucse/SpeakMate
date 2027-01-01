<?php
require "db.php";
$d = get_json();

$callId = (int)($d["call_id"] ?? 0);
$raterId = (int)($d["rater_id"] ?? 0);
$ratedId = (int)($d["rated_user_id"] ?? 0);
$score = (int)($d["score"] ?? 5);
$tags = trim($d["tags"] ?? "");

if (!$callId || !$raterId || !$ratedId) {
    respond(["error" => "call_id, rater_id, and rated_user_id are required"], 400);
}
if ($score < 1 || $score > 5) {
    $score = 5;
}

$stmt = $pdo->prepare("INSERT INTO ratings (call_id, rater_id, rated_user_id, score, tags) VALUES (?, ?, ?, ?, ?)");
$stmt->execute([$callId, $raterId, $ratedId, $score, $tags]);







respond(["success" => true]);
