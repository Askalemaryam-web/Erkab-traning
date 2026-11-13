<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/bootstrap.php';
$user = require_auth();

$roleDetails = [
    'customer' => ['Customer dashboard', 'Your account is ready. Waste collection requests will be available here in the next development stage.'],
    'collector' => ['Collector dashboard', 'Your account is ready. Collection job management will be available here in the next development stage.'],
    'company' => ['Company dashboard', 'Your account is ready. Recyclable material listings will be available here in the next development stage.'],
    'admin' => ['Admin dashboard', 'Administrator access is enabled. Management and reporting tools will be added in a later development stage.'],
];
$details = $roleDetails[$user['role']] ?? ['Dashboard', 'Your account is active.'];
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f6f8f2">
  <title><?= e($details[0]) ?> | WastLink Ethiopia</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="<?= e(app_url('/assets/css/style.css')) ?>">
</head>
<body class="dashboard-page">
  <header class="site-header">
    <nav class="navbar">
      <div class="container dashboard-nav">
        <a class="brand" href="<?= e(app_url('/index.html')) ?>" aria-label="WastLink Ethiopia home">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none"><path d="M20 4.5 34 12.6v14.8L20 35.5 6 27.4V12.6L20 4.5Z" stroke="currentColor" stroke-width="2.5"/><path d="m13.3 18.1 3.4 3.5 9.8-9.2M26.6 21.9l-3.4-3.5-9.8 9.2" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </span>
          <span class="brand-name">Wast<span>Link</span><small>ETHIOPIA</small></span>
        </a>
        <form method="post" action="<?= e(app_url('/auth/logout.php')) ?>">
          <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
          <button class="button button-small button-dark" type="submit">Sign out <span aria-hidden="true">↗</span></button>
        </form>
      </div>
    </nav>
  </header>
  <main class="dashboard-main">
    <section class="dashboard-card">
      <p class="eyebrow"><span class="eyebrow-dot"></span> <?= e(ucfirst($user['role'])) ?> account</p>
      <h1><?= e($details[0]) ?></h1>
      <p class="dashboard-welcome">Welcome, <strong><?= e($user['full_name']) ?></strong>.</p>
      <p class="dashboard-description"><?= e($details[1]) ?></p>
      <div class="dashboard-account">
        <span>Signed in as</span>
        <strong><?= e($user['email']) ?></strong>
      </div>
      <a class="text-link text-link-green" href="<?= e(app_url('/index.html')) ?>">Return to WastLink home <span aria-hidden="true">→</span></a>
    </section>
  </main>
</body>
</html>
