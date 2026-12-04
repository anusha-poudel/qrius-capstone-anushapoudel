import http from 'k6/http';
import { check, sleep } from 'k6';
import type { Options } from 'k6/options';
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const JSON_HEADERS = { 'Content-Type': 'application/json' };
export const options: Options = {
  scenarios: {
    login: {
      executor: 'ramping-vus',
      exec: 'login',
      stages: [{ duration: '5s', target: 5 }, { duration: '15s', target: 5 }, { duration: '5s', target: 0 }]
    },
    dashboard: {
      executor: 'ramping-vus',
      exec: 'viewApplications',
      stages: [{ duration: '5s', target: 5 }, { duration: '15s', target: 5 }, { duration: '5s', target: 0 }]
    }
  },
  thresholds: {
    'http_req_duration{scenario:login}': ['p(95)<1000'],
    'http_req_duration{scenario:dashboard}': ['p(95)<1000'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate==1']
  }
};
// Runs once before the test: the employer logs in and the token is shared with the dashboard scenario
export function setup() {
  const res = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({ email: 'sita@techcorp.com', password: 'Test@123' }), { headers: JSON_HEADERS });
  return { token: res.json('token') as string };
}
export function login() {
  const res = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({ email: 'ram@gmail.com', password: 'Test@123' }), { headers: JSON_HEADERS });
  check(res, {
    'login: status is 200': (r) => r.status === 200,
    'login: response has a token': (r) => typeof r.json('token') === 'string'
  });
  sleep(2);
}
export function viewApplications(data: { token: string }) {
  const res = http.get(`${BASE_URL}/api/applications`, { headers: { Authorization: `Bearer ${data.token}` } });
  check(res, {
    'dashboard: status is 200': (r) => r.status === 200,
    'dashboard: response has an applications list': (r) => Array.isArray(r.json('applications'))
  });
  sleep(2);
}