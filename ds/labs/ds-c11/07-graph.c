#include <stdio.h>
#include <stdbool.h>
#define N 4
static int adj[N][N]={{0,1,1,0},{1,0,0,1},{1,0,0,1},{0,1,1,0}};
static bool seen[N];
static void bfs(int s){
  int q[N],h=0,t=0; for(int i=0;i<N;i++)seen[i]=false;
  q[t++]=s; seen[s]=true; printf("BFS:");
  while(h<t){int u=q[h++];printf(" %d",u);for(int v=0;v<N;v++)if(adj[u][v]&&!seen[v]){seen[v]=true;q[t++]=v;}}
  printf("\n");
}
static void dfs(int u){ seen[u]=true; printf(" %d",u); for(int v=0;v<N;v++)if(adj[u][v]&&!seen[v])dfs(v); }
int main(void){ bfs(0); for(int i=0;i<N;i++)seen[i]=false; printf("DFS:"); dfs(0); printf("\n"); return 0; }
