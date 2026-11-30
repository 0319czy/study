class N:
    def __init__(self,k): self.k=k; self.h=1; self.l=self.r=None
def h(n): return n.h if n else 0
def up(n): n.h=1+max(h(n.l),h(n.r))
def rotR(y):
    x=y.l; t=x.r; x.r=y; y.l=t; up(y); up(x); return x
def rotL(x):
    y=x.r; t=y.l; y.l=x; x.r=t; up(x); up(y); return y
def ins(n,k):
    if not n: return N(k)
    if k<n.k: n.l=ins(n.l,k)
    elif k>n.k: n.r=ins(n.r,k)
    else: return n
    up(n); b=h(n.l)-h(n.r)
    if b>1 and k<n.l.k: return rotR(n)
    if b<-1 and k>n.r.k: return rotL(n)
    if b>1 and k>n.l.k: n.l=rotL(n.l); return rotR(n)
    if b<-1 and k<n.r.k: n.r=rotR(n.r); return rotL(n)
    return n
def ino(n,out):
    if n: ino(n.l,out); out.append(n.k); ino(n.r,out)
    return out
if __name__=='__main__':
    root=None
    for k in (10,20,30,40,50,25): root=ins(root,k)
    print('root=',root.k,'height=',root.h); print('inorder:',ino(root,[]))
