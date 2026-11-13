<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/bootstrap.php';

if (current_user() !== null) {
    redirect(dashboard_path(current_user()['role']));
}

$error = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    $password = (string) ($_POST['password'] ?? '');

    if (!verify_csrf_token()) {
        $error = 'Your form session expired. Please refresh the page and try again.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
        $error = 'Enter a valid email address and password.';
    } else {
        try {
            $statement = db()->prepare(
                'SELECT id, full_name, email, role, password_hash, is_active FROM users WHERE email = :email LIMIT 1'
            );
            $statement->execute(['email' => $email]);
            $user = $statement->fetch();

            if (
                !is_array($user)
                || !(bool) $user['is_active']
                || !password_verify($password, $user['password_hash'])
            ) {
                $error = 'The email or password is incorrect.';
            } else {
                if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
                    $rehash = db()->prepare('UPDATE users SET password_hash = :password_hash WHERE id = :id');
                    $rehash->execute([
                        'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                        'id' => $user['id'],
                    ]);
                }

                session_regenerate_id(true);
                $_SESSION['user'] = [
                    'id' => (int) $user['id'],
                    'full_name' => $user['full_name'],
                    'email' => $user['email'],
                    'role' => $user['role'],
                ];
                $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
                redirect(dashboard_path($user['role']));
            }
        } catch (PDOException $exception) {
            error_log('WastLink login failed: ' . $exception->getMessage());
            $error = 'Sign in is temporarily unavailable. Please try again later.';
        }
    }
}

render_auth_header('Welcome back', 'Sign in to your WastLink account.');
?>
<?php if ($error !== ''): ?>
  <div class="auth-alert auth-alert-error" role="alert"><?= e($error) ?></div>
<?php endif; ?>
<form class="auth-form" method="post" action="<?= e(app_url('/auth/login.php')) ?>">
  <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" maxlength="190" value="<?= e($email) ?>" required>
  <label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required>
  <button class="button button-green auth-submit" type="submit">Sign in <span aria-hidden="true">→</span></button>
</form>
<p class="auth-switch">New to WastLink? <a href="<?= e(app_url('/auth/register.php')) ?>">Create an account</a></p>
<?php render_auth_footer(); ?>
