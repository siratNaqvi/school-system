<?php

namespace App\Services;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Exception;

class JwtService
{
    private $key;

    public function __construct()
    {
        $this->key = env('JWT_SECRET', 'fallback_secret_key');
    }

    public function generateToken($user)
    {
        $payload = [
            'iss' => "school-system",
            'iat' => time(),
            'exp' => time() + (60 * 60 * 24), // 24 Hours
            'sub' => $user->id,
            'role' => $user->role
        ];

        return JWT::encode($payload, $this->key, 'HS256');
    }

    public function validateToken($token)
    {
        try {
            return JWT::decode($token, new Key($this->key, 'HS256'));
        } catch (Exception $e) {
            return null;
        }
    }
}