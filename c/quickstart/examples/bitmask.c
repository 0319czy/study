#include <stdio.h>
#include <stdint.h>

static void show_reg(const char *step, uint8_t value)
{
    printf("%-16s 0x%02X  ", step, value);
    for (int bit = 7; bit >= 0; --bit) {
        printf("%d", (value >> bit) & 1u);
    }
    printf("  (bit7..bit0)\n");
}

int main(void)
{
    uint8_t ctrl = 0x00;
    show_reg("start", ctrl);

    ctrl |= (uint8_t)(1u << 3);            /* bit3 置 1 */
    show_reg("set bit3", ctrl);

    ctrl |= (uint8_t)(1u << 1);            /* bit1 置 1 */
    show_reg("set bit1", ctrl);

    ctrl &= (uint8_t)~(1u << 1);           /* bit1 清 0 */
    show_reg("clear bit1", ctrl);

    ctrl ^= (uint8_t)(1u << 3);            /* bit3 翻转 */
    show_reg("toggle bit3", ctrl);

    printf("read bit3=%u bit1=%u\n",
           (unsigned)((ctrl >> 3) & 1u),
           (unsigned)((ctrl >> 1) & 1u));
    return 0;
}
