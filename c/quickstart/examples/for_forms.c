#include <stdio.h>

int main(void)
{
    int total = 0;
    for (int i = 1; i <= 4; ++i) {
        total += i;
    }
    printf("recommended: %d\n", total);

    int j = 0;
    for (;;) {
        if (++j == 3) {
            break;
        }
    }
    printf("empty control: j=%d\n", j);

    int k = 0;
    for (; k < 2; ) {
        ++k;
    }
    printf("omit init/step: k=%d\n", k);
    return 0;
}
