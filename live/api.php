<?php
/* Live audience relay for "Say It Clearly".
   One shared state file (data/state.json). The presenter screen publishes what is on screen ("prompt"),
   phones join a team, answer, vote and send emoji; the presenter polls the results.
   Phones poll ?a=poll (cheap), the presenter polls ?a=results.
   Works cross-origin, so the presenter can run on localhost while the phones use the hosted site. */

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") exit;

$dir = __DIR__ . "/data";
if (!is_dir($dir) && !@mkdir($dir, 0775, true)) fail("Cannot create live/data on the server (folder permissions).");
$file = "$dir/state.json";

function out($x) { echo json_encode($x, JSON_UNESCAPED_UNICODE); exit; }
function fail($msg, $code = 500) { http_response_code($code); out(["error" => $msg]); }
function blank() {
  return ["rev" => 1, "session" => substr(md5(uniqid("", true)), 0, 8), "prompt" => ["kind" => "idle", "title" => "The lesson starts soon"],
          "teams" => ["Team A", "Team B", "Team C", "Team D"], "players" => new stdClass(), "answers" => new stdClass(),
          "reacts" => [], "reactId" => 0];
}
function clean($s, $max) { return mb_substr(trim(preg_replace('/\s+/u', " ", strip_tags((string)$s))), 0, $max); }

$a = $_GET["a"] ?? "poll";
$in = json_decode(file_get_contents("php://input"), true) ?: [];

/* read-only calls: no lock needed (the file is replaced atomically) */
if ($a === "poll" || $a === "results") {
  $s = is_file($file) ? json_decode(file_get_contents($file), true) : null;
  if (!$s) $s = blank();
  if ($a === "poll") {
    $pid = $_GET["pid"] ?? "";
    $me = $pid && isset($s["players"][$pid]) ? $s["players"][$pid] : null;
    $p = $s["prompt"]; $qid = $p["qid"] ?? "";
    $mine = ($me && $qid && isset($s["answers"][$qid][$pid])) ? ($s["answers"][$qid][$pid]["c"] ?? true) : null;
    out(["rev" => $s["rev"], "session" => $s["session"], "prompt" => $p, "teams" => $s["teams"], "me" => $me, "mine" => $mine,
         "players" => count((array)$s["players"])]);
  }
  $qid = $_GET["qid"] ?? "";
  $since = (int)($_GET["since"] ?? 0);
  out(["rev" => $s["rev"], "session" => $s["session"], "players" => (object)$s["players"],
       "answers" => $qid && isset($s["answers"][$qid]) ? (object)$s["answers"][$qid] : new stdClass(),
       "reacts" => array_values(array_filter($s["reacts"], fn($r) => $r["id"] > $since)), "reactId" => $s["reactId"]]);
}

/* writes: lock, read, change, write to a temp file, rename */
$lock = fopen("$dir/.lock", "c");
if (!$lock || !flock($lock, LOCK_EX)) fail("Lock failed");
$s = is_file($file) ? json_decode(file_get_contents($file), true) : null;
if (!$s) $s = blank();
$s["players"] = (array)$s["players"]; $s["answers"] = (array)$s["answers"];
$res = ["ok" => true];

switch ($a) {
  case "reset":   // presenter: new session, everyone has to join again
    $s = blank(); $s["players"] = []; $s["answers"] = [];
    if (!empty($in["teams"])) $s["teams"] = array_map(fn($t) => clean($t, 24), array_slice($in["teams"], 0, 8));
    if (!empty($in["prompt"])) $s["prompt"] = $in["prompt"];
    break;
  case "host":    // presenter: what is on screen now
    if (isset($in["prompt"])) $s["prompt"] = $in["prompt"];
    if (!empty($in["teams"])) $s["teams"] = array_map(fn($t) => clean($t, 24), array_slice($in["teams"], 0, 8));
    break;
  case "join":
    $name = clean($in["name"] ?? "", 20); $team = (int)($in["team"] ?? -1);
    if ($name === "" || $team < 0 || $team >= count($s["teams"])) fail("Pick a name and a team", 400);
    if (count($s["players"]) >= 300) fail("The room is full", 400);
    $pid = preg_match('/^[a-z0-9]{6,16}$/', $in["pid"] ?? "") ? $in["pid"] : substr(md5(uniqid("", true)), 0, 10);
    $s["players"][$pid] = ["name" => $name, "team" => $team];
    $res = ["ok" => true, "pid" => $pid, "session" => $s["session"]];
    break;
  case "answer":  // quiz: the first answer counts; vote: you can change your mind
    $pid = $in["pid"] ?? ""; $qid = $in["qid"] ?? ""; $c = (int)($in["c"] ?? -1);
    $p = $s["prompt"];
    if (!isset($s["players"][$pid])) fail("Join first", 400);
    if (($p["qid"] ?? "") !== $qid || empty($p["open"])) fail("This question is closed", 409);
    if ($c < 0 || $c >= count($p["options"] ?? [])) fail("Bad option", 400);
    if (!isset($s["answers"][$qid])) $s["answers"][$qid] = [];
    if ($p["kind"] === "quiz" && isset($s["answers"][$qid][$pid])) { $res = ["ok" => true, "locked" => true]; break; }
    $s["answers"][$qid][$pid] = ["c" => $c, "t" => round(microtime(true) * 1000), "team" => $s["players"][$pid]["team"]];
    break;
  case "submit":  // write rounds (Inbox Rescue): a phone sends its rewritten email; sending again replaces it
    $pid = $in["pid"] ?? ""; $qid = $in["qid"] ?? "";
    $p = $s["prompt"];
    if (!isset($s["players"][$pid])) fail("Join first", 400);
    if (($p["kind"] ?? "") !== "write" || ($p["qid"] ?? "") !== $qid || empty($p["open"])) fail("This round is closed", 409);
    $text = mb_substr(trim(str_replace("\r", "", strip_tags((string)($in["text"] ?? "")))), 0, 3000);
    if ($text === "") fail("Write your email first", 400);
    if (!isset($s["answers"][$qid])) $s["answers"][$qid] = [];
    $s["answers"][$qid][$pid] = ["text" => $text, "t" => round(microtime(true) * 1000), "team" => $s["players"][$pid]["team"], "name" => $s["players"][$pid]["name"]];
    break;
  case "react":
    $pid = $in["pid"] ?? "";
    if (!isset($s["players"][$pid])) fail("Join first", 400);
    $e = clean($in["e"] ?? "", 8);
    if ($e === "") fail("No emoji", 400);
    $s["reactId"]++;
    $s["reacts"][] = ["id" => $s["reactId"], "e" => $e, "team" => $s["players"][$pid]["team"], "name" => $s["players"][$pid]["name"]];
    $s["reacts"] = array_slice($s["reacts"], -40);
    break;
  default:
    fail("Unknown action", 400);
}
$s["rev"]++;
$s["players"] = (object)$s["players"]; $s["answers"] = (object)$s["answers"];
$tmp = "$file." . getmypid();
file_put_contents($tmp, json_encode($s, JSON_UNESCAPED_UNICODE));
rename($tmp, $file);
flock($lock, LOCK_UN);
out($res);
