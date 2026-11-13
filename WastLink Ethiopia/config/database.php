<?php
declare(strict_types=1);

function db(): PDO
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $host = getenv('WASTLINK_DB_HOST') ?: '127.0.0.1';
    $port = getenv('WASTLINK_DB_PORT') ?: '3306';
    $database = getenv('WASTLINK_DB_NAME') ?: 'wastlink_ethiopia';
    $username = getenv('WASTLINK_DB_USER') ?: 'root';
    $password = getenv('WASTLINK_DB_PASSWORD');
    if ($password === false) {
        $password = '';
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $host,
        $port,
        $database
    );

    $connection = new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $connection;
}
