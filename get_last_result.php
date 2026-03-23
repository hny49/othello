<?php
date_default_timezone_set('Asia/Tokyo');
header('Content-Type: application/json');

try {

    $db = new PDO("sqlite:othello.db");
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $stmt = $db->query(
    "SELECT winner, player1, player2, date FROM scores ORDER BY date DESC LIMIT 1"
);

    $result = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($result) {
        echo json_encode($result, JSON_UNESCAPED_UNICODE);
    } else {
        echo json_encode([
            "winner" => "記録なし",
            "date" => null,
            "name" => null
        ], JSON_UNESCAPED_UNICODE);
    }

} catch (Exception $e) {

    http_response_code(500);

    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
exit;
?>
