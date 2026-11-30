class Stack:
    def __init__(self,cap=5): self.a=[0]*cap; self.top=0; self.cap=cap
    def push(self,v):
        if self.top>=self.cap: return False
        self.a[self.top]=v; self.top+=1; return True
    def pop(self):
        if self.top==0: return False,None
        self.top-=1; return True,self.a[self.top]
class Queue:
    def __init__(self,cap=5): self.a=[0]*cap; self.head=self.tail=self.count=0; self.cap=cap
    def enq(self,v):
        if self.count>=self.cap: return False
        self.a[self.tail]=v; self.tail=(self.tail+1)%self.cap; self.count+=1; return True
    def deq(self):
        if self.count==0: return False,None
        v=self.a[self.head]; self.head=(self.head+1)%self.cap; self.count-=1; return True,v
if __name__=='__main__':
    s=Stack(); [s.push(v) for v in (10,30,40)]; print('stack start',s.top,s.a[:s.top]); print('stack pop',s.pop()); print('stack after',s.top,s.a[:s.top]); e=Stack(); print('empty-pop',e.pop()); f=Stack(); [f.push(i+1) for i in range(5)]; print('full-push',f.push(9))
    q=Queue(); [q.enq(v) for v in (10,30,40)]; print('queue start',q.count,q.head,q.tail); print('queue deq',q.deq()); print('queue after',q.count,q.head,q.tail); [q.enq(v) for v in (50,60,70)]; print('wrap',q.count,q.head,q.tail); print('full-enq',q.enq(80)); eq=Queue(); print('empty-deq',eq.deq())
