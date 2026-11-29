/* 03-seqlist.c — 第 3 章固定夹具:容量 5,[10,30,40] 在索引 1 插 20,
 * 再删除下标 2,得到 [10,20,40];逐步打印移动次数、长度与返回值。
 * 编译:gcc -std=c11 -Wall -Wextra -Wpedantic 03-seqlist.c -o 03-seqlist
 */
#include <stdio.h>

#define CAP 5

typedef struct {
    int data[CAP];
    int length;
} SeqList;

static void dump(const SeqList *L, const char *tag) {
    printf("%s: [", tag);
    for (int i = 0; i < L->length; i++) {
        printf("%s%d", i ? ", " : "", L->data[i]);
    }
    printf("] len=%d cap=%d\n", L->length, CAP);
}

static int insert_at(SeqList *L, int index, int value, int *moves) {
    *moves = 0;
    if (L == NULL || index < 0 || index > L->length || L->length >= CAP) {
        return 0; /* 越界或满,不改变不变量 */
    }
    for (int i = L->length; i > index; --i) {
        L->data[i] = L->data[i - 1];
        (*moves)++;
    }
    L->data[index] = value;
    L->length++;
    return 1;
}

static int delete_at(SeqList *L, int index, int *out, int *moves) {
    *moves = 0;
    if (L == NULL || index < 0 || index >= L->length) {
        return 0;
    }
    *out = L->data[index];
    for (int i = index; i < L->length - 1; ++i) {
        L->data[i] = L->data[i + 1];
        (*moves)++;
    }
    L->length--;
    return 1;
}

int main(void) {
    SeqList L = {{10, 30, 40}, 3};
    int moves, ret, out;

    dump(&L, "初始");
    ret = insert_at(&L, 1, 20, &moves);
    printf("insert index=1 value=20: ret=%d moves=%d\n", ret, moves);
    dump(&L, "插入后");

    ret = delete_at(&L, 2, &out, &moves);
    printf("delete index=2: ret=%d value=%d moves=%d\n", ret, out, moves);
    dump(&L, "删除后");
    return 0;
}
