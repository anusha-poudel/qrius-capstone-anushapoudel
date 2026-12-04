import http from 'k6/http';
import { check, sleep } from 'k6';
import type { Options } from 'k6/options';
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
// Visitors browse the job list with a mix of plain, filtered and keyword searches
const JOB_LIST_URLS = [
  '/api/jobs?page=1&limit=10',
  '/api/jobs?location=Lalitpur',
  '/api/jobs?search=QA',
  '/api/jobs?job_type=internship'
];
export const options: Options = {
  scenarios: {
    jobs: {
      executor: 'ramping-vus',
      exec: 'listJobs',
      stages: [{ duration: '5s', target: 10 }, { duration: '20s', target: 10 }, { duration: '5s', target: 0 }]
    },
    stats: {
      executor: 'ramping-vus',
      exec: 'homepageStats',
      stages: [{ duration: '5s', target: 20 }, { duration: '20s', target: 20 }, { duration: '5s', target: 0 }]
    }
  },
  thresholds: {
    'http_req_duration{scenario:jobs}': ['p(95)<500'],
    'http_req_duration{scenario:stats}': ['p(95)<300'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate==1']
  }
};
export function listJobs() {
  const url = JOB_LIST_URLS[Math.floor(Math.random() * JOB_LIST_URLS.length)];
  const res = http.get(`${BASE_URL}${url}`);
  check(res, {
    'jobs: status is 200': (r) => r.status === 200,
    'jobs: response has a jobs list': (r) => Array.isArray(r.json('jobs'))
  });
  sleep(1);
}
export function homepageStats() {
  const res = http.get(`${BASE_URL}/api/stats`);
  check(res, {
    'stats: status is 200': (r) => r.status === 200,
    'stats: response has the open job count': (r) => typeof r.json('open_jobs') === 'number'
  });
  sleep(1);
}