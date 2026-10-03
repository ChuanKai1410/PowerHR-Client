export function loginErrorMessage(failure) {
    if (failure?.status === 'FETCH_ERROR') return 'Unable to reach the server. Please try again.';
    if (failure?.status === 'TIMEOUT_ERROR') return 'The request timed out. Please try again.';
    if (failure?.status === 400) return 'Check your email and password.';
    if (failure?.status === 401) {
        return failure?.data?.error === 'Account not activated' ? 'Account not activated' : 'Invalid email or password';
    }
    if (failure?.status === 429) return 'Too many attempts. Please try again later.';
    return 'Unable to sign in. Please try again.';
}
