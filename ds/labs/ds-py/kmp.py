def prefix(p):
    pi=[0]*len(p); k=0
    for i in range(1,len(p)):
        while k and p[i]!=p[k]: k=pi[k-1]
        if p[i]==p[k]: k+=1
        pi[i]=k
    return pi
def kmp(t,p):
    pi=prefix(p); k=0
    for i,ch in enumerate(t):
        while k and ch!=p[k]: k=pi[k-1]
        if ch==p[k]: k+=1
        if k==len(p): return i-len(p)+1
    return -1
if __name__=='__main__':
    t='ababdabacdababcabab'; p='ababcabab'
    print('prefix:',prefix(p)); print('index=',kmp(t,p)); print('missing=',kmp(t,'zzz'))
