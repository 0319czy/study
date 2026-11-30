#include <stdio.h>
#include <string.h>
static void prefix(const char *p,int *pi,int m){
  pi[0]=0; int k=0;
  for(int i=1;i<m;i++){
    while(k>0 && p[i]!=p[k]) k=pi[k-1];
    if(p[i]==p[k]) k++;
    pi[i]=k;
  }
}
static int kmp(const char *t,const char *p,int *pi){
  int n=(int)strlen(t),m=(int)strlen(p),k=0;
  for(int i=0;i<n;i++){
    while(k>0 && t[i]!=p[k]) k=pi[k-1];
    if(t[i]==p[k]) k++;
    if(k==m) return i-m+1;
  }
  return -1;
}
int main(void){
  const char *t="ababdabacdababcabab", *p="ababcabab"; int pi[32];
  prefix(p,pi,(int)strlen(p));
  printf("prefix:"); for(int i=0;i<(int)strlen(p);i++) printf(" %d",pi[i]); printf("\n");
  printf("index=%d\n",kmp(t,p,pi));
  printf("missing=%d\n",kmp(t,"zzz",pi));
  return 0;
}
