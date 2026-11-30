#include <stdio.h>
#include <stdbool.h>
#define N 4
static int g[N][N]={{0,1,1,0},{0,0,0,1},{0,0,0,1},{0,0,0,0}};
int main(void){int indeg[N]={0};for(int i=0;i<N;i++)for(int j=0;j<N;j++)if(g[i][j])indeg[j]++;int q[N],h=0,t=0,out[N],n=0;for(int i=0;i<N;i++)if(!indeg[i])q[t++]=i;while(h<t){int u=q[h++];out[n++]=u;for(int v=0;v<N;v++)if(g[u][v]&&--indeg[v]==0)q[t++]=v;}printf("topo:");for(int i=0;i<n;i++)printf(" %d",out[i]);printf("\n");printf("cycle=%d\n",n!=N);return 0;}
