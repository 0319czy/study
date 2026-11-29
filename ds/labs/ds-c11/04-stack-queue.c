/* 04-stack-queue.c — 第 4 章:括号匹配 + 循环队列空/满。
 * 编译:gcc -std=c11 -Wall -Wextra -Wpedantic 04-stack-queue.c -o 04-stack-queue
 */
#include <stdio.h>

#define QCAP 3

static int balanced(const char *s) {
    char st[64];
    int top = 0;
    for (; *s != '\0'; s++) {
        char c = *s;
        if (c == '(' || c == '[') {
            if (top >= 64) return 0;
            st[top++] = c;
        } else if (c == ')' || c == ']') {
            if (top == 0) return 0;
            char open = st[--top];
            if ((c == ')' && open != '(') || (c == ']' && open != '[')) {
                return 0;
            }
        }
    }
    return top == 0;
}

typedef struct {
    int data[QCAP];
    int head, tail;
} CQ;

static int cq_push(CQ *q, int v) {
    if ((q->tail + 1) % QCAP == q->head) {
        return 0; /* 留一格判满 */
    }
    q->data[q->tail] = v;
    q->tail = (q->tail + 1) % QCAP;
    return 1;
}

static int cq_pop(CQ *q, int *v) {
    if (q->head == q->tail) {
        return 0; /* 空 */
    }
    *v = q->data[q->head];
    q->head = (q->head + 1) % QCAP;
    return 1;
}

int main(void) {
    CQ q = {{0}, 0, 0};
    int r1, r2, r3, p, v;

    printf("balanced((a+b)*[c-d])=%d\n", balanced("((a+b)*[c-d])"));
    printf("balanced(([a+b)])=%d\n", balanced("([a+b)]"));

    r1 = cq_push(&q, 1);
    r2 = cq_push(&q, 2);
    r3 = cq_push(&q, 3);
    printf("push 1/2/3 = %d/%d/%d (cap=3 最多 2 个)\n", r1, r2, r3);

    p = cq_pop(&q, &v);
    printf("pop ok=%d value=%d\n", p, v);
    return 0;
}
