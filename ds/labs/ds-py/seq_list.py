CAP = 5
class SeqList:
    def __init__(self): self.data=[]; self.len=0
    def insert(self,pos,v):
        if self.len>=CAP or pos<0 or pos>self.len: return False,0
        self.data.insert(pos,v); self.len+=1
        return True, max(0,self.len-1-pos)
    def delete(self,pos):
        if self.len==0 or pos<0 or pos>=self.len: return False,None,0
        v=self.data.pop(pos); self.len-=1
        return True,v,max(0,self.len-pos)
if __name__=='__main__':
    l=SeqList(); l.data=[10,30,40]; l.len=3
    print('start',l.len,l.data)
    print('insert(1,20)',l.insert(1,20),l.data)
    print('delete(2)',l.delete(2),l.data)
    e=SeqList(); print('empty-delete',e.delete(0))
    f=SeqList(); f.data=[1,2,3,4,5]; f.len=5; print('full-insert',f.insert(0,9))
    print('negative-insert',l.insert(-1,9)); print('beyond-insert',l.insert(l.len+1,9))
