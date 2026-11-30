M=7; EMPTY=-2; DEL=-1; table=[EMPTY]*M
def put(k):
    i=k%M
    for n in range(M):
        j=(i+n)%M
        if table[j] in (EMPTY,DEL): table[j]=k; return True
        if table[j]==k: return True
    return False
def get(k):
    i=k%M
    for n in range(M):
        j=(i+n)%M
        if table[j]==EMPTY: return -1
        if table[j]==k: return j
    return -1
def erase(k):
    j=get(k)
    if j<0: return False
    table[j]=DEL; return True
if __name__=='__main__':
    for k in (10,20,3,17,27): put(k)
    print('table:',table); print('get17=',get(17),'get99=',get(99)); print('erase17=',erase(17)); print('get17-after=',get(17)); print('table:',table); print('put28=',put(28),'get28=',get(28))
