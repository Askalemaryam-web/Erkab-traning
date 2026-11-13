<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/bootstrap.php';

if (current_user() !== null) {
    redirect(dashboard_path(current_user()['role']));
}

$errors = [];
$fullName = '';
$email = '';
$phone = '';
$role = 'customer';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fullName = trim((string) ($_POST['full_name'] ?? ''));
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    $phone = trim((string) ($_POST['phone'] ?? ''));
    $role = (string) ($_POST['role'] ?? 'customer');
    $password = (string) ($_POST['password'] ?? '');
    $passwordConfirmation = (string) ($_POST['password_confirmation'] ?? '');

    if (!verify_csrf_token()) {
        $errors[] = 'Your form session expired. Please try again.';
    }
    if ($fullName === '' || text_length($fullName) > 120) {
        $errors[] = 'Enter your name using no more than 120 characters.';
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) {
        $errors[] = 'Enter a valid email address.';
    }
    if (strlen($phone) > 30) {
        $errors[] = 'Your phone number must be 30 characters or fewer.';
    }
    if (!in_array($role, ['customer', 'collector', 'company'], true)) {
        $errors[] = 'Choose a valid account type.';
    }
    if (strlen($password) < 12 || strlen($password) > 72) {
        $errors[] = 'Use a password between 12 and 72 characters.';
    }
    if ($password !== $passwordConfirmation) {
        $errors[] = 'The password confirmation does not match.';
    }

    if ($errors === []) {
        try {
            $statement = db()->prepare(
                'INSERT INTO users (full_name, email, phone, role, password_hash) VALUES (:full_name, :email, :phone, :role, :password_hash)'
            );
            $statement->execute([
                'full_name' => $fullName,
                'email' => $email,
                'phone' => $phone !== '' ? $phone : null,
                'role' => $role,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
            ]);

            session_regenerate_id(true);
            $_SESSION['user'] = [
                'id' => (int) db()->lastInsertId(),
                'full_name' => $fullName,
                'email' => $email,
                'role' => $role,
            ];
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
            redirect(dashboard_path($role));
        } catch (PDOException $exception) {
            if ($exception->getCode() === '23000') {
                $errors[] = 'An account with that email address already exists.';
            } else {
                error_log('WastLink registration failed: ' . $exception->getMessage());
                $errors[] = 'We could not create your account right now. Please try again later.';
            }
        }
    }
}

render_auth_header('Create your account', 'Join the WastLink community. Choose the account type that best describes you.');
?>
<?php if ($errors !== []): ?>
  <div class="auth-alert auth-alert-error" role="alert">
    <ul class="auth-error-list">
      <?php foreach ($errors as $error): ?><li><?= e($error) ?></li><?php endforeach; ?>
    </ul>
  </div>
<?php endif; ?>
<form class="auth-form" method="post" action="<?= e(app_url('/auth/register.php')) ?>">
  <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
  <label for="full_name">Full name</label>
  <input id="full_name" name="full_name" type="text" autocomplete="name" maxlength="120" value="<?= e($fullName) ?>" required>
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" autocomplete="email" maxlength="190" value="<?= e($email) ?>" required>
  <label for="phone">Phone number <span class="field-optional">(optional)</span></label>
  <input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="30" value="<?= e($phone) ?>">
  <label for="role">I am a</label>
  <select id="role" name="role" required>
    <option value="customer" <?= $role === 'customer' ? 'selected' : '' ?>>Customer — I need waste collection</option>
    <option value="collector" <?= $role === 'collector' ? 'selected' : '' ?>>Collector — I collect waste</option>
    <option value="company" <?= $role === 'company' ? 'selected' : '' ?>>Company — I work with recyclable materials</option>
  </select>
  <label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="new-password" minlength="12" maxlength="72" required>
  <p class="field-help">Use at least 12 characters.</p>
  <label for="password_confirmation">Confirm password</label>
  <input id="password_confirmation" name="password_confirmation" type="password" autocomplete="new-password" minlength="12" maxlength="72" required>
  <button class="button button-green auth-submit" type="submit">Create account <span aria-hidden="true">→</span></button>
</form>
<p class="auth-switch">Already registered? <a href="<?= e(app_url('/auth/login.php')) ?>">Sign in</a></p>
<?php render_auth_footer(); ?>
