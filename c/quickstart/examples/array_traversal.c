#include <stdio.h>

int main(void)
{
    int temps[5] = {29, 30, 31, -2, 30};
    int n = (int)(sizeof temps / sizeof temps[0]);
    int hot = 0;

    for (int i = 0; i < n; ++i) {
        printf("temps[%d]=%d%s\n", i, temps[i],
               temps[i] >= 30 ? " hot" : "");
        if (temps[i] >= 30) {
            ++hot;
        }
    }
    printf("hot=%d\n", hot);
    return 0;
}
