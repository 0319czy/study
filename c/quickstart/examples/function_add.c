#include <stdio.h>

static int add(int a, int b)
{
    return a + b;
}

static int count_hot(const int *values, int count, int limit)
{
    int hot = 0;
    for (int i = 0; i < count; ++i) {
        if (values[i] >= limit) {
            ++hot;
        }
    }
    return hot;
}

int main(void)
{
    int temps[5] = {29, 30, 31, -2, 30};
    int n = (int)(sizeof temps / sizeof temps[0]);

    printf("add(2,3)=%d\n", add(2, 3));
    printf("hot=%d\n", count_hot(temps, n, 30));
    return 0;
}
