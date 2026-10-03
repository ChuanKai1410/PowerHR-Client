import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loginErrorMessage } from '../src/features/auth/loginError.js';

for (const [name, failure, expected] of [
    ['credentials', { status: 401, data: { error: 'Invalid email or password' } }, 'Invalid email or password'],
    ['inactive', { status: 401, data: { error: 'Account not activated' } }, 'Account not activated'],
    [
        'validation',
        { status: 400, data: { error: 'Bad Request', message: 'body/password is required' } },
        'Check your email and password.',
    ],
    [
        'network',
        { status: 'FETCH_ERROR', error: 'private network information' },
        'Unable to reach the server. Please try again.',
    ],
    ['timeout', { status: 'TIMEOUT_ERROR' }, 'The request timed out. Please try again.'],
    ['rate limit', { status: 429 }, 'Too many attempts. Please try again later.'],
    [
        'internal details',
        { status: 500, data: { error: 'private database details' } },
        'Unable to sign in. Please try again.',
    ],
    [
        'HTML response',
        { status: 'PARSING_ERROR', data: '<html>private details</html>' },
        'Unable to sign in. Please try again.',
    ],
    ['unknown failure', null, 'Unable to sign in. Please try again.'],
]) {
    test(name, () => assert.equal(loginErrorMessage(failure), expected));
}
