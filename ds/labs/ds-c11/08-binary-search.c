#include <stdio.h>
static int bsearch_int(const int *a,int n,int key,int *steps){int lo=0,hi=n-1;*steps=0;while(lo<=hi){int mid=lo+(hi-lo)/2;(*steps)++;if(a[mid]==key)return mid;if(a[mid]<key)lo=mid+1;else hi=mid-1;}return -1;}
int main(void){int a[]={1,3,5,7,9,11};int n=6,s=0;int i=bsearch_int(a,n,7,&s);printf("find7=%d steps=%d\n",i,s);i=bsearch_int(a,n,4,&s);printf("find4=%d steps=%d\n",i,s);i=bsearch_int(a,0,7,&s);printf("empty=%d steps=%d\n",i,s);return 0;}
