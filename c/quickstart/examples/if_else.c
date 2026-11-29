#include <stdio.h>

int main(void)
{
    int temp = 30;

    if (temp >= 30) {
        printf("hot: %d\n", temp);
    } else {
        printf("normal: %d\n", temp);
    }

    int score = 72;
    if (score >= 90) {
        printf("grade=A\n");
    } else if (score >= 60) {
        printf("grade=pass\n");
    } else {
        printf("grade=fail\n");
    }
    return 0;
}
