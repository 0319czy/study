def bubble(a):
    a=a[:]; cmp=swp=0
    for i in range(len(a)-1):
        for j in range(len(a)-1-i):
            cmp+=1
            if a[j]>a[j+1]: a[j],a[j+1]=a[j+1],a[j]; swp+=1
    return a,cmp,swp
def insertion(a):
    a=a[:]; cmp=swp=0
    for i in range(1,len(a)):
        x=a[i]; j=i-1
        while j>=0:
            cmp+=1
            if a[j]>x: a[j+1]=a[j]; j-=1; swp+=1
            else: break
        a[j+1]=x
    return a,cmp,swp
def quick(a):
    a=a[:]; cmp=[0]; swp=[0]
    def q(l,r):
        if l>=r: return
        p=a[r]; i=l
        for j in range(l,r):
            cmp[0]+=1
            if a[j]<p: a[i],a[j]=a[j],a[i]; i+=1; swp[0]+=1
        a[i],a[r]=a[r],a[i]; swp[0]+=1
        q(l,i-1); q(i+1,r)
    q(0,len(a)-1); return a,cmp[0],swp[0]
if __name__=='__main__':
    base=[5,2,9,1,5,6]
    for name,fn in [('bubble',bubble),('insertion',insertion),('quick',quick)]: print(name+':',fn(base))
