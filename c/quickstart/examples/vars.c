#include <stdio.h>

int main(void)
{
    int n = 3;                 /* 声明 + 初始化 */
    double ratio = 1.5;        /* 小数用 double */
    int sum;                   /* 先声明 */
    sum = n * 2 + 1;           /* 再赋值;不是比较 */

    printf("n=%d sum=%d\n", n, sum);
    printf("ratio=%.2f\n", ratio);
    printf("n>2? %d\n", n > 2); /* 比较产生 1 或 0 */
    return 0;
}
