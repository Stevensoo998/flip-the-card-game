<?php

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $name  = $_POST["name"] ?? "";
    $phone = $_POST["phone"] ?? "";
    $score = $_POST["score"] ?? "";
    $level = $_POST["level"] ?? "";

    require_once 'config.php';

$apiKey = GOOGLE_API_KEY;
$googleAppsScriptURL = GOOGLE_APPS_SCRIPT_URL;

    $postData = http_build_query([
        "name"  => $name,
        "phone" => $phone,
        "score" => $score,
        "level" => $level
    ]);

    $ch = curl_init();
   curl_setopt($ch, CURLOPT_URL, $googleAppsScriptURL);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

    $response = curl_exec($ch);

    if (curl_errno($ch)) {
        echo json_encode(["success" => false, "error" => curl_error($ch)]);
    } else {
        echo json_encode(["success" => true]);
    }

    curl_close($ch);
}
?>
