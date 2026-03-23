<?php
date_default_timezone_set('Asia/Tokyo');
header('Content-Type: application/json');

// エラー表示
error_reporting(E_ALL);
ini_set('display_errors', 1);

try {

    $data = json_decode(file_get_contents("php://input"), true);

    if (!$data) {
        throw new Exception("JSONが空です");
    }

    $winner = $data["winner"];
    $player1 = $data["player1"];
    $player2 = $data["player2"];
    $date = date("Y-m-d H:i:s");

    // ⭐ これが抜けてた！！
    $db = new PDO("sqlite:othello.db");
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $stmt = $db->prepare(
        "INSERT INTO scores (winner, player1, player2, date) VALUES (?, ?, ?, ?)"
    );

    $stmt->execute([$winner, $player1, $player2, $date]);

    echo json_encode(["status" => "ok"]);

} catch (Exception $e) {

    http_response_code(500);

    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
exit;
?>
