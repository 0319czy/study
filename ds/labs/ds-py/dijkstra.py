INF=999
g=[[0,4,1,INF],[4,0,2,1],[1,2,0,5],[INF,1,5,0]]
def dijkstra(s):
    dist=[INF]*4; prev=[-1]*4; dist[s]=0; used=[False]*4
    for _ in range(4):
        u=min((i for i in range(4) if not used[i]),key=lambda i:dist[i],default=-1)
        if u<0 or dist[u]==INF: break
        used[u]=True
        for v in range(4):
            if g[u][v]<INF and dist[u]+g[u][v]<dist[v]: dist[v]=dist[u]+g[u][v]; prev[v]=u
    return dist,prev
if __name__=='__main__':
    d,p=dijkstra(0); print('dist:',d)
    path=[];u=3
    while u>=0: path.append(u);u=p[u]
    print('path 0->3:',path[::-1])
