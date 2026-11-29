/* 02-algo-count.c — 第 2 章:同一任务下四种增长量级的操作计数。
 * 编译:gcc -std=c11 -Wall -Wextra -Wpedantic 02-algo-count.c -o 02-algo-count
 */
#include <stdio.h>

static long count_n(long n) {
    long c = 0;
    for (long i = 0; i < n; i++) {
        c++;
    }
    return c;
}

static long count_n2(long n) {
    long c = 0;
    for (long i = 0; i < n; i++) {
        for (long j = 0; j < n; j++) {
            c++;
        }
    }
    return c;
}

static long ceil_log2(long n) {
    long k = 0, p = 1;
    while (p < n) {
        p <<= 1;
        k++;
    }
    return k;
}

int main(void) {
    long ns[] = {10, 100, 1000};
    for (int i = 0; i < 3; i++) {
        long n = ns[i];
        printf("n=%ld: O(1)=1 O(log n)=%ld O(n)=%ld O(n^2)=%ld\n",
               n, ceil_log2(n), count_n(n), count_n2(n));
    }
    return 0;
}
