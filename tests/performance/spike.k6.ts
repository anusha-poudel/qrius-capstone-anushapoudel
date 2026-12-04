import http from 'k6/http';
import { check, sleep } from 'k6';
import type { Options } from 'k6/options';
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
// Normal traffic of 5 visitors, a sudden jump to 50, held for 10 seconds, then back down
export const options: Options = {
  stages: [
    { duration: '5s', target: 5 },
    { duration: '5s', target: 50 },
    { duration: '10s', target: 50 },
    { duration: '5s', target: 0 }
  ],
  thresholds: {
    http_req_duration: ['p(99)<2000'],
    http_req_failed: ['rate<0.1']
  }
};
export default function () {
  const res = http.get(`${BASE_URL}/api/jobs?page=1&limit=10`);
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response has a jobs list': (r) => Array.isArray(r.json('jobs'))
  });
  sleep(1);
}