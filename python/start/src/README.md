# Python 传感器 CSV 起始包

## 文件

- `sensor.csv`:8 行数据 + 1 行表头。**文件第 1 行是表头**;第 2 行开始是数据行 1。
- `analyze.py`:读取、校验、统计并写出 `summary.json` / `summary.csv`。

## 运行

```bash
python3 analyze.py sensor.csv --json summary.json --csv summary.csv
```

## 行号约定(重要)

本包同时写两个编号,排错时先看“文件第几行(含表头)”:

| 坏数据 | 文件第几行(含表头) | 数据行号 |
|---|---:|---:|
| `abc` 不是数字 | 4 | 3 |
| `hum_pct=101` 超出 0..100 | 5 | 4 |
| `temp_c` 为空 | 6 | 5 |
| `temp_c=126` 超出 -40..125 | 7 | 6 |

预期:总行 8、有效 4、坏行 4;temp_c 均值 23.375、中位数 23.25;hum_pct 均值 55.375、中位数 55.25。
