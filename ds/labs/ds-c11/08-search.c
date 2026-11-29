/* 08-search.c — 第 8 章:有序表二分查找 + 二叉排序树查找。
 * 编译:gcc -std=c11 -Wall -Wextra -Wpedantic 08-search.c -o 08-search
 */
#include <stdio.h>
#include <stdlib.h>

static int binary_search(const int *a, int n, int target, int *comps) {
    int low = 0, high = n - 1;
    *comps = 0;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        (*comps)++;
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

typedef struct Node {
    int value;
    struct Node *left, *right;
} Node;

static Node *bst_insert(Node *root, int v) {
    if (root == NULL) {
        Node *n = malloc(sizeof *n);
        if (n == NULL) exit(1);
        n->value = v;
        n->left = n->right = NULL;
        return n;
    }
    if (v < root->value) root->left = bst_insert(root->left, v);
    else if (v > root->value) root->right = bst_insert(root->right, v);
    return root;
}

static int bst_find(const Node *n, int v, int *comps) {
    *comps = 0;
    while (n != NULL) {
        (*comps)++;
        if (v == n->value) return 1;
        n = v < n->value ? n->left : n->right;
    }
    return 0;
}

int main(void) {
    int a[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    int comps, idx;
    idx = binary_search(a, 10, 23, &comps);
    printf("binary 23: index=%d comps=%d\n", idx, comps);
    idx = binary_search(a, 10, 40, &comps);
    printf("binary 40: index=%d comps=%d\n", idx, comps);

    int vals[] = {23, 12, 38, 5, 16, 56, 2, 8, 72, 91};
    Node *root = NULL;
    for (int i = 0; i < 10; i++) root = bst_insert(root, vals[i]);
    printf("bst 23: found=%d comps=%d\n", bst_find(root, 23, &comps), comps);
    printf("bst 40: found=%d comps=%d\n", bst_find(root, 40, &comps), comps);
    return 0;
}
