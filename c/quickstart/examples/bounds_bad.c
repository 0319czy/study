#include <stdio.h>

int main(void)
{
    int temps[3] = {10, 20, 30};
    int n = (int)(sizeof temps / sizeof temps[0]);

    for (int i = 0; i <= n; ++i) {   /* 错:i == n 时越界访问 temps[n] */
        printf("temps[%d]=%d\n", i, temps[i]);
    }
    return 0;
}
