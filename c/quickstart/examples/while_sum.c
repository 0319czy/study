#include <stdio.h>

int main(void)
{
    int n = 5;
    int sum = 0;
    int i = 1;

    while (i <= n) {
        sum += i;
        ++i;
    }
    printf("sum 1..%d = %d\n", n, sum);
    return 0;
}
