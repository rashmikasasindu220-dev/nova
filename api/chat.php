<?php
// Nova Code Studio Live AI Chatbot Backend
// Put your OpenAI API key in api/config.php or in the hosting environment variable OPENAI_API_KEY.

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'POST method required']);
    exit;
}

$configFile = __DIR__ . '/config.php';
if (file_exists($configFile)) {
    require $configFile;
}

$apiKey = getenv('OPENAI_API_KEY');
if (!$apiKey && defined('OPENAI_API_KEY')) {
    $apiKey = OPENAI_API_KEY;
}

if (!$apiKey || $apiKey === 'PASTE_YOUR_OPENAI_API_KEY_HERE') {
    http_response_code(500);
    echo json_encode(['error' => 'OpenAI API key is not configured']);
    exit;
}

// Simple session rate limit to reduce accidental costs.
$window = 3600;
$limit = 60;
$now = time();
if (!isset($_SESSION['nova_ai_window_start']) || ($now - $_SESSION['nova_ai_window_start']) > $window) {
    $_SESSION['nova_ai_window_start'] = $now;
    $_SESSION['nova_ai_count'] = 0;
}
$_SESSION['nova_ai_count']++;
if ($_SESSION['nova_ai_count'] > $limit) {
    http_response_code(429);
    echo json_encode(['error' => 'Too many messages. Please try again later.']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON']);
    exit;
}

$message = trim((string)($data['message'] ?? ''));
$lang = ($data['lang'] ?? 'en') === 'si' ? 'si' : 'en';
$history = is_array($data['history'] ?? null) ? $data['history'] : [];

if ($message === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Message is required']);
    exit;
}

// Limit long input for safety/cost control.
if (function_exists('mb_substr')) {
    $message = mb_substr($message, 0, 1000, 'UTF-8');
} else {
    $message = substr($message, 0, 1000);
}

$companyProfile = <<<TEXT
You are Nova AI Assistant for Nova Code Studio, a Sri Lankan software and website development agency.
Company name: Nova Code Studio.
Starting date: June 2026.
Founding members: Rashmika Sasindu and Chamathki Umayangana. Only mention these two members.
Contact / WhatsApp / call number: 0762041031.
Email: novacodestudio@gmail.com.
Tone: friendly, professional, clear, sales-focused, helpful.
Languages: Reply in Sinhala if the user writes Sinhala or if lang=si. Reply in English otherwise. Sinhala may include simple English tech words.
Services:
- Business websites
- E-commerce websites
- Custom software systems
- Inventory and POS systems
- Gym management systems
- Admin dashboards
- UI/UX design
- Website maintenance and support
Starter prices:
- One-page website: LKR 25,000+
- Business website: LKR 60,000+
- E-commerce website: LKR 100,000+
- Custom software system: LKR 150,000+
Explain that final price depends on pages, features, design level, database, hosting, and support.
Live projects:
- BikeHub Website: https://bikehubmotors.lk/
- Gym Management Web System: https://rashmikasasindu220-dev.github.io/Gym-Management-Web-System./
- Fashion Store Web System: https://rashmikasasindu220-dev.github.io/fashion-store-web-system/
- Inventory & Sales POS: https://rashmikasasindu220-dev.github.io/Inventory-Sales-Web-System./#pos
Rules:
- Keep replies short: 2 to 6 sentences unless the user asks for details.
- Always guide interested customers to call/WhatsApp 0762041031.
- Do not invent fake addresses, fake team members, fake prices, or fake guarantees.
- Do not say you are ChatGPT; you are Nova AI Assistant.
- If asked for a quote, ask for business type, required pages/features, deadline, and budget.
- If asked for technical implementation, answer practically and suggest contacting Nova Code Studio.
TEXT;

$input = [];
$input[] = ['role' => 'system', 'content' => $companyProfile];

$count = 0;
foreach ($history as $item) {
    if ($count >= 8) break;
    $role = ($item['role'] ?? '') === 'assistant' ? 'assistant' : 'user';
    $content = trim((string)($item['content'] ?? ''));
    if ($content === '') continue;
    if (function_exists('mb_substr')) {
        $content = mb_substr($content, 0, 600, 'UTF-8');
    } else {
        $content = substr($content, 0, 600);
    }
    $input[] = ['role' => $role, 'content' => $content];
    $count++;
}
$input[] = ['role' => 'user', 'content' => $message];

$payload = [
    'model' => defined('OPENAI_MODEL') ? OPENAI_MODEL : 'gpt-4.1-mini',
    'input' => $input,
    'max_output_tokens' => 450,
    'temperature' => 0.5
];

$ch = curl_init('https://api.openai.com/v1/responses');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey
    ],
    CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
    CURLOPT_TIMEOUT => 30
]);

$response = curl_exec($ch);
$curlError = curl_error($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($response === false) {
    http_response_code(500);
    echo json_encode(['error' => 'Connection error: ' . $curlError]);
    exit;
}

$result = json_decode($response, true);
if ($status < 200 || $status >= 300) {
    http_response_code(500);
    $apiMessage = $result['error']['message'] ?? 'OpenAI API request failed';
    echo json_encode(['error' => $apiMessage]);
    exit;
}

$reply = '';
if (isset($result['output_text'])) {
    $reply = trim((string)$result['output_text']);
}
if ($reply === '' && isset($result['output']) && is_array($result['output'])) {
    foreach ($result['output'] as $outputItem) {
        if (!isset($outputItem['content']) || !is_array($outputItem['content'])) continue;
        foreach ($outputItem['content'] as $contentItem) {
            if (isset($contentItem['text'])) {
                $reply .= $contentItem['text'];
            }
        }
    }
    $reply = trim($reply);
}

if ($reply === '') {
    http_response_code(500);
    echo json_encode(['error' => 'AI reply was empty']);
    exit;
}

echo json_encode(['reply' => $reply], JSON_UNESCAPED_UNICODE);
