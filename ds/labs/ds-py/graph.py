adj={0:[1,2],1:[0,3],2:[0,3],3:[1,2]}
def bfs(s):
    seen={s}; q=[s]; out=[]
    while q:
        u=q.pop(0); out.append(u)
        for v in adj[u]:
            if v not in seen: seen.add(v); q.append(v)
    return out
def dfs(u,seen=None,out=None):
    if seen is None: seen=set(); out=[]
    seen.add(u); out.append(u)
    for v in adj[u]:
        if v not in seen: dfs(v,seen,out)
    return out
if __name__=='__main__':
    print('BFS:',bfs(0)); print('DFS:',dfs(0))
