#include <stdio.h>
#include <stdbool.h>
#define CAP 5
typedef struct { int data[CAP]; int len; } SeqList;
void init(SeqList *l){ l->len=0; }
bool insert(SeqList *l,int pos,int v,int *moves){
  if(!l || l->len>=CAP || pos<0 || pos>l->len) return false;
  for(int i=l->len;i>pos;i--) l->data[i]=l->data[i-1];
  l->data[pos]=v; l->len++; *moves=pos<l->len-1?(l->len-1-pos):0; return true;
}
bool del(SeqList *l,int pos,int *out,int *moves){
  if(!l || l->len==0 || pos<0 || pos>=l->len) return false;
  *out=l->data[pos];
  for(int i=pos;i<l->len-1;i++) l->data[i]=l->data[i+1];
  l->len--; *moves=l->len-pos; return true;
}
void print(const char *tag,SeqList *l){ printf("%s len=%d [",tag,l->len); for(int i=0;i<l->len;i++) printf("%s%d",i?", ":"",l->data[i]); printf("]\n"); }
int main(void){
  SeqList l; init(&l); l.data[0]=10;l.data[1]=30;l.data[2]=40;l.len=3; print("start",&l);
  int moves=0; bool ok=insert(&l,1,20,&moves); printf("insert(1,20)=%d moves=%d\n",ok,moves); print("after-insert",&l);
  int out=0; ok=del(&l,2,&out,&moves); printf("delete(2)=%d deleted=%d moves=%d\n",ok,out,moves); print("after-delete",&l);
  SeqList e; init(&e); moves=0; printf("empty-delete=%d\n",del(&e,0,&out,&moves));
  SeqList f; init(&f); f.len=CAP; for(int i=0;i<CAP;i++)f.data[i]=i+1; moves=0; printf("full-insert=%d\n",insert(&f,0,9,&moves));
  moves=0; printf("negative-insert=%d\n",insert(&l,-1,9,&moves));
  moves=0; printf("beyond-insert=%d\n",insert(&l,l.len+1,9,&moves));
  return 0;
}
