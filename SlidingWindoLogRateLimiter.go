package main

import "fmt"

type RateLimiter struct {
	totalRequest int
	timeLimit    int
	windowMap    map[string][]int
}

func NewRateLimiter(totalRequest, timeLimit int) *RateLimiter {
	return &RateLimiter{
		totalRequest: totalRequest,
		timeLimit:    timeLimit,
		windowMap:    make(map[string][]int),
	}
}

func (rl *RateLimiter) allow(orgName string, timestamp int) bool {
	requests := rl.windowMap[orgName]

	threshold := timestamp - rl.timeLimit

	for len(requests) > 0 && requests[0] <= threshold {
		requests = requests[1:]
	}

	allowed := false

	if len(requests) < rl.totalRequest {
		requests = append(requests, timestamp)
		allowed = true
	}

	rl.windowMap[orgName] = requests

	return allowed
}

func main() {
	limiter := NewRateLimiter(3, 10)

	fmt.Println(limiter.allow("org_1", 1))
	fmt.Println(limiter.allow("org_1", 2))
	fmt.Println(limiter.allow("org_1", 8))
	fmt.Println(limiter.allow("org_1", 9))
	fmt.Println(limiter.allow("org_1", 12))
	fmt.Println(limiter.allow("org_2", 12))
}
