#include <stdio.h>

int main(void)
{
    int samples[7] = {4, -1, 8, -5, 0, 9, 12};
    int sum = 0;

    for (int i = 0; i < 7; ++i) {
        if (samples[i] < 0) {
            continue;              /* 跳过本轮的负值 */
        }
        if (samples[i] == 0) {
            break;                 /* 遇到结束标记,停止整个循环 */
        }
        sum += samples[i];
    }
    printf("sum=%d\n", sum);       /* 4 + 8 = 12 */
    return 0;
}
