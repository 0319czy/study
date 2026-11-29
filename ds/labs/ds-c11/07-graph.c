/* 07-graph.c — 第 7 章:邻接矩阵 DFS/BFS 与 Dijkstra(A→F=13)。
 * 编译:gcc -std=c11 -Wall -Wextra -Wpedantic 07-graph.c -o 07-graph
 */
#include <stdio.h>

#define N 6
#define INF 999

static const char names[N] = {'A', 'B', 'C', 'D', 'E', 'F'};
/* 无向带权图(0 表示无边) */
static int w[N][N] = {
    {0, 4, 2, 0, 0, 0},
    {4, 0, 1, 5, 0, 0},
    {2, 1, 0, 8, 10, 0},
    {0, 5, 8, 0, 2, 6},
    {0, 0, 10, 2, 0, 3},
    {0, 0, 0, 6, 3, 0}
};

static int visited[N];
static int order[N];
static int oi;

static void dfs(int u) {
    visited[u] = 1;
    order[oi++] = u;
    for (int v = N - 1; v >= 0; v--) {
        if (w[u][v] != 0 && !visited[v]) dfs(v);
    }
}

static void bfs(int s) {
    int q[N], head = 0, tail = 0;
    for (int i = 0; i < N; i++) visited[i] = 0;
    visited[s] = 1;
    q[tail++] = s;
    while (head < tail) {
        int u = q[head++];
        order[oi++] = u;
        for (int v = 0; v < N; v++) {
            if (w[u][v] != 0 && !visited[v]) {
                visited[v] = 1;
                q[tail++] = v;
            }
        }
    }
}

static void dijkstra(int s) {
    int dist[N], used[N];
    for (int i = 0; i < N; i++) {
        dist[i] = INF;
        used[i] = 0;
    }
    dist[s] = 0;
    for (int k = 0; k < N; k++) {
        int u = -1, best = INF;
        for (int i = 0; i < N; i++) {
            if (!used[i] && dist[i] < best) { best = dist[i]; u = i; }
        }
        if (u < 0) break;
        used[u] = 1;
        for (int v = 0; v < N; v++) {
            if (w[u][v] != 0 && dist[u] + w[u][v] < dist[v]) {
                dist[v] = dist[u] + w[u][v];
            }
        }
    }
    printf("Dijkstra A->F = %d\n", dist[5]);
}

static void print_order(const char *tag) {
    printf("%s: ", tag);
    for (int i = 0; i < oi; i++) {
        printf("%s%c", i ? " " : "", names[order[i]]);
    }
    printf("\n");
}

int main(void) {
    for (int i = 0; i < N; i++) visited[i] = 0;
    oi = 0;
    dfs(0);
    print_order("DFS");

    oi = 0;
    bfs(0);
    print_order("BFS");

    dijkstra(0);
    return 0;
}
