from collections import deque
g={0:[1,2],1:[3],2:[3],3:[]}
def topo():
    indeg={u:0 for u in g}
    for u in g:
        for v in g[u]: indeg[v]+=1
    q=deque([u for u in g if indeg[u]==0]); out=[]
    while q:
        u=q.popleft(); out.append(u)
        for v in g[u]:
            indeg[v]-=1
            if indeg[v]==0: q.append(v)
    return out, len(out)!=len(g)
if __name__=='__main__':
    o,c=topo(); print('topo:',o); print('cycle=',c)
