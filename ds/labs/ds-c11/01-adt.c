/* 01-adt.c — 第 1 章绪论:抽象数据类型的最小示例。
 * 编译:gcc -std=c11 -Wall -Wextra -Wpedantic 01-adt.c -o 01-adt
 */
#include <stdio.h>
#include <string.h>

typedef struct {
    char title[32];
    int pages;
} Book;

static int book_init(Book *b, const char *title, int pages) {
    if (b == NULL || title == NULL || pages <= 0) {
        return -1;
    }
    snprintf(b->title, sizeof b->title, "%s", title);
    b->pages = pages;
    return 0;
}

static void book_print(const Book *b) {
    printf("Book: %s, %d 页\n", b->title, b->pages);
}

int main(void) {
    Book b;
    if (book_init(&b, "大话数据结构", 456) != 0) {
        return 1;
    }
    book_print(&b);
    return 0;
}
