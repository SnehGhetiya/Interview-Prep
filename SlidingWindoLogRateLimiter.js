// Problem Statement: Design a RateLimiter  that tracks API requests per organization. It should:

// Allow a maximum of N requests in a sliding window of T seconds.
// allow(orgId, timestamp) returns true if the request is allowed, false otherwise.

// Example:
// const limiter = new RateLimiter(3, 10); // 3 requests per 10 seconds

// limiter.allow("org_123", 1);   // true  (1st request)
// limiter.allow("org_123", 2);   // true  (2nd request)
// limiter.allow("org_123", 8);   // true  (3rd request)
// limiter.allow("org_123", 9);   // false (4th request within 10s window)
// limiter.allow("org_123", 12);  // true  (request at t=1 is now outside window)
// limiter.allow("org_456", 12);  // true  (different org, fresh window)

// Solution

class RateLimiter {
  constructor(totalReq, timeLimit) {
    this.totalReq = totalReq;
    this.timeLimit = timeLimit;

    // Map to store an array (queue) of timestamps for each organization
    // Key: orgName (string), Value: timestamps (number[])
    this.windowMap = new Map();
  }

  allow(orgName, timestamp) {
    // 1. Initialize the organization in the map if it doesn't exist
    if (!this.windowMap.has(orgName)) {
      this.windowMap.set(orgName, []);
    }

    const requests = this.windowMap.get(orgName);

    // 2. Calculate the cutoff time for our sliding window
    // Example: If current timestamp is 12 and limit is 10, cutoff is 2.
    // We must remove all timestamps <= 2.
    const threshold = timestamp - this.timeLimit;

    // 3. Clean up old requests outside the window
    // (Shift removes the first element of the array)
    while (requests.length > 0 && requests[0] <= threshold) {
      requests.shift();
    }

    // 4. Check if we have capacity left in the current window
    if (requests.length < this.totalReq) {
      // Accept the request and record its timestamp
      requests.push(timestamp);
      return true;
    }

    // 5. If we reach here, the array is full. Deny the request.
    return false;
  }
}

// --- Testing the implementation ---
const limiter = new RateLimiter(3, 10);

console.log(limiter.allow("org_123", 1)); // true  (History: [1])
console.log(limiter.allow("org_123", 2)); // true  (History: [1, 2])
console.log(limiter.allow("org_123", 8)); // true  (History: [1, 2, 8])
console.log(limiter.allow("org_123", 9)); // false (History: [1, 2, 8] - max 3 reached)
console.log(limiter.allow("org_123", 12)); // true  (History: [8, 12] - 1 and 2 were removed)
console.log(limiter.allow("org_456", 12)); // true  (History: [12] - fresh org)
