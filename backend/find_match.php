<?php
require "db.php";
$d = get_json();

$userId = (int)($d["user_id"] ?? 0);
$level = $d["level"] ?? "beginner";
$gender = $d["gender"] ?? "male";
$genderPref = $d["gender_pref"] ?? "anyone";

if (!$userId) respond(["error" => "user_id required"], 400);

// Remove old queue entry for this user
$pdo->prepare("DELETE FROM match_queue WHERE user_id = ?")->execute([$userId]);

// Look for compatible waiting partner (same level, mutual gender preference, not blocked)
$sql = "
  SELECT mq.*, u.name AS partner_name, u.avatar_url AS partner_avatar
  FROM match_queue mq
  JOIN users u ON u.id = mq.user_id
  WHERE mq.user_id != ?
    AND mq.status = 'waiting'
    AND mq.level = ?
    AND (? = 'anyone' OR mq.gender = ?)
    AND (mq.gender_pref = 'anyone' OR mq.gender_pref = ?)
    AND NOT EXISTS (
      SELECT 1 FROM blocks b
      WHERE (b.blocker_id = ? AND b.blocked_id = mq.user_id)
         OR (b.blocker_id = mq.user_id AND b.blocked_id = ?)
    )
  ORDER BY mq.joined_at ASC
  LIMIT 1
";
$stmt = $pdo->prepare($sql);
$stmt->execute([$userId, $level, $genderPref, $genderPref, $gender, $userId, $userId]);
$partner = $stmt->fetch(PDO::FETCH_ASSOC);

if ($partner) {
    $roomId = "room_" . bin2hex(random_bytes(5));

    // Insert my matched row & update partner row
    $pdo->prepare("INSERT INTO match_queue (user_id, level, gender, gender_pref, status, room_id) VALUES (?, ?, ?, ?, 'matched', ?)")
        ->execute([$userId, $level, $gender, $genderPref, $roomId]);
    $pdo->prepare("UPDATE match_queue SET status = 'matched', room_id = ? WHERE user_id = ?")
        ->execute([$roomId, $partner["user_id"]]);

    // Log call
    $pdo->prepare("INSERT INTO calls (room_id, user_a_id, user_b_id) VALUES (?, ?, ?)")
        ->execute([$roomId, $userId, $partner["user_id"]]);
    $callId = (int)$pdo->lastInsertId();

    respond([
        "status" => "matched",
        "room_id" => $roomId,
        "call_id" => $callId,
        "partner_id" => (int)$partner["user_id"],
        "partner_name" => $partner["partner_name"],
        "partner_avatar" => $partner["partner_avatar"] ?? "",
        "agora_token" => make_agora_token($roomId)
    ]);
} else {
    $pdo->prepare("INSERT INTO match_queue (user_id, level, gender, gender_pref, status) VALUES (?, ?, ?, ?, 'waiting')")
        ->execute([$userId, $level, $gender, $genderPref]);
    respond(["status" => "waiting"]);
}