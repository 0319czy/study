/* 09-sort.c — 第 9 章:冒泡/插入/快速排序与稳定性观察(3a/3b)。
 * 编译:gcc -std=c11 -Wall -Wextra -Wpedantic 09-sort.c -o 09-sort
 */
#include <stdio.h>

typedef struct {
    int v;
    char tag; /* 'a'、'b' 或 0 */
} Item;

static void copy(Item *dst, const Item *src, int n) {
    for (int i = 0; i < n; i++) dst[i] = src[i];
}

static void print(const Item *a, int n, const char *tag) {
    printf("%s: ", tag);
    for (int i = 0; i < n; i++) {
        printf("%s%d%c", i ? ", " : "", a[i].v, a[i].tag ? a[i].tag : ' ');
    }
    printf("\n");
}

static void bubble(Item *a, int n, int *comps, int *swaps) {
    *comps = *swaps = 0;
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            (*comps)++;
            if (a[j].v > a[j + 1].v) {
                Item t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                (*swaps)++;
            }
        }
    }
}

static void insertion(Item *a, int n, int *comps, int *swaps) {
    *comps = *swaps = 0;
    for (int i = 1; i < n; i++) {
        Item key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j].v > key.v) {
            (*comps)++;
            a[j + 1] = a[j];
            j--;
            (*swaps)++;
        }
        if (j >= 0) (*comps)++;
        a[j + 1] = key;
    }
}

static void quick(Item *a, int lo, int hi, int *comps, int *swaps) {
    if (lo >= hi) return;
    Item pivot = a[hi];
    int i = lo - 1;
    for (int j = lo; j < hi; j++) {
        (*comps)++;
        if (a[j].v <= pivot.v) {
            i++;
            Item t = a[i]; a[i] = a[j]; a[j] = t;
            (*swaps)++;
        }
    }
    Item t2 = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t2;
    (*swaps)++;
    quick(a, lo, i, comps, swaps);
    quick(a, i + 2, hi, comps, swaps);
}

int main(void) {
    Item base[] = {{5, 0}, {2, 0}, {9, 0}, {1, 0}, {7, 0}, {3, 'a'}, {8, 0}, {3, 'b'}};
    Item a[8];
    int comps, swaps;

    copy(a, base, 8); bubble(a, 8, &comps, &swaps);
    printf("bubble: comps=%d swaps=%d\n", comps, swaps); print(a, 8, "bubble");
    copy(a, base, 8); insertion(a, 8, &comps, &swaps);
    printf("insertion: comps=%d moves=%d\n", comps, swaps); print(a, 8, "insertion");
    copy(a, base, 8); quick(a, 0, 7, &comps, &swaps);
    printf("quick: comps=%d swaps=%d\n", comps, swaps); print(a, 8, "quick");
    return 0;
}
