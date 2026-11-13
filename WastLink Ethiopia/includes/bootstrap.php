<?php
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    $isHttps = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_set_cookie_params([
        'httponly' => true,
        'secure' => $isHttps,
        'samesite' => 'Lax',
        'path' => '/',
    ]);
    session_start();
}

$scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '');
$basePath = preg_replace(
    '#/(?:auth|dashboard|customer|collector|company|admin)/[^/]*$#',
    '',
    $scriptName
);
if (!is_string($basePath)) {
    $basePath = '';
}
define('APP_BASE_PATH', rtrim($basePath, '/'));

require_once __DIR__ . '/../config/database.php';

function app_url(string $path): string
{
    return APP_BASE_PATH . '/' . ltrim($path, '/');
}

function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function text_length(string $value): int
{
    $matched = preg_match_all('/./us', $value);
    return $matched === false ? PHP_INT_MAX : $matched;
}

function csrf_token(): string
{
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['csrf_token'];
}

function verify_csrf_token(): bool
{
    $submittedToken = $_POST['csrf_token'] ?? '';
    return is_string($submittedToken)
        && isset($_SESSION['csrf_token'])
        && hash_equals($_SESSION['csrf_token'], $submittedToken);
}

function set_flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function take_flash(): ?array
{
    if (!isset($_SESSION['flash']) || !is_array($_SESSION['flash'])) {
        return null;
    }

    $flash = $_SESSION['flash'];
    unset($_SESSION['flash']);
    return $flash;
}

function redirect(string $path): void
{
    header('Location: ' . app_url($path), true, 303);
    exit;
}

function current_user(): ?array
{
    return isset($_SESSION['user']) && is_array($_SESSION['user'])
        ? $_SESSION['user']
        : null;
}

function require_auth(): array
{
    $user = current_user();
    if ($user === null) {
        set_flash('error', 'Please sign in to continue.');
        redirect('/auth/login.php');
    }

    return $user;
}

function dashboard_path(string $role): string
{
    return match ($role) {
        'customer' => '/dashboard/index.php',
        'collector' => '/dashboard/index.php',
        'company' => '/dashboard/index.php',
        'admin' => '/dashboard/index.php',
        default => '/auth/login.php',
    };
}

function render_auth_header(string $title, string $description): void
{
    $flash = take_flash();
    ?>
    <!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="theme-color" content="#f6f8f2">
      <title><?= e($title) ?> | WastLink Ethiopia</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
      <link rel="stylesheet" href="<?= e(app_url('/assets/css/style.css')) ?>">
    </head>
    <body class="auth-page">
      <header class="site-header">
        <nav class="navbar" aria-label="Main navigation">
          <div class="container">
            <a class="brand" href="<?= e(app_url('/index.html')) ?>" aria-label="WastLink Ethiopia home">
              <span class="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 40 40" fill="none"><path d="M20 4.5 34 12.6v14.8L20 35.5 6 27.4V12.6L20 4.5Z" stroke="currentColor" stroke-width="2.5"/><path d="m13.3 18.1 3.4 3.5 9.8-9.2M26.6 21.9l-3.4-3.5-9.8 9.2" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </span>
              <span class="brand-name">Wast<span>Link</span><small>ETHIOPIA</small></span>
            </a>
            <a class="auth-home-link" href="<?= e(app_url('/index.html')) ?>">Back to home <span aria-hidden="true">↗</span></a>
          </div>
        </nav>
      </header>
      <main class="auth-main">
        <section class="auth-card" aria-labelledby="auth-title">
          <p class="eyebrow"><span class="eyebrow-dot"></span> WastLink Ethiopia</p>
          <h1 id="auth-title"><?= e($title) ?></h1>
          <p class="auth-description"><?= e($description) ?></p>
          <?php if ($flash !== null): ?>
            <div class="auth-alert <?= $flash['type'] === 'success' ? 'auth-alert-success' : 'auth-alert-error' ?>" role="alert"><?= e((string) $flash['message']) ?></div>
          <?php endif; ?>
    <?php
}

function render_auth_footer(): void
{
    ?>
        </section>
      </main>
      <footer class="auth-footer">Connecting Communities for Cleaner Cities.</footer>
    </body>
    </html>
    <?php
}
