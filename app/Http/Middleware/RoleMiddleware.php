<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        // Sekarang Auth::check() tidak akan merah lagi
        if (!Auth::check()) {
            return redirect('/login');
        }

        $userRole = strtolower(trim($request->user()->role));

        if ($userRole !== $role) {
            abort(403, 'Anda tidak memiliki akses ke halaman ini.');
        }

        return $next($request);
    }
}
