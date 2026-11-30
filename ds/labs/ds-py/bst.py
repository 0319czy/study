class Node:
    def __init__(self,k): self.key=k; self.l=self.r=None
def ins(t,k):
    if not t: return Node(k)
    if k<t.key: t.l=ins(t.l,k)
    elif k>t.key: t.r=ins(t.r,k)
    return t
def find(t,k):
    while t and t.key!=k: t=t.l if k<t.key else t.r
    return t
def min_node(t):
    while t and t.l: t=t.l
    return t
def delete(t,k):
    if not t: return None
    if k<t.key: t.l=delete(t.l,k)
    elif k>t.key: t.r=delete(t.r,k)
    else:
        if not t.l: return t.r
        if not t.r: return t.l
        m=min_node(t.r); t.key=m.key; t.r=delete(t.r,m.key)
    return t
def inorder(t,out):
    if t:
        inorder(t.l,out); out.append(t.key); inorder(t.r,out)
    return out
if __name__=='__main__':
    root=None
    for k in (50,30,70,20,40,60,80): root=ins(root,k)
    print('inorder:',inorder(root,[]))
    print('find40=',find(root,40) is not None,'find65=',find(root,65) is not None)
    root=delete(root,30); out=[];inorder(root,out);print('after-del30:',out)
    root=delete(root,50); out=[];inorder(root,out);print('after-del50:',out)
