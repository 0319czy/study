/* 06-tree.c — 第 6 章:二叉搜索树插入、建立与四种遍历(数组层序队列)。
 * 编译:gcc -std=c11 -Wall -Wextra -Wpedantic 06-tree.c -o 06-tree
 */
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int value;
    struct Node *left, *right;
} Node;

static Node *make_node(int v) {
    Node *n = malloc(sizeof *n);
    if (n == NULL) {
        perror("malloc");
        exit(1);
    }
    n->value = v;
    n->left = n->right = NULL;
    return n;
}

static Node *insert(Node *root, int v) {
    if (root == NULL) return make_node(v);
    if (v < root->value) root->left = insert(root->left, v);
    else if (v > root->value) root->right = insert(root->right, v);
    return root;
}

static void preorder(const Node *n) {
    if (n == NULL) return;
    printf("%d ", n->value);
    preorder(n->left);
    preorder(n->right);
}

static void inorder(const Node *n) {
    if (n == NULL) return;
    inorder(n->left);
    printf("%d ", n->value);
    inorder(n->right);
}

static void postorder(const Node *n) {
    if (n == NULL) return;
    postorder(n->left);
    postorder(n->right);
    printf("%d ", n->value);
}

static void levelorder(const Node *root) {
    const Node *q[64];
    int head = 0, tail = 0;
    if (root == NULL) return;
    q[tail++] = root;
    while (head < tail) {
        const Node *n = q[head++];
        printf("%d ", n->value);
        if (n->left != NULL) q[tail++] = n->left;
        if (n->right != NULL) q[tail++] = n->right;
    }
}

static void free_tree(Node *n) {
    if (n == NULL) return;
    free_tree(n->left);
    free_tree(n->right);
    free(n);
}

int main(void) {
    int values[] = {8, 4, 12, 2, 6, 10, 14};
    Node *root = NULL;
    for (int i = 0; i < 7; i++) root = insert(root, values[i]);

    printf("pre:  "); preorder(root); printf("\n");
    printf("in:   "); inorder(root); printf("\n");
    printf("post: "); postorder(root); printf("\n");
    printf("level:"); levelorder(root); printf("\n");
    free_tree(root);
    return 0;
}
