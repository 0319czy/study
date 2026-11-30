#include <stdio.h>
static void bubble(int *a,int n,int *cmp,int *swp){ for(int i=0;i<n-1;i++)for(int j=0;j<n-1-i;j++){(*cmp)++;if(a[j]>a[j+1]){int t=a[j];a[j]=a[j+1];a[j+1]=t;(*swp)++;}} }
static void insertion(int *a,int n,int *cmp,int *swp){ for(int i=1;i<n;i++){int x=a[i],j=i-1;while(j>=0){(*cmp)++;if(a[j]>x){a[j+1]=a[j];j--;(*swp)++;}else break;}a[j+1]=x;} }
static void quick(int *a,int l,int r,int *cmp,int *swp){ if(l>=r)return; int p=a[r],i=l; for(int j=l;j<r;j++){(*cmp)++;if(a[j]<p){int t=a[i];a[i]=a[j];a[j]=t;i++;(*swp)++;}} int t=a[i];a[i]=a[r];a[r]=t;(*swp)++; quick(a,l,i-1,cmp,swp); quick(a,i+1,r,cmp,swp); }
static void print(const char *t,int *a,int n,int cmp,int swp){printf("%s:",t);for(int i=0;i<n;i++)printf(" %d",a[i]);printf(" cmp=%d swp=%d\n",cmp,swp);}
int main(void){int base[]={5,2,9,1,5,6},a[6],n=6,c,s; for(int k=0;k<3;k++){for(int i=0;i<n;i++)a[i]=base[i];c=s=0;if(k==0)bubble(a,n,&c,&s);else if(k==1)insertion(a,n,&c,&s);else quick(a,0,n-1,&c,&s);print(k==0?"bubble":k==1?"insertion":"quick",a,n,c,s);} int e[1]={0};c=s=0;quick(e,0,0,&c,&s);printf("empty/one cmp=%d swp=%d\n",c,s);return 0;}
