class Node:
    def __init__(self,v,next=None): self.v=v; self.next=next
class LinkedList:
    def __init__(self): self.head=None
    def insert(self,pos,v):
        if pos<0: return False,0
        n=Node(v)
        if pos==0: n.next=self.head; self.head=n; return True,0
        p=self.head; i=0
        while p and i<pos-1: p=p.next; i+=1
        if not p: return False,0
        n.next=p.next; p.next=n; return True,pos
    def delete(self,pos):
        if pos<0 or not self.head: return False,None,0
        if pos==0: n=self.head; self.head=n.next; return True,n.v,0
        p=self.head; i=0
        while p.next and i<pos-1: p=p.next; i+=1
        if not p.next: return False,None,0
        n=p.next; p.next=n.next; return True,n.v,pos
    def show(self):
        out=[]; p=self.head
        while p: out.append(p.v); p=p.next
        return out
if __name__=='__main__':
    l=LinkedList(); l.insert(0,10); l.insert(1,30); l.insert(2,40); print('start',l.show())
    print('insert(1,20)',l.insert(1,20),l.show())
    print('delete(2)',l.delete(2),l.show())
    e=LinkedList(); print('empty-delete',e.delete(0))
    print('negative-insert',l.insert(-1,9)); print('beyond-insert',l.insert(99,9))
