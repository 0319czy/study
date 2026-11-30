def binary_search(a,key):
    lo,hi=0,len(a)-1; steps=0
    while lo<=hi:
        mid=lo+(hi-lo)//2; steps+=1
        if a[mid]==key: return mid,steps
        if a[mid]<key: lo=mid+1
        else: hi=mid-1
    return -1,steps
if __name__=='__main__':
    a=[1,3,5,7,9,11]
    print('find7=',binary_search(a,7)); print('find4=',binary_search(a,4)); print('empty=',binary_search([],7))
