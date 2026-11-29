/* 05-string.c — 第 5 章:朴素匹配与 KMP 的固定夹具计数。
 * 编译:gcc -std=c11 -Wall -Wextra -Wpedantic 05-string.c -o 05-string
 */
#include <stdio.h>
#include <string.h>

static void build_next(const char *p, int *nxt) {
    int m = (int)strlen(p);
    nxt[0] = 0;
    for (int i = 1, k = 0; i < m; i++) {
        while (k > 0 && p[i] != p[k]) {
            k = nxt[k - 1];
        }
        if (p[i] == p[k]) {
            k++;
        }
        nxt[i] = k;
    }
}

static int naive(const char *t, const char *p, int *comps) {
    int n = (int)strlen(t), m = (int)strlen(p);
    *comps = 0;
    if (m == 0) return 0;
    for (int s = 0; s + m <= n; s++) {
        int j = 0;
        for (; j < m; j++) {
            (*comps)++;
            if (t[s + j] != p[j]) break;
        }
        if (j == m) return s;
    }
    return -1;
}

static int kmp(const char *t, const char *p, int *comps) {
    int n = (int)strlen(t), m = (int)strlen(p);
    *comps = 0;
    if (m == 0) return 0;
    if (n == 0) return -1;
    int nxt[64];
    build_next(p, nxt);
    int i = 0, j = 0;
    while (i < n) {
        (*comps)++;
        if (t[i] == p[j]) {
            i++;
            j++;
            if (j == m) return i - j;
        } else if (j > 0) {
            j = nxt[j - 1];
        } else {
            i++;
        }
    }
    return -1;
}

int main(void) {
    int comps, idx, nxt[64];
    build_next("ABABC", nxt);
    printf("next/LPS: ");
    for (int i = 0; i < 5; i++) printf("%s%d", i ? " " : "", nxt[i]);
    printf("\n");

    idx = naive("ABABABC", "ABABC", &comps);
    printf("naive: index=%d comps=%d\n", idx, comps);
    idx = kmp("ABABABC", "ABABC", &comps);
    printf("kmp: index=%d comps=%d\n", idx, comps);
    return 0;
}
