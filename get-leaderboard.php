<?php
header('Content-Type: application/json');

require_once 'config.php';

$googleAppsScriptURL = GOOGLE_APPS_SCRIPT_URL;

// Fetch data from Google Apps Script
$response = file_get_contents($googleAppsScriptURL);

// Output the response
echo $response ?: json_encode([]);
?>
