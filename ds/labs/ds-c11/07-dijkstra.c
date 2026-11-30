#include <stdio.h>
#include <stdbool.h>
#define N 4
#define INF 999
static int g[N][N]={{0,4,1,INF},{4,0,2,1},{1,2,0,5},{INF,1,5,0}};
static void dijkstra(int s,int *dist,int *prev){bool used[N]={0};for(int i=0;i<N;i++){dist[i]=INF;prev[i]=-1;}dist[s]=0;for(int k=0;k<N;k++){int u=-1;for(int i=0;i<N;i++)if(!used[i]&&(u<0||dist[i]<dist[u]))u=i;if(u<0||dist[u]==INF)break;used[u]=true;for(int v=0;v<N;v++)if(g[u][v]<INF&&dist[u]+g[u][v]<dist[v]){dist[v]=dist[u]+g[u][v];prev[v]=u;}}}
int main(void){int d[N],p[N];dijkstra(0,d,p);printf("dist:");for(int i=0;i<N;i++)printf(" %d",d[i]);printf("\n");int path[N],n=0,u=3;while(u>=0&&n<N){path[n++]=u;u=p[u];}printf("path 0->3:");for(int i=n-1;i>=0;i--)printf(" %d",path[i]);printf("\n");return 0;}
