<?php
require "db.php";
$d = get_json();
$reporterId = (int)($d["reporter_id"] ?? 0);
$reportedId = (int)($d["reported_id"] ?? 0);
$callId = (int)($d["call_id"] ?? 0);
$reason = trim($d["reason"] ?? "Inappropriate behavior");
$blockOnly = (bool)($d["block_only"] ?? false);

if (!$reporterId || !$reportedId) respond(["error" => "Missing IDs"], 400);

// Always block so they never match again
$pdo->prepare("INSERT IGNORE INTO blocks (blocker_id, blocked_id) VALUES (?, ?)")
    ->execute([$reporterId, $reportedId]);

if (!$blockOnly) {
    $pdo->prepare("INSERT INTO reports (call_id, reporter_id, reported_id, reason) VALUES (?, ?, ?, ?)")
        ->execute([$callId, $reporterId, $reportedId, $reason]);
    $pdo->prepare("UPDATE users SET flag_count = flag_count + 1, status = IF(flag_count + 1 >= 5, 'suspended', status) WHERE id = ?")
        ->execute([$reportedId]);
}
respond(["success" => true]);